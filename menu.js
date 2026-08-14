/* menu.js — menu table, pagination, and overlay behavior. No data. No
   styling. Depends on shared.js being loaded first (renderWizard,
   resolveRelatedBenefits, navigateToBenefitPage). */

/* Pages 1/4/7 share Set A, 2/5/8 share Set B, 3/6/9 share Set C -- 30 real
   benefits standing in for the illusion of 90. Each set only carries the
   fields the menu table shows; spreading over PLACEHOLDER_BENEFIT here
   (not in data.js) fills in everything else so a row click still opens a
   working overlay, even though its deeper content isn't unique yet
   (Session 6). */

/* Deterministic PRNG (mulberry32) so a shuffle keyed on page number always
   reproduces the same order -- pages 4-9 need to look shuffled but stable,
   not different every time the user revisits the same page. */
function mulberry32(seed) {
  return function random() {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(array, seed) {
  const random = mulberry32(seed);
  const result = array.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getBenefitChunkRows(chunkNum) {
  const setIndex = (chunkNum - 1) % BENEFIT_ROW_SETS.length;
  const baseSet = BENEFIT_ROW_SETS[setIndex];
  /* Chunks 1-3 keep their curated order; chunks 4-9 each get their own fixed
     shuffle (seeded by chunk number) so the same 30 benefits read as 9
     distinct 10-row chunks instead of 3 repeating blocks. */
  const rows = chunkNum <= 3 ? baseSet : seededShuffle(baseSet, chunkNum);
  /* applyBenefitOverride() swaps in a saved Approve/Reject/Add Comment edit
     for this benefitId, if one exists this session (shared.js). */
  return rows.map((overrides) => applyBenefitOverride({ ...PLACEHOLDER_BENEFIT, ...overrides }));
}

/* The illusion of 90 benefits is really 9 fixed 10-row chunks (see
   getBenefitChunkRows). Flattening all 9 into one list lets the page slice
   itself by whatever itemsPerPage is selected (10/25/50) instead of being
   locked to one chunk == one page. */
function getFullBenefitList() {
  const chunkCount = PAGINATION_STATE.totalItems / 10;
  const rows = [];
  for (let chunk = 1; chunk <= chunkCount; chunk++) {
    rows.push(...getBenefitChunkRows(chunk));
  }
  return rows;
}

function getCurrentPageBenefitRows() {
  const { itemsPerPage, currentPage } = PAGINATION_STATE;
  const start = (currentPage - 1) * itemsPerPage;
  return getFullBenefitList().slice(start, start + itemsPerPage);
}

function renderBenefitRows() {
  const tbody = document.getElementById("benefits-table-body");
  tbody.innerHTML = "";

  getCurrentPageBenefitRows().forEach((benefit) => {
    const status = STATUS_CONFIG[benefit.status];
    const row = document.createElement("tr");
    row.className = "benefit-row";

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
  document.getElementById("overlay").classList.toggle("overlay--no-decision", benefit.status !== "pending-approval");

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
  reject: { icon: "assets/icon-warning.svg", title: "Reject benefit", label: "Enter optional comment, 400 characters max", required: false, submitLabel: "Reject" },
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
    markActionModalError("Must enter a comment");
    return;
  }
  if (!currentOverlayBenefit) {
    closeActionModal();
    return;
  }

  const updated = JSON.parse(JSON.stringify(currentOverlayBenefit));
  const today = getBusinessToday();

  let historyText;
  if (actionModalMode === "approve") {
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

  closeActionModal();
  openOverlay(updated);
  renderBenefitRows();
}

function initActionModalControls() {
  document.getElementById("action-modal-cancel").addEventListener("click", closeActionModal);
  document.getElementById("action-modal-close-x").addEventListener("click", closeActionModal);
  document.getElementById("action-shade").addEventListener("click", closeActionModal);
  document.getElementById("action-modal-submit").addEventListener("click", submitActionModal);
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("view-menu")) {
    renderBenefitRows();
    renderPagination();
    initOverlayControls();
    initActionModalControls();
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
