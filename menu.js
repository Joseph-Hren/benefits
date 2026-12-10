/* menu.js — menu table, pagination, and overlay behavior. No data. No
   styling. Depends on shared.js being loaded first (renderWizard,
   resolveRelatedBenefits, navigateToBenefitPage). */

/* BENEFIT_ROW_SETS (data.js) holds 9 genuinely distinct 10-row sets, one
   per page -- 90 real, unique benefits, no reuse or shuffling needed.
   Each set only carries the fields the menu table shows; spreading over
   PLACEHOLDER_BENEFIT here (not in data.js) fills in everything else so a
   row click still opens a working overlay. */
function getBenefitChunkRows(chunkNum) {
  const baseSet = BENEFIT_ROW_SETS[chunkNum - 1];
  /* applyBenefitOverride() swaps in a saved Approve/Reject/Add Comment edit
     for this benefitId, if one exists this session (shared.js). */
  return baseSet.map((overrides) => applyBenefitOverride({ ...PLACEHOLDER_BENEFIT, ...overrides }));
}

/* The full 90-benefit universe is really 9 fixed 10-row chunks (see
   getBenefitChunkRows). Flattening all 9 into one list lets the page slice
   itself by whatever itemsPerPage is selected (10/25/50) instead of being
   locked to one chunk == one page. Kept separate from PAGINATION_STATE.
   totalItems, which now reflects whatever's actually being displayed (90,
   or fewer once a search filters it). */
function getAllBenefitRows() {
  const rows = [];
  for (let chunk = 1; chunk <= BENEFIT_ROW_SETS.length; chunk++) {
    rows.push(...getBenefitChunkRows(chunk));
  }
  return rows;
}

/* Runtime-only search state (same category as PAGINATION_STATE -- UI state,
   not benefit data, so it lives here rather than in data.js). criteria is
   null until a search has actually been submitted; Clear Search resets both
   fields, per the user's call that clearing should be a genuinely fresh
   search next time, not a re-opened one. */
const SEARCH_STATE = {
  active: false,
  criteria: null
};

function parseIsoDate(yyyymmdd) {
  const [yyyy, mm, dd] = yyyymmdd.split("-").map(Number);
  return new Date(yyyy, mm - 1, dd);
}

/* Every filled-in field is ANDed together. Internal Name and Display Name
   both search the same benefitName (the data model mirrors the two -- see
   shared.js deriveFullBenefitPage), so filling in both with different text
   will correctly find nothing, same as any other two-condition AND would. */
function benefitMatchesSearch(benefit, criteria) {
  const name = benefit.benefitName.toLowerCase();
  if (criteria.internalName && !name.includes(criteria.internalName.toLowerCase())) return false;
  if (criteria.displayName && !name.includes(criteria.displayName.toLowerCase())) return false;
  if (criteria.benefitId && !benefit.benefitId.includes(criteria.benefitId)) return false;
  if (criteria.cardTypes.length && !criteria.cardTypes.some((c) => benefit.cardTypes.includes(c))) return false;
  if (criteria.startDate && parseIsoDate(criteria.startDate).getTime() !== parseUsDate(benefit.effectiveStart).getTime()) return false;
  if (criteria.endDate && parseIsoDate(criteria.endDate).getTime() !== parseUsDate(benefit.effectiveEnd).getTime()) return false;
  if (criteria.hierarchyLevel !== "All" && benefit.hierarchyLevel !== criteria.hierarchyLevel) return false;
  if (criteria.status !== "All" && benefit.status !== criteria.status) return false;
  return true;
}

function getFullBenefitList() {
  const rows = getAllBenefitRows();
  if (!SEARCH_STATE.active || !SEARCH_STATE.criteria) return rows;
  return rows.filter((benefit) => benefitMatchesSearch(benefit, SEARCH_STATE.criteria));
}

/* Per-column comparators. Effective Start/End compare as real dates (not
   strings -- MM/DD/YYYY text would sort lexically wrong), Hierarchy Level
   and Status compare by their meaningful rank order (data.js), everything
   else compares alphabetically/numerically. Card Types sorts by its first
   listed card, since the column itself is a joined list. */
function compareBenefitsBy(column, a, b) {
  switch (column) {
    case "benefitId":
      return Number(a.benefitId) - Number(b.benefitId);
    case "effectiveStart":
    case "effectiveEnd":
      return parseUsDate(a[column]) - parseUsDate(b[column]);
    case "hierarchyLevel":
      return HIERARCHY_SORT_ORDER.indexOf(a.hierarchyLevel) - HIERARCHY_SORT_ORDER.indexOf(b.hierarchyLevel);
    case "status":
      return STATUS_SORT_ORDER.indexOf(a.status) - STATUS_SORT_ORDER.indexOf(b.status);
    case "cardTypes":
      return a.cardTypes[0].localeCompare(b.cardTypes[0]);
    default:
      return String(a[column]).localeCompare(String(b[column]));
  }
}

function getCurrentPageBenefitRows() {
  const { itemsPerPage, currentPage, sortColumn, sortDirection } = PAGINATION_STATE;
  const rows = getFullBenefitList();
  if (sortColumn) {
    const directionMultiplier = sortDirection === "desc" ? -1 : 1;
    rows.sort((a, b) => directionMultiplier * compareBenefitsBy(sortColumn, a, b));
  }
  const start = (currentPage - 1) * itemsPerPage;
  return rows.slice(start, start + itemsPerPage);
}

function renderBenefitRows() {
  PAGINATION_STATE.totalItems = getFullBenefitList().length;

  const isEmpty = PAGINATION_STATE.totalItems === 0;
  document.getElementById("empty-state").hidden = !isEmpty;
  document.getElementById("results-view").hidden = isEmpty;
  if (isEmpty) return;

  const tbody = document.getElementById("benefits-table-body");
  tbody.innerHTML = "";

  getCurrentPageBenefitRows().forEach((benefit) => {
    const status = STATUS_CONFIG[benefit.status];
    const row = document.createElement("tr");
    row.className = "benefit-row";
    row.dataset.benefitId = benefit.benefitId;

    row.innerHTML = `
      <td>
        <div class="benefit-name-cell">
          ${benefit.isCore ? '<span class="dot dot--core"></span>' : ""}
          <span>${benefit.benefitName}</span>
        </div>
      </td>
      <td>${benefit.benefitType}</td>
      <td>${benefit.benefitId}</td>
      <td>${benefit.cardTypes.join(", ")}</td>
      <td>${benefit.effectiveStart}</td>
      <td>${benefit.effectiveEnd}</td>
      <td>${benefit.hierarchyLevel}</td>
      <td>
        <span class="badge ${status.badgeClass}">
          <img class="badge-icon" src="${status.icon}" alt="" />
          <span class="badge-label">${status.label}</span>
        </span>
        ${parentChangeNoteText(benefit) ? `<p class="revision-note parent-change-flag"><img class="parent-change-flag-icon" src="assets/icon-info.svg" alt="" />${parentChangeNoteText(benefit)}</p>` : ""}
      </td>
    `;

    row.addEventListener("click", () => openOverlay(benefit));
    tbody.appendChild(row);
  });
}

function renderPagination() {
  const { itemsPerPage, totalItems, currentPage } = PAGINATION_STATE;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const rangeStart = (currentPage - 1) * itemsPerPage + 1;
  const rangeEnd = Math.min(currentPage * itemsPerPage, totalItems);

  document.getElementById("pagination-summary").textContent =
    `Showing ${rangeStart} - ${rangeEnd} of ${totalItems}`;

  const pagesContainer = document.getElementById("pagination-pages");
  pagesContainer.innerHTML = "";

  const prevBtn = document.createElement("button");
  prevBtn.className = "page-btn page-btn--arrow";
  prevBtn.type = "button";
  prevBtn.textContent = "<";
  prevBtn.addEventListener("click", () => goToPage(Math.max(1, PAGINATION_STATE.currentPage - 1)));
  pagesContainer.appendChild(prevBtn);

  const maxVisiblePages = 9;
  const visiblePageCount = Math.min(totalPages, maxVisiblePages);

  for (let pageNum = 1; pageNum <= visiblePageCount; pageNum++) {
    pagesContainer.appendChild(createPageButton(pageNum));
  }

  if (totalPages > maxVisiblePages) {
    const overflow = document.createElement("span");
    overflow.className = "page-btn";
    overflow.textContent = "...";
    pagesContainer.appendChild(overflow);
    pagesContainer.appendChild(createPageButton(totalPages));
  }

  const nextBtn = document.createElement("button");
  nextBtn.className = "page-btn page-btn--arrow";
  nextBtn.type = "button";
  nextBtn.textContent = ">";
  nextBtn.addEventListener("click", () => goToPage(Math.min(totalPages, PAGINATION_STATE.currentPage + 1)));
  pagesContainer.appendChild(nextBtn);
}

function createPageButton(pageNum) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "page-btn" + (pageNum === PAGINATION_STATE.currentPage ? " page-btn--active" : "");
  btn.textContent = pageNum;
  btn.addEventListener("click", () => goToPage(pageNum));
  return btn;
}

function goToPage(pageNum) {
  PAGINATION_STATE.currentPage = pageNum;
  renderBenefitRows();
  renderPagination();
}

/* Clicking a header sorts that column ascending; clicking the same column
   again reverses it; clicking a different column starts that one over at
   ascending. Any sort change jumps back to page 1, since which rows count
   as "first" changes. */
function sortByColumn(column) {
  if (PAGINATION_STATE.sortColumn === column) {
    PAGINATION_STATE.sortDirection = PAGINATION_STATE.sortDirection === "asc" ? "desc" : "asc";
  } else {
    PAGINATION_STATE.sortColumn = column;
    PAGINATION_STATE.sortDirection = "asc";
  }
  PAGINATION_STATE.currentPage = 1;
  renderBenefitRows();
  renderPagination();
  updateSortCarets();
}

/* Every header's caret defaults to the down chevron; the active column's
   caret flips to match its direction (up = ascending, down = descending)
   and gets the highlighted styling from menu.css. */
function updateSortCarets() {
  document.querySelectorAll(".sortable-th").forEach((th) => {
    const caret = th.querySelector(".sort-caret");
    const isActive = th.dataset.sortKey === PAGINATION_STATE.sortColumn;
    caret.src = isActive && PAGINATION_STATE.sortDirection === "asc"
      ? "assets/chevron-field-up.svg"
      : "assets/chevron-field-down.svg";
    caret.classList.toggle("sort-caret--active", isActive);
  });
}

function initSortableHeaders() {
  document.querySelectorAll(".sortable-th").forEach((th) => {
    th.addEventListener("click", (event) => {
      /* The Status header also contains the info-icon tooltip trigger --
         clicking that should only reveal the tooltip, not trigger a sort. */
      if (event.target.closest(".status-info-wrapper")) return;
      sortByColumn(th.dataset.sortKey);
    });
  });
}

function renderVersions(versions) {
  return versions
    .map((v) => {
      const line = `v${v.version} - Start: ${v.start} End: ${v.end}`;
      return `<p class="version-line${v.current ? " version-line--current" : ""}">${line}</p>`;
    })
    .join("");
}

function renderHistory(history) {
  const comments = [];
  /* Most recent first -- a stable sort so same-day entries keep whatever
     relative order they were authored in, regardless of whether the
     source array itself was written oldest-first or newest-first. */
  const sortedHistory = [...history].sort((a, b) => parseUsDate(b.date) - parseUsDate(a.date));
  const html = sortedHistory
    .map((entry) => {
      let commentLink = "";
      if (entry.comment) {
        const commentIndex = comments.length;
        comments.push(entry.comment);
        commentLink = `<p class="history-comment-link" data-comment-index="${commentIndex}"><span class="history-date-spacer"></span>View comment</p>`;
      }
      const lineClass = "history-line" + (entry.comment ? " history-line--with-comment" : "");
      return `<p class="${lineClass}"><span class="history-date">${entry.date}:</span>${entry.text}</p>${commentLink}`;
    })
    .join("");
  return { html, comments };
}

function showComment(comment) {
  document.getElementById("detail-comment-body").innerHTML = `
    <p class="comment-meta">${comment.label}</p>
    <p class="comment-text">${comment.text}</p>
  `;
}

function renderPackages(packages) {
  return packages.map((name) => `<p class="package-link">${name}</p>`).join("");
}

function renderProductGroups(productGroups) {
  const tbody = document.getElementById("product-groups-body");
  tbody.innerHTML = "";

  productGroups.forEach((group) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${group.cardType}</td>
      <td>${group.spendTierIds}</td>
      <td>${group.coverage}</td>
      <td>${group.cost}</td>
    `;
    tbody.appendChild(row);
  });
}

let currentOverlayBenefit = null;

function openOverlay(benefit) {
  currentOverlayBenefit = benefit;
  const status = STATUS_CONFIG[benefit.status];

  document.getElementById("overlay-title").textContent = benefit.benefitName;

  const statusBadge = document.getElementById("overlay-status-badge");
  statusBadge.className = `badge ${status.badgeClass}`;
  statusBadge.querySelector(".badge-icon").src = status.icon;
  statusBadge.querySelector(".badge-label").textContent = status.label;

  renderWizard(status.wizardState);

  /* Approve/Reject only make sense for something actually awaiting a
     decision -- a Rejected benefit's path forward is edit-and-resubmit,
     not re-deciding it from here, and Published/Saved Draft/Expired were
     never pending one in the first place. */
  // A Published benefit with submitted "Edit details" changes is also
  // awaiting a decision -- on the edits, not the benefit itself.
  const revisionPending = !!(benefit.revision && benefit.revision.state === "pending");
  document.getElementById("overlay").classList.toggle("overlay--no-decision", benefit.status !== "pending-approval" && !revisionPending);
  const revisionNote = document.getElementById("overlay-revision-note");
  const overlayNotes = [revisionNoteText(benefit), parentChangeNoteText(benefit)].filter(Boolean);
  revisionNote.textContent = overlayNotes.join(" · ");
  revisionNote.hidden = !overlayNotes.length;

  document.getElementById("detail-benefit-id").textContent = benefit.benefitId;
  /* effectiveStart/isCore (not startDate/coreOptional) are the fields every
     menu row actually carries its own unique value for -- reusing them here
     avoids a second, easily-desynced copy of the same fact on each record. */
  document.getElementById("detail-start-date").textContent = benefit.effectiveStart;
  document.getElementById("detail-core-optional").textContent = benefit.isCore ? "Core" : "Optional";
  document.getElementById("detail-hierarchy-level").textContent = benefit.hierarchyLevel;

  const currentVersion = benefit.versions.find((v) => v.current) || benefit.versions[0];
  document.getElementById("detail-version-title").textContent =
    `Version: ${currentVersion.version} (of ${benefit.versions.length})`;
  document.getElementById("detail-versions").innerHTML = renderVersions(benefit.versions);

  document.getElementById("detail-card-types").textContent = benefit.cardTypes.join(", ");

  document.getElementById("detail-hierarchy-title").textContent =
    `Relationship Hierarchy: ${benefit.hierarchyLevel}`;
  document.getElementById("detail-related-benefits").innerHTML = resolveRelatedBenefits(benefit).html;

  const { html: historyHtml, comments } = renderHistory(benefit.history);
  document.getElementById("detail-history").innerHTML = historyHtml;
  document.getElementById("detail-comment-body").innerHTML = "";
  document.querySelectorAll(".history-comment-link").forEach((link) => {
    link.addEventListener("click", () => showComment(comments[Number(link.dataset.commentIndex)]));
  });

  document.getElementById("detail-packages").innerHTML = renderPackages(benefit.includedInPackages);

  renderProductGroups(benefit.productGroups);

  switchOverlayTab("basic-info", false);

  showOverlayEl(document.getElementById("overlay-shade"), document.getElementById("overlay"));
}

function closeOverlay() {
  hideOverlayEl(document.getElementById("overlay-shade"), document.getElementById("overlay"));
  if (pendingRowFlash) {
    const { benefitId, variant } = pendingRowFlash;
    pendingRowFlash = null;
    flashElement(document.querySelector(`.benefit-row[data-benefit-id="${CSS.escape(benefitId)}"]`), variant);
  }
}

function switchOverlayTab(tabName, animate = true) {
  const overlay = document.getElementById("overlay");

  if (!animate) {
    document.querySelectorAll(".overlay-tab").forEach((tab) => {
      tab.classList.toggle("overlay-tab--active", tab.dataset.tab === tabName);
    });
    document.querySelectorAll(".overlay-panel").forEach((panel) => {
      panel.classList.toggle("overlay-panel--active", panel.dataset.panel === tabName);
    });
    return;
  }

  const startHeight = overlay.getBoundingClientRect().height;

  document.querySelectorAll(".overlay-tab").forEach((tab) => {
    tab.classList.toggle("overlay-tab--active", tab.dataset.tab === tabName);
  });
  document.querySelectorAll(".overlay-panel").forEach((panel) => {
    panel.classList.toggle("overlay-panel--active", panel.dataset.panel === tabName);
  });

  overlay.style.transition = "none";
  overlay.style.height = "auto";
  const targetHeight = overlay.getBoundingClientRect().height;

  overlay.style.height = `${startHeight}px`;
  overlay.offsetHeight;
  overlay.style.transition = "";

  overlay.style.height = `${targetHeight}px`;

  overlay.addEventListener("transitionend", function handler(event) {
    if (event.propertyName === "height") {
      overlay.style.height = "";
      overlay.removeEventListener("transitionend", handler);
    }
  });
}

function initOverlayControls() {
  document.getElementById("overlay-close").addEventListener("click", closeOverlay);
  document.getElementById("overlay-shade").addEventListener("click", closeOverlay);

  document.querySelectorAll(".overlay-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchOverlayTab(tab.dataset.tab, true));
  });

  document.getElementById("overlay-view-benefit").addEventListener("click", () => {
    if (currentOverlayBenefit) {
      navigateToBenefitPage(currentOverlayBenefit);
    }
  });

  document.getElementById("overlay-approve").addEventListener("click", () => openActionModal("approve"));
  document.getElementById("overlay-reject").addEventListener("click", () => openActionModal("reject"));
  document.getElementById("overlay-add-comment").addEventListener("click", () => openActionModal("comment"));
}

/* Approve / Reject / Add Comment share one modal (icon, title, label, and
   required-ness swapped per mode) rather than three near-duplicates.
   Stacks above the still-open detail overlay -- see #action-shade /
   #action-modal z-index in menu.css. */
const ACTION_MODAL_CONFIG = {
  approve: { icon: "assets/icon-check.svg", title: "Approve benefit", label: "Enter optional comment, 400 characters max", required: false, submitLabel: "Approve" },
  reject: { icon: "assets/icon-warning.svg", title: "Reject benefit", label: "Enter reason for rejecting, 400 characters max *", required: true, errorMessage: "Must enter a reason for rejecting", submitLabel: "Reject" },
  comment: { icon: "", title: "Add comment", label: "Enter comment, 400 characters max *", required: true, submitLabel: "Add Comment" }
};

let actionModalMode = null;

function openActionModal(mode) {
  actionModalMode = mode;
  const config = ACTION_MODAL_CONFIG[mode];

  const iconEl = document.getElementById("action-modal-icon");
  iconEl.src = config.icon;
  iconEl.style.display = config.icon ? "" : "none";

  document.getElementById("action-modal-title-text").textContent = config.title;
  document.getElementById("action-modal-label").textContent = config.label;

  const textarea = document.getElementById("action-modal-textarea");
  textarea.value = "";
  clearActionModalError();

  document.getElementById("action-modal-submit").textContent = config.submitLabel;

  showOverlayEl(document.getElementById("action-shade"), document.getElementById("action-modal"));
}

function closeActionModal() {
  hideOverlayEl(document.getElementById("action-shade"), document.getElementById("action-modal"));
  actionModalMode = null;
}

function clearActionModalError() {
  document.getElementById("action-modal-textarea").classList.remove("action-modal-textarea--error");
  document.getElementById("action-modal-error").style.display = "none";
}

function markActionModalError(message) {
  document.getElementById("action-modal-textarea").classList.add("action-modal-textarea--error");
  const errorEl = document.getElementById("action-modal-error");
  errorEl.textContent = message;
  errorEl.style.display = "";
}

function submitActionModal() {
  const config = ACTION_MODAL_CONFIG[actionModalMode];
  const textarea = document.getElementById("action-modal-textarea");
  const text = textarea.value.trim();

  if (config.required && !text) {
    markActionModalError(config.errorMessage || "Must enter a comment");
    return;
  }
  if (!currentOverlayBenefit) {
    closeActionModal();
    return;
  }

  const updated = JSON.parse(JSON.stringify(currentOverlayBenefit));
  const today = getBusinessToday();

  const isRevision = !!(updated.revision && updated.revision.state === "pending");
  let historyText;
  let flaggedChildren = 0;
  if (isRevision && actionModalMode === "approve") {
    historyText = "Edits approved by Visa Admin UI";
    flaggedChildren = flagChildrenOfChangedParent(updated, updated.revision.live);
    delete updated.revision; // edits are now the live version
  } else if (isRevision && actionModalMode === "reject") {
    historyText = "Edits rejected by Visa Admin UI";
    // Put the live version back, keeping the history trail.
    const live = updated.revision.live;
    const history = updated.history;
    Object.keys(updated).forEach((k) => delete updated[k]);
    Object.assign(updated, live, { history, pageSaved: true });
  } else if (actionModalMode === "approve") {
    historyText = "Approved by Visa Admin UI";
    updated.status = "published";
  } else if (actionModalMode === "reject") {
    historyText = "Rejected by Visa Admin UI";
    updated.status = "rejected";
  } else {
    historyText = "Comment added by Visa Admin UI";
  }

  const entry = { date: today, text: historyText };
  if (text) {
    entry.comment = { label: `${today} Visa Admin UI:`, text };
  }
  updated.history = [...(updated.history || []), entry];

  saveBenefitOverride(updated);
  currentOverlayBenefit = updated;

  const mode = actionModalMode; // closeActionModal() clears actionModalMode
  closeActionModal();
  openOverlay(updated);
  renderBenefitRows();

  // Feedback: toast colour follows the new status (green = Published,
  // amber = Rejected). The badge flashes now; the row is behind the
  // overlay's shade, so it flashes when the overlay closes.
  if (mode === "approve" || mode === "reject") {
    const variant = mode === "approve" ? "success" : "warning";
    let message = isRevision
      ? (mode === "approve" ? "Edits approved and published." : "Edits rejected. The published version is unchanged.")
      : (mode === "approve" ? "Benefit approved and published." : "Benefit rejected.");
    if (flaggedChildren) message += ` ${flaggedChildren === 1 ? "1 child benefit" : `${flaggedChildren} child benefits`} flagged for review.`;
    showStatusToast(message, { variant });
    flashElement(document.getElementById("overlay-status-badge"), variant);
    pendingRowFlash = { benefitId: updated.benefitId, variant };
  } else {
    showStatusToast("Comment added.");
  }
}

let pendingRowFlash = null;

/* "Parent changed": when a parent's edits are approved, each direct child
   whose copy now differs gets a review flag (benefit.js renderParentChange).
   Nothing is copied down. Prototype scope: the LatAm Airport Lounge Access
   family only, and the two description fields Edit details can change. */
const PARENT_CHANGE_FAMILY = "8099791";
const PARENT_CHANGE_FIELDS = [["shortDescription", "Benefit Short Description"], ["longDescription", "Benefit Long Description"]];

function flagChildrenOfChangedParent(parent, before) {
  if (parent.benefitId !== PARENT_CHANGE_FAMILY && parent.baseBenefitId !== PARENT_CHANGE_FAMILY) return 0;
  const changed = PARENT_CHANGE_FIELDS.filter(([path]) => before[path] !== parent[path]);
  if (!changed.length) return 0;
  const createdIds = new Set(getCreatedBenefits().map((b) => b.benefitId));
  const children = [
    ...getAllBenefitRows().filter((b) => b.parentBenefitId === parent.benefitId),
    ...getChildrenOf(parent.benefitId)
  ];
  let count = 0;
  children.forEach((row) => {
    const child = deriveFullBenefitPage(row);
    // A newer change to the same field replaces the older one.
    const fields = ((child.parentChange && child.parentChange.fields) || [])
      .filter((f) => !changed.some(([path]) => path === f.path));
    changed.forEach(([path, label]) => {
      if (child[path] !== parent[path]) fields.push({ path, label, value: parent[path] });
    });
    if (!fields.length) return;
    child.parentChange = { date: getBusinessToday(), fields };
    if (createdIds.has(child.benefitId)) {
      saveCreatedBenefit(child);
    } else {
      child.pageSaved = true;
      saveBenefitOverride(child);
    }
    count++;
  });
  return count;
}

function initActionModalControls() {
  document.getElementById("action-modal-cancel").addEventListener("click", closeActionModal);
  document.getElementById("action-modal-close-x").addEventListener("click", closeActionModal);
  document.getElementById("action-shade").addEventListener("click", closeActionModal);
  document.getElementById("action-modal-submit").addEventListener("click", submitActionModal);
}

/* Benefit Search modal (Task 3). Fills the two static dropdowns once at
   init (Hierarchy Level / Approval Status option lists never change), and
   reuses shared.js's STATUS_SORT_ORDER/HIERARCHY_SORT_ORDER so the dropdown
   order matches the same lifecycle order the user chose for column sort. */
function populateSearchDropdowns() {
  document.getElementById("search-hierarchy-level").innerHTML =
    `<option value="All">All</option>` +
    HIERARCHY_SORT_ORDER.map((level) => `<option value="${level}">${level}</option>`).join("");

  document.getElementById("search-status").innerHTML =
    `<option value="All">All</option>` +
    STATUS_SORT_ORDER.map((key) => `<option value="${key}">${STATUS_CONFIG[key].label}</option>`).join("");
}

/* Card Types multiselect draft state -- independent of currentBenefit
   (benefit.js's version), since this is a search filter, not a benefit
   field being edited. Rebuilt fresh from SEARCH_STATE.criteria (or blank)
   every time the modal opens. */
let searchCardTypeSelection = [];

function renderSearchCardTypesOptions() {
  const allSelected = searchCardTypeSelection.length === CARD_TYPE_OPTIONS.length;
  const optionsHtml = CARD_TYPE_OPTIONS.map((opt) => {
    const isSelected = searchCardTypeSelection.includes(opt);
    return `
      <div class="multiselect-option-row${isSelected ? " multiselect-option-row--selected" : ""}" data-option-value="${opt}">
        <input class="styled-checkbox multiselect-checkbox" type="checkbox" ${isSelected ? "checked" : ""} tabindex="-1" />
        <span>${opt}</span>
      </div>
    `;
  }).join("");

  document.getElementById("search-card-types-options").innerHTML = `
    <div class="multiselect-option-row multiselect-select-all" data-select-all="true">
      <input class="styled-checkbox multiselect-checkbox" type="checkbox" ${allSelected ? "checked" : ""} data-indeterminate="${!allSelected && searchCardTypeSelection.length > 0}" tabindex="-1" />
      <span>Select All</span>
    </div>
    ${optionsHtml}
  `;
  document.querySelectorAll('#search-card-types-options [data-indeterminate="true"]').forEach((cb) => { cb.indeterminate = true; });

  document.getElementById("search-card-types-trigger").textContent =
    searchCardTypeSelection.length === 0 ? "All" : searchCardTypeSelection.join(", ");
}

function openSearchModal() {
  const criteria = SEARCH_STATE.criteria;
  document.getElementById("search-internal-name").value = criteria ? criteria.internalName : "";
  document.getElementById("search-display-name").value = criteria ? criteria.displayName : "";
  document.getElementById("search-benefit-id").value = criteria ? criteria.benefitId : "";
  document.getElementById("search-start-date").value = criteria ? criteria.startDate : "";
  document.getElementById("search-end-date").value = criteria ? criteria.endDate : "";
  document.getElementById("search-hierarchy-level").value = criteria ? criteria.hierarchyLevel : "All";
  document.getElementById("search-status").value = criteria ? criteria.status : "All";

  searchCardTypeSelection = criteria ? criteria.cardTypes.slice() : [];
  document.getElementById("search-card-types-panel").classList.remove("multiselect-panel--open");
  renderSearchCardTypesOptions();

  showOverlayEl(document.getElementById("search-shade"), document.getElementById("search-modal"));
}

function closeSearchModal() {
  hideOverlayEl(document.getElementById("search-shade"), document.getElementById("search-modal"));
}

/* Swaps Search/Clear search between primary and secondary, per the user's
   spec, including the search icon recolor (search-secondary.svg has the
   glass outline already recolored to --visa-blue so it reads on the
   now-white secondary button). */
function updateSearchButtonState() {
  const searchBtn = document.getElementById("btn-search");
  searchBtn.classList.toggle("btn--primary", !SEARCH_STATE.active);
  searchBtn.classList.toggle("btn--secondary", SEARCH_STATE.active);
  document.getElementById("btn-search-icon").src = SEARCH_STATE.active ? "assets/search-secondary.svg" : "assets/icon-search.svg";
  document.getElementById("btn-clear-search").hidden = !SEARCH_STATE.active;
}

function submitSearch() {
  SEARCH_STATE.active = true;
  SEARCH_STATE.criteria = {
    internalName: document.getElementById("search-internal-name").value.trim(),
    displayName: document.getElementById("search-display-name").value.trim(),
    benefitId: document.getElementById("search-benefit-id").value.trim(),
    cardTypes: searchCardTypeSelection.slice(),
    startDate: document.getElementById("search-start-date").value,
    endDate: document.getElementById("search-end-date").value,
    hierarchyLevel: document.getElementById("search-hierarchy-level").value,
    status: document.getElementById("search-status").value
  };
  PAGINATION_STATE.currentPage = 1;

  closeSearchModal();
  updateSearchButtonState();
  renderBenefitRows();
  renderPagination();
}

/* Clearing always returns to the full 90-benefit default view and discards
   the criteria entirely (not just hides it) -- the next Search opens blank,
   per the user's call. Sort is deliberately left untouched. */
function clearSearch() {
  SEARCH_STATE.active = false;
  SEARCH_STATE.criteria = null;
  PAGINATION_STATE.currentPage = 1;

  updateSearchButtonState();
  renderBenefitRows();
  renderPagination();
}

function initSearchModalControls() {
  populateSearchDropdowns();

  document.getElementById("btn-search").addEventListener("click", openSearchModal);
  document.getElementById("search-modal-cancel").addEventListener("click", closeSearchModal);
  document.getElementById("search-modal-close-x").addEventListener("click", closeSearchModal);
  document.getElementById("search-shade").addEventListener("click", closeSearchModal);
  document.getElementById("search-modal-submit").addEventListener("click", submitSearch);
  document.getElementById("btn-clear-search").addEventListener("click", clearSearch);
  document.getElementById("empty-state-clear-search").addEventListener("click", clearSearch);

  document.getElementById("search-card-types-field").addEventListener("click", (event) => {
    const trigger = event.target.closest(".multiselect-trigger");
    if (trigger) {
      document.getElementById("search-card-types-panel").classList.toggle("multiselect-panel--open");
      return;
    }

    const selectAllRow = event.target.closest(".multiselect-select-all");
    if (selectAllRow) {
      searchCardTypeSelection = searchCardTypeSelection.length === CARD_TYPE_OPTIONS.length ? [] : CARD_TYPE_OPTIONS.slice();
      renderSearchCardTypesOptions();
      return;
    }

    const optionRow = event.target.closest(".multiselect-option-row");
    if (optionRow) {
      const value = optionRow.dataset.optionValue;
      const index = searchCardTypeSelection.indexOf(value);
      if (index >= 0) searchCardTypeSelection.splice(index, 1); else searchCardTypeSelection.push(value);
      renderSearchCardTypesOptions();
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("#search-card-types-field")) {
      document.getElementById("search-card-types-panel").classList.remove("multiselect-panel--open");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("view-menu")) {
    renderBenefitRows();
    renderPagination();
    initSortableHeaders();
    updateSortCarets();
    initOverlayControls();
    initActionModalControls();
    initSearchModalControls();
    document.getElementById("btn-new-benefit").addEventListener("click", () => {
      navigateToBenefitPage(buildBlankBenefit());
    });
    document.getElementById("items-per-page-select").addEventListener("change", (event) => {
      PAGINATION_STATE.itemsPerPage = Number(event.target.value);
      PAGINATION_STATE.currentPage = 1;
      renderBenefitRows();
      renderPagination();
    });
  }
});
