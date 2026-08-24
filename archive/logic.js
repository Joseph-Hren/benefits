function formatDate2024(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${mm}/${dd}/2024`;
}

function formatTime24h(date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${min}`;
}

function updateTopnavDateTime() {
  const now = new Date();
  document.getElementById("topnav-date").textContent = formatDate2024(now);
  document.getElementById("topnav-time").textContent = formatTime24h(now);
}

function renderBenefitRows() {
  const tbody = document.getElementById("benefits-table-body");
  tbody.innerHTML = "";

  BENEFIT_ROWS.forEach((benefit) => {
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
  renderPagination();
}

const WIZARD_IMAGE_BY_STATE = {
  "draft": "assets/status-wizard-draft.svg",
  "pending-approval": "assets/status-wizard-pending.svg",
  "published": "assets/status-wizrd-published.svg"
};

const WIZARD_CIRCLE_X = [20, 148, 276];

function renderWizard(wizardState, containerId = "overlay-wizard") {
  const wizardContainer = document.getElementById(containerId);
  const currentIndex = WIZARD_STEPS.findIndex((step) => step.key === wizardState);

  const labelsHtml = WIZARD_STEPS.map((step, index) => {
    const isCurrent = index === currentIndex;
    return `<span class="wizard-label${isCurrent ? " wizard-label--current" : ""}" style="left:${WIZARD_CIRCLE_X[index]}px">${step.label}</span>`;
  }).join("");

  wizardContainer.innerHTML = `
    <img class="wizard-image" src="${WIZARD_IMAGE_BY_STATE[wizardState]}" alt="" />
    <div class="wizard-labels">${labelsHtml}</div>
  `;
}

function renderVersions(versions) {
  return versions
    .map((v) => {
      const line = `v${v.version} - Start: ${v.start} End: ${v.end}`;
      return `<p class="version-line${v.current ? " version-line--current" : ""}">${line}</p>`;
    })
    .join("");
}

function countRelatedBenefits(nodes) {
  return nodes.reduce((total, node) => total + 1 + countRelatedBenefits(node.children || []), 0);
}

function renderRelatedBenefitNodes(nodes, currentName) {
  const items = nodes
    .map((node) => {
      const nested = node.children && node.children.length ? renderRelatedBenefitNodes(node.children, currentName) : "";
      const currentClass = node.name === currentName ? " related-benefits-current" : "";
      return `<li class="${currentClass}">${node.name}${nested}</li>`;
    })
    .join("");
  return `<ul class="related-benefits-children">${items}</ul>`;
}

function renderRelatedBenefits(benefit, rootLabel = benefit.benefitName, currentName = benefit.benefitName) {
  if (benefit.relatedBenefits.length === 0) {
    return `<li class="related-benefits-root">None</li>`;
  }
  const rootCurrentClass = rootLabel === currentName ? " related-benefits-current" : "";
  return `
    <li class="related-benefits-root${rootCurrentClass}">${rootLabel}
      ${renderRelatedBenefitNodes(benefit.relatedBenefits, currentName)}
    </li>
  `;
}

function renderHistory(history) {
  const comments = [];
  const html = history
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
let currentBenefit = null;

function openOverlay(benefit) {
  currentOverlayBenefit = benefit;
  const status = STATUS_CONFIG[benefit.status];

  document.getElementById("overlay-title").textContent = benefit.benefitName;

  const statusBadge = document.getElementById("overlay-status-badge");
  statusBadge.className = `badge ${status.badgeClass}`;
  statusBadge.querySelector(".badge-icon").src = status.icon;
  statusBadge.querySelector(".badge-label").textContent = status.label;

  renderWizard(status.wizardState);

  document.getElementById("detail-benefit-id").textContent = benefit.benefitId;
  document.getElementById("detail-start-date").textContent = benefit.startDate;
  document.getElementById("detail-core-optional").textContent = benefit.coreOptional;
  document.getElementById("detail-hierarchy-level").textContent = benefit.hierarchyLevel;

  const currentVersion = benefit.versions.find((v) => v.current) || benefit.versions[0];
  document.getElementById("detail-version-title").textContent =
    `Version: ${currentVersion.version} (of ${benefit.versions.length})`;
  document.getElementById("detail-versions").innerHTML = renderVersions(benefit.versions);

  document.getElementById("detail-card-types").textContent = benefit.cardTypes.join(", ");

  document.getElementById("detail-hierarchy-title").textContent =
    `Relationship Hierarchy: ${benefit.hierarchyLevel}`;
  document.getElementById("detail-related-benefits").innerHTML = renderRelatedBenefits(benefit);

  const { html: historyHtml, comments } = renderHistory(benefit.history);
  document.getElementById("detail-history").innerHTML = historyHtml;
  document.getElementById("detail-comment-body").innerHTML = "";
  document.querySelectorAll(".history-comment-link").forEach((link) => {
    link.addEventListener("click", () => showComment(comments[Number(link.dataset.commentIndex)]));
  });

  document.getElementById("detail-packages").innerHTML = renderPackages(benefit.includedInPackages);

  renderProductGroups(benefit.productGroups);

  switchOverlayTab("basic-info", false);

  const shade = document.getElementById("overlay-shade");
  const overlay = document.getElementById("overlay");
  shade.classList.add("overlay-shade--visible");
  overlay.classList.add("overlay--visible");

  requestAnimationFrame(() => {
    overlay.classList.add("overlay--fade-in");
  });
}

function closeOverlay() {
  const shade = document.getElementById("overlay-shade");
  const overlay = document.getElementById("overlay");

  overlay.classList.remove("overlay--fade-in");
  overlay.classList.add("overlay--fade-out");

  setTimeout(() => {
    shade.classList.remove("overlay-shade--visible");
    overlay.classList.remove("overlay--visible", "overlay--fade-out");
  }, 250);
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
}

function navigateToBenefitPage(benefit) {
  sessionStorage.setItem("activeBenefit", JSON.stringify(benefit));
  window.location.href = "benefit.html";
}

function navigateToMenu() {
  window.location.href = "index.html";
}

function buildExtensionBenefit(parentBenefit) {
  const child = JSON.parse(JSON.stringify(parentBenefit));

  const baseName = parentBenefit.benefitName.replace(/: Base$/, "");
  child.benefitName = `${baseName}: Ext. Lvl 1`;
  child.parentBenefitName = parentBenefit.benefitName;

  child.status = "unsaved-draft";
  child.benefitId = "7042296";
  child.hierarchyLevel = "Ext Lvl 1";

  child.relatedBenefits = [
    ...parentBenefit.relatedBenefits,
    { name: child.benefitName, children: [] }
  ];

  child.versions = [{ version: 1, start: child.startDate, end: child.endDate, current: true }];
  child.asOfDate = formatDate2024(new Date());
  child.includedInPackages = [];

  child.history = [
    { date: formatDate2024(new Date()), text: `Created from ${baseName} (Base) by Carolina Silva` }
  ];

  return child;
}

function navigateToExtension(parentBenefit) {
  const child = buildExtensionBenefit(parentBenefit);
  sessionStorage.setItem("activeBenefit", JSON.stringify(child));
  window.location.href = "benefit.html";
}

function formField(label, value, extraClass = "", fieldType = "plain") {
  const typeClass = fieldType === "chevron" ? " form-field--chevron" : "";
  return `
    <div class="form-field ${extraClass}${typeClass}">
      <label class="form-field-label">${label}</label>
      <div class="form-field-box">${value}</div>
    </div>
  `;
}

function renderCardBudgetGroups(groups, isEditMode = false) {
  return groups
    .map((group) => {
      const tierRows = group.qualification.tiers
        .map((tier) => `
          <tr>
            <td>${tier.tierId}</td>
            <td>${tier.description}</td>
            <td>${tier.country}</td>
            <td>${tier.spendFrom}</td>
            <td>${tier.spendTo}</td>
            <td>${tier.startDate}</td>
            <td>${tier.endDate}</td>
            ${isEditMode ? `<td class="tier-delete-col"><button class="tier-delete-btn" type="button" aria-label="Delete tier"><img src="assets/X.svg" alt="" /></button></td>` : ""}
          </tr>
        `)
        .join("");

      const coverageBlocks = group.qualification.coverage
        .map((cov) => `
          <div class="coverage-block">
            <p class="coverage-block-title">Coverage - ${cov.tierLabel}</p>
            <div class="redemption-cost-row">
              ${formField("Coverage Type", cov.coverageType, "", "chevron")}
              ${formField("Currency", cov.currency, "", "chevron")}
            </div>
            ${isEditMode ? `
              <div class="coverage-toggle-row">
                <input class="toggle-switch" type="checkbox" ${cov.redemptionBasedCost ? "checked" : ""} aria-label="Redemption Based Cost" />
                <p class="redemption-cost-label">Redemption Based Cost: ${cov.redemptionBasedCost ? "ON" : "OFF"}</p>
              </div>
            ` : `
              <p class="redemption-cost-label">Redemption Based Cost: ${cov.redemptionBasedCost ? "On" : "Off"}</p>
            `}
            ${cov.redemptionBasedCost ? `
              <div class="redemption-cost-row">
                <span class="is-pooled-field"><input class="styled-checkbox" type="checkbox" ${cov.isPooled ? "checked" : ""} ${isEditMode ? "" : "disabled"} /> Is Pooled</span>
                ${formField("Status Code", cov.statusCode, "", "chevron")}
                ${formField("User Type", cov.userType, "", "chevron")}
                ${formField("Restrictions per Visit", cov.restrictionsPerVisit)}
                ${formField("User Quantity", cov.userQuantity)}
                ${formField("Entity to Bill", cov.entityToBill, "", "chevron")}
              </div>
              ${isEditMode ? `
                <div class="coverage-actions-row">
                  <button class="btn btn--secondary btn--small" type="button">Remove</button>
                  <button class="btn btn--add btn--small" type="button">Add Cost</button>
                </div>
              ` : ""}
            ` : ""}
          </div>
        `)
        .join("");

      const costRows = group.costs
        .map((cost) => `
          <div class="card-budget-fields-row">
            ${formField("Cost Type", cost.costType, "", "chevron")}
            ${formField("Cost Amount", cost.amount)}
            ${formField("Currency", cost.currency, "", "chevron")}
            ${formField("Billed To", cost.billedTo, "", "chevron")}
            ${formField("Billing Options", cost.billingOptions, "", "chevron")}
          </div>
        `)
        .join("");

      const counts = group.qualification.counts;
      const qualificationTabs = `
        <span>Global (${counts.global})</span>
        <span>Hurdle (${counts.hurdle})</span>
        <span>MCG (${counts.mcg})</span>
      `;

      return `
        <div class="card-budget-group">
          ${formField("Card Types", group.cardTypes.join(", "), "", "chevron")}

          <h3 class="benefit-subsection-title">Total Budget</h3>
          <div class="card-budget-total">
            ${formField("Total Value of Benefit", group.totalBudgetValue)}
            ${formField("Currency", group.currency, "", "chevron")}
          </div>

          <div class="card-budget-box-header card-budget-box-header--cost">
            <h3 class="benefit-subsection-title" style="margin:0;">Cost</h3>
            ${isEditMode ? `<button class="btn btn--add" type="button">+ New Cost</button>` : ""}
          </div>
          <div class="card-budget-box">
            ${costRows}
          </div>

          <div class="card-budget-box-header card-budget-box-header--qualification">
            <h3 class="benefit-subsection-title" style="margin:0;">Qualification</h3>
            ${isEditMode ? `<button class="btn btn--add" type="button">+ New Tier</button>` : ""}
          </div>
          <div class="card-budget-box">
            <div class="qualification-tabs">${qualificationTabs}</div>
            <table class="tier-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Description</th>
                  <th>Country</th>
                  <th>Spend Amount From</th>
                  <th>Spend Amount To</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  ${isEditMode ? `<th class="tier-delete-col"></th>` : ""}
                </tr>
              </thead>
              <tbody>${tierRows}</tbody>
            </table>
            ${coverageBlocks}
          </div>

          ${isEditMode ? `<div class="add-new-card-value-row"><button class="btn btn--add add-new-card-value-btn" type="button">+ Add New Card and Budget</button></div>` : ""}
        </div>
      `;
    })
    .join("");
}

function renderAttachmentTiles(documents, isEditMode = false) {
  return documents
    .map((file) => `
      <div class="attachment-tile">
        <div class="attachment-tile-header"><img src="assets/icon-document.svg" alt="" /></div>
        <div class="attachment-tile-body">
          <p class="attachment-tile-title">${file.category}</p>
          <p class="attachment-tile-filename">${file.filename}</p>
          ${isEditMode ? `
            <div class="attachment-tile-actions">
              <button class="attachment-tile-action" type="button">Replace</button>
              <button class="attachment-tile-action attachment-tile-action--delete" type="button">Delete document <span class="attachment-tile-action-chevron"></span></button>
            </div>
          ` : ""}
        </div>
      </div>
    `)
    .join("");
}

function renderLanguageTabs(languages) {
  const tabs = languages
    .map((lang, index) => `
      <button class="language-tab${index === 0 ? " language-tab--active" : ""}" type="button" data-language-index="${index}">
        Optional Language ${index + 1}: ${lang.language}
      </button>
    `)
    .join("");
  const emptySlot = `<span class="language-tab" style="cursor:default;">Optional Language ${languages.length + 1}: None</span>`;
  return tabs + emptySlot;
}

function renderLanguagePanels(languages, isEditMode = false) {
  return languages
    .map((lang, index) => `
      <div class="language-panel${index === 0 ? " language-panel--active" : ""}" data-language-panel="${index}">
        <div class="basics-grid">
          ${formField("Select Optional Language " + (index + 1), lang.language, "", "chevron")}
          ${formField("Benefit Name", lang.benefitName, "form-field--new-row")}
          ${formField("Benefit Short Description", lang.shortDescription, "form-field--span-2")}
          ${formField("Benefit Long Description", lang.longDescription, "form-field--span-2")}
          ${formField("Benefit Category", lang.benefitCategory, "", "chevron")}
        </div>
        <h3 class="benefit-subsection-title language-documents-title">Language Documents</h3>
        <div class="attachments-list">${renderAttachmentTiles(lang.documents, isEditMode)}</div>
      </div>
    `)
    .join("");
}

function renderBenefitPage(benefit) {
  currentBenefit = benefit;
  const status = STATUS_CONFIG[benefit.status];
  const isEditMode = benefit.status === "unsaved-draft" || benefit.status === "saved-draft";

  document.body.classList.toggle("benefit-page--edit", isEditMode);

  document.getElementById("benefit-page-title").textContent = benefit.benefitName;

  const statusBadge = document.getElementById("sidebar-status-badge");
  statusBadge.className = `badge ${status.badgeClass}`;
  statusBadge.querySelector(".badge-icon").src = status.icon;
  statusBadge.querySelector(".badge-label").textContent = status.label;

  renderWizard(status.wizardState, "sidebar-wizard");

  document.getElementById("sidebar-benefit-id").textContent = benefit.benefitId;
  document.getElementById("sidebar-start-date").textContent = benefit.startDate;
  document.getElementById("sidebar-related-title").textContent =
    `Related Benefits: ${countRelatedBenefits(benefit.relatedBenefits)}`;
  document.getElementById("sidebar-related-benefits").innerHTML =
    renderRelatedBenefits(benefit, benefit.parentBenefitName || benefit.benefitName);

  document.getElementById("basics-vces").disabled = !isEditMode;
  document.getElementById("basics-issuer-sourced").disabled = !isEditMode;
  document.getElementById("basics-insurance").disabled = !isEditMode;

  document.getElementById("basics-internal-name").textContent = benefit.internalName;
  document.getElementById("basics-short-description").textContent = benefit.shortDescription;
  document.getElementById("basics-display-name").textContent = benefit.displayName;
  document.getElementById("basics-long-description").textContent = benefit.longDescription;
  document.getElementById("basics-region").textContent = benefit.region;
  document.getElementById("basics-countries").textContent = benefit.countries.join(", ");
  document.getElementById("basics-issuer-bank").textContent = benefit.issuerBank;
  document.getElementById("basics-benefit-type").textContent = benefit.benefitType;
  document.getElementById("basics-benefit-category").textContent = benefit.benefitCategory;
  document.getElementById("basics-supplier").textContent = benefit.supplier;
  document.getElementById("basics-broker").textContent = benefit.broker;
  document.getElementById("basics-service-provider").textContent = benefit.serviceProvider;

  document.getElementById("basics-vces").checked = benefit.servicedByVCES;
  document.getElementById("basics-issuer-sourced").checked = benefit.issuerSourced;
  document.getElementById("basics-insurance").checked = benefit.insuranceBenefit;

  document.getElementById("basics-start-date").textContent = benefit.startDate;
  document.getElementById("basics-end-date").textContent = benefit.endDate;
  document.getElementById("basics-coverage-until").textContent = benefit.coverageUntilDate;
  document.getElementById("basics-funded-by").textContent = benefit.fundedBy;
  document.getElementById("basics-core-optional").textContent = benefit.coreOptional;

  document.getElementById("basics-redemption-description").textContent = benefit.redemptionLinkDescription;
  document.getElementById("basics-redemption-url").textContent = benefit.redemptionLinkUrl;

  document.getElementById("basics-as-of-date").textContent = benefit.asOfDate;
  const currentVersionNumber = (benefit.versions.find((v) => v.current) || benefit.versions[0]).version;
  document.getElementById("basics-version").textContent = currentVersionNumber;

  document.getElementById("card-budget-groups").innerHTML = renderCardBudgetGroups(benefit.cardBudgetGroups, isEditMode);

  document.getElementById("nedc-issuer-reference").textContent = benefit.nonEffectiveDatedChanges.issuerBenefitReference;
  document.getElementById("nedc-billing-options").textContent = benefit.nonEffectiveDatedChanges.billingOptions;
  document.getElementById("nedc-supplier-benefit-name").textContent = benefit.nonEffectiveDatedChanges.supplierBenefitName;
  document.getElementById("nedc-supplier-benefit-id").textContent = benefit.nonEffectiveDatedChanges.supplierBenefitId;
  document.getElementById("nedc-cardholder-notes").textContent = benefit.nonEffectiveDatedChanges.cardholderNotes;
  document.getElementById("nedc-csr-notes").textContent = benefit.nonEffectiveDatedChanges.csrNotes;

  document.getElementById("attachments-video-url").textContent = benefit.videoUrl;
  document.getElementById("attachments-list").innerHTML = renderAttachmentTiles(benefit.attachments, isEditMode);

  document.getElementById("language-tabs").innerHTML = renderLanguageTabs(benefit.additionalLanguages);
  document.getElementById("language-panels").innerHTML = renderLanguagePanels(benefit.additionalLanguages, isEditMode);
  document.querySelectorAll(".language-tab[data-language-index]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const index = tab.dataset.languageIndex;
      document.querySelectorAll(".language-tab[data-language-index]").forEach((t) => {
        t.classList.toggle("language-tab--active", t.dataset.languageIndex === index);
      });
      document.querySelectorAll("[data-language-panel]").forEach((panel) => {
        panel.classList.toggle("language-panel--active", panel.dataset.languagePanel === index);
      });
    });
  });
}

function animateScrollTo(targetY, duration) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    window.scrollTo(0, startY + distance * eased);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function initBenefitPageControls() {
  document.getElementById("benefit-cancel-top").addEventListener("click", navigateToMenu);
  document.getElementById("benefit-cancel-footer").addEventListener("click", navigateToMenu);
  document.querySelector('.topnav-tab[data-nav="benefits"]').addEventListener("click", navigateToMenu);

  document.getElementById("benefit-create-extension-top").addEventListener("click", () => {
    if (currentBenefit) navigateToExtension(currentBenefit);
  });
  document.getElementById("benefit-create-extension-footer").addEventListener("click", () => {
    if (currentBenefit) navigateToExtension(currentBenefit);
  });

  let suppressScrollSpy = false;

  document.querySelectorAll(".sidebar-nav-item").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      suppressScrollSpy = true;

      document.querySelectorAll(".sidebar-nav-item").forEach((item) => {
        item.classList.toggle("sidebar-nav-item--active", item === link);
      });

      const target = document.getElementById(`section-${link.dataset.section}`);
      if (!target) return;
      const targetY = target.getBoundingClientRect().top + window.scrollY - 24;
      animateScrollTo(targetY, 350);

      setTimeout(() => { suppressScrollSpy = false; }, 400);
    });
  });

  const sections = Array.from(document.querySelectorAll(".benefit-section"));
  const navItems = Array.from(document.querySelectorAll(".sidebar-nav-item"));

  function updateActiveSection() {
    if (suppressScrollSpy) return;
    let activeSection = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= 100) {
        activeSection = section;
      }
    });
    navItems.forEach((item) => {
      item.classList.toggle("sidebar-nav-item--active", item.dataset.section === activeSection.id.replace("section-", ""));
    });
  }

  window.addEventListener("scroll", updateActiveSection);
  updateActiveSection();
}

document.addEventListener("DOMContentLoaded", () => {
  updateTopnavDateTime();
  setInterval(updateTopnavDateTime, 30000);

  if (document.getElementById("view-menu")) {
    renderBenefitRows();
    renderPagination();
    initOverlayControls();
  }

  if (document.getElementById("view-benefit-page")) {
    const stored = sessionStorage.getItem("activeBenefit");
    const benefit = stored ? JSON.parse(stored) : PLACEHOLDER_BENEFIT;
    renderBenefitPage(benefit);
    initBenefitPageControls();
  }
});
