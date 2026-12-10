/* benefit.js — benefit page rendering and behavior. No data. No styling.
   Depends on shared.js being loaded first (renderWizard,
   resolveRelatedBenefits, navigateToMenu, navigateToExtension). */

let currentBenefit = null;
let currentIsEditMode = false;
let currentDetailsOnly = false; // "Edit details" on a Published benefit: only wording, notes, languages, documents unlock
let liveSnapshot = null;        // the published version as it was before Edit details, kept until edits are approved

/* Fields "Edit details" may change on a Published benefit. Anything that
   affects who qualifies, what they get or what it costs stays locked --
   those changes need a new version. */
const DETAILS_EDITABLE_PATHS = ["internalName", "displayName", "shortDescription", "longDescription", "nonEffectiveDatedChanges", "additionalLanguages", "attachments", "videoUrl"];

function isFieldEditable(bindPath) {
  if (!currentIsEditMode) return false;
  if (!currentDetailsOnly) return true;
  return !!bindPath && DETAILS_EDITABLE_PATHS.some((p) => bindPath === p || bindPath.startsWith(p + "."));
}
let openMultiselectBindPath = null; // which multiselect panel (if any) should stay open across re-renders
let pendingTierContext = null; // { groupPath, coverageIndex } while the Add New Tier overlay is open
let submitValidationActive = false; // true after a failed Submit, until a clean one -- keeps errors live-updating as fields are fixed
let activeLanguageIndex = 0; // which Additional Language tab/panel is shown -- tracked so it survives a full re-render
let manualEditOverride = false; // true once Edit is clicked on a Published/Pending/Rejected/Expired benefit -- forces edit mode even though status alone wouldn't
let pendingUploadContext = null; // { bindPath, index } for whichever document tile's overlay is open (main Attachments or a specific language's documents)
let pendingUploadTimer = null; // the 1.2s "uploading" stage's setTimeout handle, cleared if the overlay is closed early

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function articleFor(label) {
  return /^[aeiou]/i.test(label) ? "an" : "a";
}

/* Dotted/indexed path helpers into currentBenefit, e.g. "internalName",
   "nonEffectiveDatedChanges.cardholderNotes", "cardBudgetGroups.0.costs.1.costType". */
function getPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

function setPath(obj, path, value) {
  const keys = path.split(".");
  const lastKey = keys.pop();
  const target = keys.reduce((acc, key) => acc[key], obj);
  target[lastKey] = value;
}

function toIsoDate(mmddyyyy) {
  if (!mmddyyyy || !mmddyyyy.includes("/")) return "";
  const [mm, dd, yyyy] = mmddyyyy.split("/");
  return `${yyyy}-${mm}-${dd}`;
}

function fromIsoDate(yyyymmdd) {
  if (!yyyymmdd || !yyyymmdd.includes("-")) return "";
  const [yyyy, mm, dd] = yyyymmdd.split("-");
  return `${mm}/${dd}/${yyyy}`;
}

/* Renders either escaped plain text (view mode) or a bound, editable control
   (edit mode). bindPath is resolved against currentBenefit by the delegated
   input/change handlers below. */
function renderFieldValue(value, bindPath, controlType = "text", options = null) {
  if (!isFieldEditable(bindPath)) return escapeHtml(value);

  if (controlType === "select") {
    const optionList = options ? options.slice() : [];
    // An empty value (a blank benefit's Currency, Funded By, Core/Optional,
    // etc.) gets a real "Select..." placeholder instead of unshifting "" in
    // as a blank-looking option -- same convention the Add New Tier overlay
    // already uses for its own selects, just applied at the one shared
    // render path instead of duplicated per field.
    let placeholderHtml = "";
    if (!value) {
      placeholderHtml = `<option value="" disabled selected>Select...</option>`;
    } else if (!optionList.includes(value)) {
      optionList.unshift(value); // always show the current value, even if not in the list yet
    }
    const optionsHtml = optionList.map((opt) =>
      `<option value="${escapeHtml(opt)}"${opt === value ? " selected" : ""}>${escapeHtml(opt)}</option>`
    ).join("");
    return `<select class="field-input" data-bind="${bindPath}">${placeholderHtml}${optionsHtml}</select>`;
  }

  if (controlType === "date") {
    return `<input class="field-input" type="date" data-bind="${bindPath}" data-format="date" value="${toIsoDate(value)}" />`;
  }

  if (controlType === "textarea") {
    return `<textarea class="field-input" data-bind="${bindPath}">${escapeHtml(value)}</textarea>`;
  }

  return `<input class="field-input" type="text" data-bind="${bindPath}" value="${escapeHtml(value)}" />`;
}

/* Multi-select dropdown (Card Types, Country / Countries) per Figma node
   1887-26685: closed trigger box + panel with Select All (indeterminate when
   partially selected) and checkbox rows. (Figma's search row is omitted --
   not functional for this prototype.) */
function renderMultiSelect(bindPath, allOptions, selectedValues) {
  const displayValue = selectedValues.join(", ");

  // Regular fields keep their .form-field-box in view mode "for free" -- the
  // box lives in the static HTML wrapper around them, not in the render
  // function's own output. Multiselects build their own box only in edit
  // mode (the trigger + panel below), so the view-mode branch needs to wrap
  // itself in the same box class to match every other field's appearance.
  if (!isFieldEditable(bindPath)) return `<div class="form-field-box">${escapeHtml(displayValue)}</div>`;

  const allSelected = selectedValues.length === allOptions.length;
  const noneSelected = selectedValues.length === 0;
  const selectAllIndeterminate = !allSelected && !noneSelected;

  const optionsHtml = allOptions.map((opt) => {
    const isSelected = selectedValues.includes(opt);
    return `
      <div class="multiselect-option-row${isSelected ? " multiselect-option-row--selected" : ""}" data-option-value="${escapeHtml(opt)}">
        <input class="styled-checkbox multiselect-checkbox" type="checkbox" ${isSelected ? "checked" : ""} tabindex="-1" />
        <span>${escapeHtml(opt)}</span>
      </div>
    `;
  }).join("");

  return `
    <div class="form-field-box multiselect-trigger" tabindex="0">${escapeHtml(displayValue)}</div>
    <div class="multiselect-panel" data-bind="${bindPath}">
      <div class="multiselect-options">
        <div class="multiselect-option-row multiselect-select-all" data-select-all="true">
          <input class="styled-checkbox multiselect-checkbox" type="checkbox" ${allSelected ? "checked" : ""} data-indeterminate="${selectAllIndeterminate}" tabindex="-1" />
          <span>Select All</span>
        </div>
        ${optionsHtml}
      </div>
    </div>
  `;
}

function formField(label, value, extraClass = "", fieldType = "plain", bindPath = null, options = null, required = false) {
  const inner = fieldType === "chevron"
    ? renderFieldValue(value, bindPath, "select", options)
    : renderFieldValue(value, bindPath);
  const typeClass = fieldType === "chevron" ? " form-field--chevron" : "";
  return `
    <div class="form-field ${extraClass}${typeClass}">
      <label class="form-field-label">${label}${required ? " *" : ""}</label>
      <div class="form-field-box">${inner}</div>
    </div>
  `;
}

function renderCardBudgetGroups(groups, isEditMode = false) {
  return groups
    .map((group, groupIndex) => {
      const groupPath = `cardBudgetGroups.${groupIndex}`;

      const tierRows = group.qualification.tiers
        .map((tier, tierIndex) => {
          const tierPath = `${groupPath}.qualification.tiers.${tierIndex}`;
          return `
          <tr data-tier-row="${tierPath}">
            <td>${renderFieldValue(tier.tierId, `${tierPath}.tierId`)}</td>
            <td>${renderFieldValue(tier.description, `${tierPath}.description`)}</td>
            <td>${renderFieldValue(tier.country, `${tierPath}.country`)}</td>
            <td>${renderFieldValue(tier.spendFrom, `${tierPath}.spendFrom`)}</td>
            <td>${renderFieldValue(tier.spendTo, `${tierPath}.spendTo`)}</td>
            <td>${renderFieldValue(tier.startDate, `${tierPath}.startDate`, "date")}</td>
            <td>${renderFieldValue(tier.endDate, `${tierPath}.endDate`, "date")}</td>
            ${isEditMode ? `<td class="tier-delete-col"><button class="tier-delete-btn" type="button" aria-label="Delete tier" data-action="remove-tier" data-group-path="${groupPath}" data-index="${tierIndex}"><img src="assets/X-blue.svg" alt="" /></button></td>` : ""}
          </tr>
        `;
        })
        .join("");

      const coverageBlocks = group.qualification.coverage
        .map((cov, covIndex) => {
          const covPath = `${groupPath}.qualification.coverage.${covIndex}`;
          return `
          <div class="coverage-block">
            <p class="coverage-block-title">${cov.isCustomTier ? "Coverage: " : "Coverage - "}${escapeHtml(cov.tierLabel)}</p>
            <div class="redemption-cost-row">
              ${formField("Coverage Type", cov.coverageType, "form-field--w400", "chevron", `${covPath}.coverageType`, COVERAGE_TYPE_OPTIONS, true)}
            </div>
            ${isEditMode ? `
              <div class="coverage-toggle-row">
                <input class="toggle-switch" type="checkbox" ${cov.redemptionBasedCost ? "checked" : ""} data-bind="${covPath}.redemptionBasedCost" aria-label="Redemption Based Cost" />
                <p class="redemption-cost-label">Redemption Based Cost: ${cov.redemptionBasedCost ? "ON" : "OFF"}</p>
              </div>
            ` : `
              <p class="redemption-cost-label">Redemption Based Cost: ${cov.redemptionBasedCost ? "On" : "Off"}</p>
            `}
            ${cov.redemptionBasedCost ? `
              <div class="redemption-cost-row">
                <span class="is-pooled-field"><input class="styled-checkbox" type="checkbox" ${cov.isPooled ? "checked" : ""} data-bind="${covPath}.isPooled" ${isEditMode ? "" : "disabled"} /> Is Pooled</span>
                ${formField("Status Code", cov.statusCode, "", "chevron", `${covPath}.statusCode`, STATUS_CODE_OPTIONS)}
                ${formField("User Type", cov.userType, "", "chevron", `${covPath}.userType`, USER_TYPE_OPTIONS)}
                ${formField("Restrictions per Visit", cov.restrictionsPerVisit, "", "plain", `${covPath}.restrictionsPerVisit`)}
                ${formField("User Quantity", cov.userQuantity, "", "plain", `${covPath}.userQuantity`)}
                ${formField("Entity to Bill", cov.entityToBill, "", "chevron", `${covPath}.entityToBill`, FUNDING_ENTITY_OPTIONS)}
                ${isEditMode ? `<button class="btn btn--secondary btn--small coverage-remove-btn" type="button" data-action="remove-coverage-cost" data-bind="${covPath}.redemptionBasedCost">Remove</button>` : ""}
              </div>
            ` : ""}
          </div>
        `;
        })
        .join("");

      const costRows = group.costs
        .map((cost, costIndex) => {
          const costPath = `${groupPath}.costs.${costIndex}`;
          return `
          <div class="card-budget-fields-row">
            ${formField("Cost Type", cost.costType, "", "chevron", `${costPath}.costType`, COST_TYPE_OPTIONS, true)}
            ${formField("Cost Amount", cost.amount, "", "plain", `${costPath}.amount`, null, true)}
            ${formField("Currency", cost.currency, "form-field--currency-narrow", "chevron", `${costPath}.currency`, CURRENCY_OPTIONS, true)}
            ${formField("Billed To", cost.billedTo, "", "chevron", `${costPath}.billedTo`, FUNDING_ENTITY_OPTIONS, true)}
            ${formField("Billing Options", cost.billingOptions, "", "chevron", `${costPath}.billingOptions`, BILLING_OPTIONS_OPTIONS, true)}
            ${isEditMode ? `<button class="cost-delete-btn" type="button" aria-label="Delete cost" data-action="remove-cost" data-group-path="${groupPath}" data-index="${costIndex}"><img src="assets/X-blue.svg" alt="" /></button>` : ""}
          </div>
        `;
        })
        .join("");

      return `
        <div class="card-budget-group benefit-section" id="section-card-budget-group-${groupIndex}">
          <div class="form-field form-field--chevron multiselect-field">
            <label class="form-field-label">Card Types *</label>
            ${renderMultiSelect(`${groupPath}.cardTypes`, CARD_TYPE_OPTIONS, group.cardTypes)}
          </div>

          <h3 class="benefit-subsection-title">Total Budget</h3>
          <div class="card-budget-total">
            ${formField("Total Value of Benefit", group.totalBudgetValue, "", "plain", `${groupPath}.totalBudgetValue`)}
            ${formField("Currency", group.currency, "", "chevron", `${groupPath}.currency`, CURRENCY_OPTIONS)}
          </div>

          <div class="card-budget-box-header card-budget-box-header--cost">
            <h3 class="benefit-subsection-title" style="margin:0;">Cost</h3>
            ${isEditMode ? `<button class="btn btn--add" type="button" data-action="add-cost" data-group-path="${groupPath}">+ New Cost</button>` : ""}
          </div>
          <div class="card-budget-box">
            ${costRows}
          </div>

          <div class="card-budget-box-header card-budget-box-header--qualification">
            <h3 class="benefit-subsection-title" style="margin:0;">Qualification</h3>
            ${isEditMode ? `<button class="btn btn--add" type="button" data-action="add-tier" data-group-path="${groupPath}">+ New Tier</button>` : ""}
          </div>
          <div class="qualification-error-slot" data-qualification-error="${groupPath}"></div>
          <div class="card-budget-box">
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
        </div>
      `;
    })
    .join("");
}

function renderAttachmentTiles(documents, isEditMode = false, bindPath = "attachments") {
  return documents
    .map((file, index) => {
      // A category with no file yet (FAQs, Product Brochure / Flyer) has
      // nothing to show in view mode -- it only appears once edit mode
      // reveals the upload prompt below. Filtering happens per-item (not
      // via .filter() before .map()) so "index" below still matches the
      // real position in the underlying array -- Delete document relies
      // on that index to splice the right entry.
      if (!file.filename && !isEditMode) return "";
      const tileKey = `${bindPath}.${index}`;
      return file.filename ? `
      <div class="attachment-tile" data-tile-key="${tileKey}">
        <div class="attachment-tile-header"><img src="assets/icon-document.svg" alt="" /></div>
        <div class="attachment-tile-body">
          <p class="attachment-tile-title">${escapeHtml(file.category)}</p>
          <p class="attachment-tile-filename">${escapeHtml(file.filename)}</p>
          ${isEditMode ? `
            <div class="attachment-tile-actions">
              <button class="attachment-tile-action" type="button" data-action="replace-document" data-bind="${bindPath}" data-index="${index}">Replace</button>
              <button class="attachment-tile-action attachment-tile-action--delete" type="button" data-action="clear-document" data-bind="${bindPath}" data-index="${index}">Delete document <span class="attachment-tile-action-chevron"></span></button>
            </div>
          ` : ""}
        </div>
      </div>
    ` : `
      <div class="attachment-tile" data-tile-key="${tileKey}">
        <div class="attachment-tile-header"><img src="assets/icon-document.svg" alt="" /></div>
        <div class="attachment-tile-body">
          <p class="attachment-tile-title">${escapeHtml(file.category)}</p>
          <button class="attachment-tile-action attachment-tile-upload-link" type="button" data-action="upload-document" data-bind="${bindPath}" data-index="${index}">+ Upload Document</button>
        </div>
      </div>
    `;
    })
    .join("");
}

/* Every additional language's document list always mirrors the set of
   currently-NAMED categories in the main Attachments list -- gaining a
   blank entry the moment a category is named there, losing it if that
   category is ever cleared. This runs on every render rather than being
   threaded through each individual upload/replace/clear action, so it's
   correct no matter which of those caused the change, and correct for a
   freshly-added language too (it just starts synced to whatever's already
   named). */
function syncLanguageDocuments(benefit) {
  const namedCategories = benefit.attachments.filter((file) => file.filename).map((file) => file.category);
  benefit.additionalLanguages.forEach((lang) => {
    const existingByCategory = {};
    lang.documents.forEach((doc) => { existingByCategory[doc.category] = doc; });
    lang.documents = namedCategories.map((category) => existingByCategory[category] || { category, filename: "" });
  });
}

/* Upload document overlay (Figma nodes 1829-149934 / -149954 / -149966).
   One overlay, three content states (select / uploading / success) swapped
   inside #upload-doc-content via crossfadeUploadContent. Reused for both
   "+ Upload Document" (blank name) and "Replace" (pre-filled with the
   current name) on any document tile -- main Attachments or a specific
   language's -- via pendingUploadContext's bindPath. */
function renderUploadSelectHtml(prefillName) {
  return `
    <div class="upload-dropzone">
      <img src="assets/icon-upload-document.svg" alt="" class="upload-dropzone-icon" />
      <p class="upload-dropzone-text">Drag and drop DOC, PDF, TXT, or XLSX file up to 2 megabytes.<br>Recommended file size is under one megabyte.</p>
      <button class="btn btn--secondary" type="button" data-action="upload-doc-select-files">Select files</button>
    </div>
    <div class="form-field">
      <label class="form-field-label">Enter Document Name *</label>
      <div class="form-field-box"><input class="field-input" type="text" id="upload-doc-name" maxlength="60" value="${escapeHtml(prefillName || "")}" /></div>
    </div>
    <div class="overlay-actions">
      <button class="btn btn--secondary" type="button" data-action="upload-doc-cancel">Cancel</button>
      <button class="btn btn--primary" type="button" data-action="upload-doc-add">Add Document</button>
    </div>
  `;
}

function renderUploadUploadingHtml() {
  return `
    <div class="upload-status">
      <img src="assets/icon-upload-document.svg" alt="" class="upload-status-icon" />
      <p class="upload-status-text">Upload in progress...</p>
    </div>
    <div class="overlay-actions">
      <button class="btn btn--secondary" type="button" data-action="upload-doc-cancel">Cancel</button>
      <button class="btn btn--primary" type="button" disabled>Add Document</button>
    </div>
  `;
}

function renderUploadSuccessHtml() {
  return `
    <div class="upload-status">
      <img src="assets/icon-success.svg" alt="" class="upload-status-icon" />
      <p class="upload-status-text">Success! Your document has been uploaded.</p>
    </div>
    <div class="overlay-actions">
      <button class="btn btn--secondary" type="button" data-action="upload-doc-close">Close</button>
      <button class="btn btn--primary" type="button" data-action="upload-doc-choose-new">Choose new file</button>
    </div>
  `;
}

function openUploadOverlay(bindPath, index, prefillName) {
  pendingUploadContext = { bindPath, index };
  const category = getPath(currentBenefit, bindPath)[index].category;
  document.getElementById("upload-doc-title").textContent = `Upload document: ${category}`;
  const content = document.getElementById("upload-doc-content");
  content.style.opacity = "1";
  content.innerHTML = renderUploadSelectHtml(prefillName);
  showOverlayEl(document.getElementById("upload-doc-shade"), document.getElementById("upload-doc-overlay"));
}

function closeUploadOverlay() {
  if (pendingUploadTimer) {
    clearTimeout(pendingUploadTimer);
    pendingUploadTimer = null;
  }
  pendingUploadContext = null;
  hideOverlayEl(document.getElementById("upload-doc-shade"), document.getElementById("upload-doc-overlay"));
}

/* Fades the current content out over 0.1s, swaps it, fades the new content
   in over 0.1s -- 0.2s total, matching both the select->uploading and
   uploading->success transitions specified in Figma. */
function crossfadeUploadContent(html) {
  const content = document.getElementById("upload-doc-content");
  content.style.opacity = "0";
  setTimeout(() => {
    content.innerHTML = html;
    void content.offsetWidth; // force reflow so the opacity change below actually transitions rather than being coalesced
    content.style.opacity = "1";
  }, 100);
}

function submitUploadDocument() {
  const input = document.getElementById("upload-doc-name");
  const name = input.value.trim();
  if (!name) {
    markFieldErrorEl(input, "Must enter a Document Name");
    return;
  }
  crossfadeUploadContent(renderUploadUploadingHtml());
  pendingUploadTimer = setTimeout(() => {
    pendingUploadTimer = null;
    completeUpload(name);
  }, 1200);
}

function completeUpload(name) {
  if (!pendingUploadContext) return;
  const arr = getPath(currentBenefit, pendingUploadContext.bindPath);
  arr[pendingUploadContext.index].filename = name;
  crossfadeUploadContent(renderUploadSuccessHtml());
  scheduleRerender(); // updates the tile behind the overlay so it's already correct once closed
}

function startNewUpload() {
  crossfadeUploadContent(renderUploadSelectHtml(""));
}

function renderLanguageTabs(languages) {
  const tabs = languages
    .map((lang, index) => `
      <button class="language-tab${index === activeLanguageIndex ? " language-tab--active" : ""}" type="button" data-language-index="${index}">
        Optional Language ${index + 1}: ${escapeHtml(lang.language || "None")}
      </button>
    `)
    .join("");
  // Only two additional languages are ever possible (Português, Español) --
  // once both slots are filled there's no third empty tab to offer, and a
  // next slot isn't offered while an existing one is still blank (Optional
  // Language 1 is always present, unfilled, so there's already a slot open).
  const filledCount = languages.filter((lang) => lang.language).length;
  const hasBlankSlot = languages.some((lang) => !lang.language);
  if (filledCount >= 2 || hasBlankSlot) return tabs;
  const emptySlot = `<button class="language-tab" type="button" data-action="add-language">Optional Language ${languages.length + 1}: None</button>`;
  return tabs + emptySlot;
}

function renderLanguagePanels(languages, isEditMode = false) {
  return languages
    .map((lang, index) => {
      const langPath = `additionalLanguages.${index}`;
      return `
      <div class="language-panel${index === activeLanguageIndex ? " language-panel--active" : ""}" data-language-panel="${index}">
        <div class="basics-grid">
          ${formField("Select Optional Language " + (index + 1), lang.language, "", "chevron", `${langPath}.language`, ADDITIONAL_LANGUAGE_OPTIONS.filter((opt) => !languages.some((other, j) => j !== index && other.language === opt)))}
          ${isEditMode && lang.language ? `<button class="btn btn--secondary btn--small language-remove-btn" type="button" data-action="remove-language" data-index="${index}">Remove ${escapeHtml(lang.language)}</button>` : ""}
          ${formField("Benefit Name", lang.benefitName, "form-field--new-row", "plain", `${langPath}.benefitName`)}
          ${formField("Benefit Short Description", lang.shortDescription, "form-field--span-2", "plain", `${langPath}.shortDescription`)}
          ${formField("Benefit Long Description", lang.longDescription, "form-field--span-2", "plain", `${langPath}.longDescription`)}
          ${formField("Benefit Category", lang.benefitCategory, "", "plain", `${langPath}.benefitCategory`)}
        </div>
        <h3 class="benefit-subsection-title language-documents-title">Language Documents</h3>
        <div class="attachments-list">${renderAttachmentTiles(lang.documents, isEditMode, `${langPath}.documents`)}</div>
      </div>
    `;
    })
    .join("");
}

// Remove / Undo for Additional Language Support. Optional Language 1 always
// exists, so removing the only language resets it to a blank slot; removing
// Language 1 while Language 2 exists moves Language 2 up.
let lastRemovedLanguage = null;

function blankLanguage() {
  return { language: "", benefitName: "", shortDescription: "", longDescription: "", benefitCategory: "", documents: [] };
}

function removeLanguage(index) {
  const langs = currentBenefit.additionalLanguages;
  const [removed] = langs.splice(index, 1);
  if (!langs.length) langs.push(blankLanguage());
  lastRemovedLanguage = { lang: removed, index };
  activeLanguageIndex = 0;
  showStatusToast(`${removed.language} removed.`, { onUndo: undoRemoveLanguage });
  scheduleRerender();
}

function undoRemoveLanguage() {
  if (!lastRemovedLanguage) return;
  const langs = currentBenefit.additionalLanguages;
  for (let i = langs.length - 1; i >= 0; i--) if (!langs[i].language) langs.splice(i, 1);
  const at = Math.min(lastRemovedLanguage.index, langs.length);
  langs.splice(at, 0, lastRemovedLanguage.lang);
  activeLanguageIndex = at;
  lastRemovedLanguage = null;
  hideStatusToast();
  scheduleRerender();
}

function renderRedemptionLinks(links, isEditMode = false) {
  return links
    .map((link, index) => `
      <div class="basics-grid">
        ${formField("Redemption Link Description", link.description, "form-field--span-2", "plain", `redemptionLinks.${index}.description`)}
        ${formField("Redemption Link URL", link.url, "", "plain", `redemptionLinks.${index}.url`)}
      </div>
    `)
    .join("");
}

function renderBenefitPage(benefit) {
  currentBenefit = benefit;
  syncLanguageDocuments(benefit);
  const status = STATUS_CONFIG[benefit.status];
  currentIsEditMode = benefit.status === "unsaved-draft" || benefit.status === "saved-draft" || manualEditOverride;
  currentDetailsOnly = currentIsEditMode && benefit.status === "published";
  const isEditMode = currentIsEditMode;
  // Locked sections (card types, budgets, tiers, redemption links, Basics
  // checkboxes) render as view-only under Edit details.
  const isFullEdit = isEditMode && !currentDetailsOnly;

  document.body.classList.toggle("benefit-page--edit", isEditMode);
  document.body.classList.toggle("benefit-page--details", currentDetailsOnly);
  document.body.classList.toggle("benefit-page--expired", benefit.status === "expired");
  document.getElementById("benefit-details-note").hidden = !currentDetailsOnly;
  // Published: Edit only unlocks details, and Duplicate is how a new version starts.
  document.querySelectorAll(".benefit-edit-btn").forEach((btn) => {
    btn.textContent = benefit.status === "published" ? "Edit details" : "Edit";
  });
  ["benefit-duplicate-top", "benefit-duplicate-footer"].forEach((id) => {
    document.getElementById(id).textContent = benefit.status === "published" ? "Create New Version" : "Duplicate";
  });
  const revisionNote = document.getElementById("sidebar-revision-note");
  revisionNote.textContent = revisionNoteText(benefit);
  revisionNote.hidden = !benefit.revision;
  // Create Extension is not available on a grandchild (Ext Lvl 2) -- there's
  // no level after it to create.
  document.body.classList.toggle("benefit-page--no-extension", benefit.hierarchyLevel === "Ext Lvl 2");

  document.getElementById("benefit-page-title").textContent = benefit.benefitName;

  const statusBadge = document.getElementById("sidebar-status-badge");
  statusBadge.className = `badge ${status.badgeClass}`;
  statusBadge.querySelector(".badge-icon").src = status.icon;
  statusBadge.querySelector(".badge-label").textContent = status.label;

  renderWizard(status.wizardState, "sidebar-wizard");

  document.getElementById("sidebar-benefit-id").textContent = benefit.benefitId;
  document.getElementById("sidebar-start-date").textContent = benefit.startDate;

  const related = resolveRelatedBenefits(benefit);
  document.getElementById("sidebar-related-title").textContent = `Related Benefits: ${related.count}`;
  document.getElementById("sidebar-related-benefits").innerHTML = related.html;

  document.getElementById("basics-vces").disabled = !isFullEdit;
  document.getElementById("basics-issuer-sourced").disabled = !isFullEdit;
  document.getElementById("basics-insurance").disabled = !isFullEdit;

  document.getElementById("basics-internal-name").innerHTML = renderFieldValue(benefit.internalName, "internalName");
  document.getElementById("basics-short-description").innerHTML = renderFieldValue(benefit.shortDescription, "shortDescription", "textarea");
  document.getElementById("basics-display-name").innerHTML = renderFieldValue(benefit.displayName, "displayName");
  document.getElementById("basics-long-description").innerHTML = renderFieldValue(benefit.longDescription, "longDescription", "textarea");
  document.getElementById("basics-region").innerHTML = renderFieldValue(benefit.region, "region");

  document.getElementById("basics-countries-field").innerHTML = `
    <label class="form-field-label">Country / Countries</label>
    ${renderMultiSelect("countries", COUNTRY_OPTIONS, benefit.countries)}
  `;

  document.getElementById("basics-issuer-bank").innerHTML = renderFieldValue(benefit.issuerBank, "issuerBank");
  document.getElementById("basics-benefit-type").innerHTML = renderFieldValue(benefit.benefitType, "benefitType");
  document.getElementById("basics-benefit-category").innerHTML = renderFieldValue(benefit.benefitCategory, "benefitCategory", "select", BENEFIT_CATEGORY_OPTIONS);
  document.getElementById("basics-supplier").innerHTML = renderFieldValue(benefit.supplier, "supplier");
  document.getElementById("basics-broker").innerHTML = renderFieldValue(benefit.broker, "broker");
  document.getElementById("basics-service-provider").innerHTML = renderFieldValue(benefit.serviceProvider, "serviceProvider");

  document.getElementById("basics-vces").checked = benefit.servicedByVCES;
  document.getElementById("basics-issuer-sourced").checked = benefit.issuerSourced;
  document.getElementById("basics-insurance").checked = benefit.insuranceBenefit;

  document.getElementById("basics-start-date").innerHTML = renderFieldValue(benefit.startDate, "startDate", "date");
  document.getElementById("basics-end-date").innerHTML = renderFieldValue(benefit.endDate, "endDate", "date");
  document.getElementById("basics-coverage-until").innerHTML = renderFieldValue(benefit.coverageUntilDate, "coverageUntilDate", "date");
  document.getElementById("basics-funded-by").innerHTML = renderFieldValue(benefit.fundedBy, "fundedBy", "select", FUNDING_ENTITY_OPTIONS);
  document.getElementById("basics-core-optional").innerHTML = renderFieldValue(benefit.coreOptional, "coreOptional", "select", CORE_OPTIONAL_OPTIONS);

  document.getElementById("redemption-links-list").innerHTML = renderRedemptionLinks(benefit.redemptionLinks, isFullEdit);

  document.getElementById("basics-as-of-date").textContent = benefit.asOfDate;
  const currentVersionNumber = (benefit.versions.find((v) => v.current) || benefit.versions[0]).version;
  document.getElementById("basics-version").textContent = currentVersionNumber;

  document.getElementById("card-budget-groups").innerHTML = renderCardBudgetGroups(benefit.cardBudgetGroups, isFullEdit);

  document.getElementById("sidebar-nav-groups").innerHTML = benefit.cardBudgetGroups.map((_, groupIndex) => `
    <a class="sidebar-nav-item sidebar-nav-item--sub" href="#section-card-budget-group-${groupIndex}" data-section="card-budget-group-${groupIndex}">
      <img src="assets/icon-card.svg" alt="" /> Group ${groupIndex + 1}
    </a>
  `).join("");

  document.getElementById("nedc-issuer-reference").innerHTML = renderFieldValue(benefit.nonEffectiveDatedChanges.issuerBenefitReference, "nonEffectiveDatedChanges.issuerBenefitReference");
  document.getElementById("nedc-billing-options").innerHTML = renderFieldValue(benefit.nonEffectiveDatedChanges.billingOptions, "nonEffectiveDatedChanges.billingOptions", "select", BILLING_OPTIONS_OPTIONS);
  document.getElementById("nedc-supplier-benefit-name").innerHTML = renderFieldValue(benefit.nonEffectiveDatedChanges.supplierBenefitName, "nonEffectiveDatedChanges.supplierBenefitName");
  document.getElementById("nedc-supplier-benefit-id").innerHTML = renderFieldValue(benefit.nonEffectiveDatedChanges.supplierBenefitId, "nonEffectiveDatedChanges.supplierBenefitId");
  document.getElementById("nedc-cardholder-notes").innerHTML = renderFieldValue(benefit.nonEffectiveDatedChanges.cardholderNotes, "nonEffectiveDatedChanges.cardholderNotes", "textarea");
  document.getElementById("nedc-csr-notes").innerHTML = renderFieldValue(benefit.nonEffectiveDatedChanges.csrNotes, "nonEffectiveDatedChanges.csrNotes", "textarea");

  document.getElementById("attachments-video-url").innerHTML = renderFieldValue(benefit.videoUrl, "videoUrl");
  document.getElementById("attachments-list").innerHTML = renderAttachmentTiles(benefit.attachments, isEditMode, "attachments");

  document.getElementById("language-tabs").innerHTML = renderLanguageTabs(benefit.additionalLanguages);
  document.getElementById("language-panels").innerHTML = renderLanguagePanels(benefit.additionalLanguages, isEditMode);
  document.querySelectorAll(".language-tab[data-language-index]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const index = tab.dataset.languageIndex;
      activeLanguageIndex = Number(index);
      document.querySelectorAll(".language-tab[data-language-index]").forEach((t) => {
        t.classList.toggle("language-tab--active", t.dataset.languageIndex === index);
      });
      document.querySelectorAll("[data-language-panel]").forEach((panel) => {
        panel.classList.toggle("language-panel--active", panel.dataset.languagePanel === index);
      });
    });
  });

  // indeterminate is a DOM property, not an HTML attribute -- set it post-render
  document.querySelectorAll('[data-indeterminate="true"]').forEach((cb) => { cb.indeterminate = true; });
  renderParentChange(benefit);
  if (captureEditBaseline) {
    editBaseline = JSON.stringify(currentBenefit);
    captureEditBaseline = false;
  }
}

/* Unsaved-edits warning. The baseline is the benefit as it stood when the
   page opened, when Edit was clicked, or at the last save; anything
   different after that is unsaved. Covers Cancel, the Benefits tab and the
   sidebar family links. Browser back, refresh and closing the tab are out
   of scope for the prototype. */
let editBaseline = null;
let captureEditBaseline = true;
let pendingLeave = null;

function hasUnsavedEdits() {
  return currentIsEditMode && editBaseline !== null && JSON.stringify(currentBenefit) !== editBaseline;
}

function confirmLeave(go) {
  if (!hasUnsavedEdits()) {
    go();
    return;
  }
  pendingLeave = go;
  showOverlayEl(document.getElementById("leave-shade"), document.getElementById("leave-overlay"));
  document.getElementById("leave-keep").focus();
}

function closeLeaveOverlay() {
  pendingLeave = null;
  hideOverlayEl(document.getElementById("leave-shade"), document.getElementById("leave-overlay"));
}

/* "Parent changed" review. Children are copies of their parent, so an
   approved parent change never flows down by itself. Each changed field gets
   a message under it with two choices, and the flag clears once every field
   has one. */
const PARENT_CHANGE_BOXES = { shortDescription: "basics-short-description", longDescription: "basics-long-description" };

function renderParentChange(benefit) {
  // The boxes sit in the static field wrappers, which survive a re-render.
  document.querySelectorAll(".parent-change").forEach((el) => el.remove());
  const note = document.getElementById("benefit-parent-note");
  const fields = (benefit.parentChange && benefit.parentChange.fields) || [];
  note.hidden = !fields.length;
  if (!fields.length) return;
  const count = fields.length === 1 ? "1 field" : `${fields.length} fields`;
  document.getElementById("benefit-parent-note-text").textContent =
    `The parent benefit, ${benefit.parentBenefitName}, changed ${count} on ${benefit.parentChange.date}. Review ${fields.length === 1 ? "it" : "them"} below.`;
  fields.forEach((field) => {
    const box = document.getElementById(PARENT_CHANGE_BOXES[field.path]);
    if (!box) return;
    box.closest(".form-field").insertAdjacentHTML("beforeend", `
      <div class="parent-change">
        <p class="parent-change-text"><img class="parent-change-icon" src="assets/icon-info.svg" alt="" />Parent now says: “${escapeHtml(field.value)}”</p>
        <div class="parent-change-actions">
          <button class="btn btn--secondary btn--small" type="button" data-action="parent-use" data-path="${field.path}">Use parent value</button>
          <button class="btn btn--secondary btn--small" type="button" data-action="parent-keep" data-path="${field.path}">Keep current value</button>
        </div>
      </div>`);
  });
}

function resolveParentChange(path, useParent) {
  const fields = currentBenefit.parentChange.fields;
  const field = fields.find((f) => f.path === path);
  // On a published benefit, using the parent's value is an edit like any
  // other: it goes to approval as a revision, and the live version stays up.
  // A reject restores the snapshot, which brings this field's flag back too.
  const goesToApproval = useParent && currentBenefit.status === "published" && !currentIsEditMode;
  if (goesToApproval && !currentBenefit.revision) {
    const live = JSON.parse(JSON.stringify(currentBenefit));
    currentBenefit.revision = { state: "pending", live };
  } else if (goesToApproval) {
    currentBenefit.revision.state = "pending";
  }
  if (useParent) setPath(currentBenefit, path, field.value);
  currentBenefit.parentChange.fields = fields.filter((f) => f !== field);
  currentBenefit.history.push({
    date: getBusinessToday(),
    text: `${useParent ? "Used parent value" : "Kept current value"} for ${field.label} by Visa Admin UI`
  });
  const done = !currentBenefit.parentChange.fields.length;
  if (done) delete currentBenefit.parentChange;
  saveBenefitOverrideOrCreated();
  scheduleRerender();
  const first = useParent
    ? (goesToApproval ? "Parent value sent for approval. The published version stays live until it's approved." : "Parent value applied.")
    : "Current value kept.";
  showStatusToast(done ? `${first} All parent changes reviewed.` : first);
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

/* Persist currentBenefit into the shared store + sessionStorage's active
   pointer, then re-render. Shared by Save Draft and Submit. */
function persistCurrentBenefit(nextStatus) {
  if (currentDetailsOnly) {
    // Edit details: the benefit stays Published and live. The edits ride
    // along as a revision until an admin approves (keep) or rejects
    // (restore the live copy) them from the menu overlay.
    currentBenefit.revision = {
      state: nextStatus === "pending-approval" ? "pending" : "draft",
      live: (currentBenefit.revision && currentBenefit.revision.live) || liveSnapshot
    };
    if (nextStatus === "pending-approval") manualEditOverride = false; // Submit returns to view mode; Save Draft keeps editing
    saveBenefitOverrideOrCreated();
    scheduleRerender();
    return;
  }
  currentBenefit.status = nextStatus;
  // Once a save actually lands, drop the manual override and let edit mode
  // go back to being purely status-derived -- otherwise Submitting a
  // Published benefit into Pending Approval would leave the page stuck in
  // edit mode instead of defaulting back to view-only, as spec'd.
  manualEditOverride = false;
  // New benefits (New Benefit / Create Extension) already live in the
  // created store from the moment they're made; anything else came from
  // data.js and is saved as an override instead. pageSaved tells
  // deriveFullBenefitPage not to rebuild the page from overlay data.
  saveBenefitOverrideOrCreated();
  scheduleRerender();
}

function saveBenefitOverrideOrCreated() {
  if (getCreatedBenefits().some((b) => b.benefitId === currentBenefit.benefitId)) {
    saveCreatedBenefit(currentBenefit);
  } else {
    currentBenefit.pageSaved = true;
    saveBenefitOverride(currentBenefit);
  }
  sessionStorage.setItem("activeBenefit", JSON.stringify(currentBenefit));
  captureEditBaseline = true; // saved, so the next render is the new baseline
}

/* Re-rendering replaces the DOM subtree of whichever element the current
   event originated in. Doing that synchronously, mid-event, races the
   browser's own focus/blur handling for the element being removed (Chrome:
   "the node to be removed is no longer a child of this node... moved in a
   blur event handler"). Deferring to the next tick lets the current event
   finish first.

   Multiple independent interactions can each schedule their own deferred
   render (e.g. editing a select, then toggling a multiselect option before
   the first render has fired) -- every render is a full fresh regeneration,
   so whichever fires LAST wins and any one-off "reopen the panel" callback
   from an earlier render gets silently discarded by a later one. Rather
   than threading callbacks through every call site, openMultiselectBindPath
   is real state that every render restores, so it doesn't matter how many
   renders fire or in what order. */
let renderScheduled = false;
function scheduleRerender() {
  // Coalesce: if a render is already pending, don't schedule a second one --
  // multiple interactions in quick succession (e.g. a select change, then a
  // multiselect toggle before the first render has fired) would otherwise
  // race, since each is a full fresh regeneration and whichever fires LAST
  // wins. A single pending render always reads currentBenefit and
  // openMultiselectBindPath fresh at fire time, so it captures every edit
  // made up to that point regardless of how many callers asked for a render.
  if (renderScheduled) return;
  renderScheduled = true;
  setTimeout(() => {
    renderScheduled = false;
    renderBenefitPage(currentBenefit);
    if (openMultiselectBindPath) {
      const panel = document.querySelector(`.multiselect-panel[data-bind="${openMultiselectBindPath}"]`);
      if (panel) panel.classList.add("multiselect-panel--open");
    }
    // Once a Submit attempt has failed, keep error states live-updated
    // across every subsequent re-render (select/date changes, add/remove
    // cost or tier rows, etc.) rather than only re-checking on the next
    // Submit click.
    if (submitValidationActive) applyValidationErrors(validateBenefitPage(), false);
  }, 0);
}

/* Add New Tier overlay (Figma node 1891-160015). Opened from the
   Qualification section's "+ New Tier" button, which has already pushed a
   placeholder Coverage block (see the "add-tier" action handler above) --
   this overlay collects the real tier data and, on submit, both populates
   the actual Tier row and finalizes that Coverage block's title. */

const NEW_TIER_REQUIRED_FIELDS = [
  "new-tier-description", "new-tier-country", "new-tier-currency",
  "new-tier-spend-from", "new-tier-start-date", "new-tier-end-date"
];

function populateNewTierSelectOnce(selectId, options) {
  const select = document.getElementById(selectId);
  if (select.dataset.populated) return;
  select.innerHTML = `<option value="" disabled selected>Select...</option>` +
    options.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join("");
  select.dataset.populated = "true";
}

/* Shared red-outline / red-label / red-message-below error decoration, used
   by both this overlay and the main page's Submit validation below. The
   *El variants take an element directly (New Tier overlay fields have
   plain ids, not data-bind); the bindPath variants are a thin wrapper for
   the main page, where every bound control does carry data-bind. */
function clearFieldErrorEl(el) {
  if (!el) return;
  const wrapper = el.closest(".form-field");
  if (!wrapper) return;
  const box = wrapper.querySelector(".form-field-box");
  const label = wrapper.querySelector(".form-field-label");
  const msg = wrapper.querySelector(".field-error-text");
  if (box) box.classList.remove("form-field-box--error");
  if (label) label.classList.remove("form-field-label--error");
  if (msg) msg.remove();
}

function markFieldErrorEl(el, message) {
  if (!el) return null;
  const wrapper = el.closest(".form-field");
  if (!wrapper) return null;
  const box = wrapper.querySelector(".form-field-box");
  const label = wrapper.querySelector(".form-field-label");
  if (box) box.classList.add("form-field-box--error");
  if (label) label.classList.add("form-field-label--error");
  if (!wrapper.querySelector(".field-error-text")) {
    const p = document.createElement("p");
    p.className = "field-error-text";
    p.textContent = message;
    // Appended inside the box itself (not the wrapper) so the box's own
    // border expands to contain the message, instead of the message
    // sitting outside/below it as an unboxed line that throws off the
    // row's vertical rhythm against fields with no error.
    (box || wrapper).appendChild(p);
  }
  return wrapper;
}

function clearFieldError(bindPath) {
  clearFieldErrorEl(document.querySelector(`[data-bind="${bindPath}"]`));
}

function markFieldError(bindPath, message) {
  return markFieldErrorEl(document.querySelector(`[data-bind="${bindPath}"]`), message);
}

const NEW_TIER_FIELD_MESSAGES = {
  "new-tier-description": "Must enter a Tier Description",
  "new-tier-country": "Must select a Country",
  "new-tier-currency": "Select a Country to set the Currency",
  "new-tier-spend-from": "Must enter a Spend Amount From",
  "new-tier-start-date": "Must select a Start Date",
  "new-tier-end-date": "Must select an End Date"
};

function openNewTierOverlay(groupPath, coverageIndex) {
  populateNewTierSelectOnce("new-tier-currency", CURRENCY_OPTIONS);

  // Tiers can only be added for countries the benefit is offered in (Basics).
  const countries = currentBenefit.countries || [];
  const countrySelect = document.getElementById("new-tier-country");
  countrySelect.innerHTML = `<option value="" disabled selected>Select...</option>` +
    countries.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

  NEW_TIER_REQUIRED_FIELDS.concat("new-tier-spend-to").forEach((id) => {
    const el = document.getElementById(id);
    el.value = "";
    clearFieldErrorEl(el);
  });

  pendingTierContext = { groupPath, coverageIndex };
  if (countries.length === 1) countrySelect.value = countries[0];
  applyNewTierCountry();
  if (countries.length === 0) markFieldErrorEl(countrySelect, "Select at least one country in Basics before adding tiers");
  showOverlayEl(document.getElementById("new-tier-shade"), document.getElementById("new-tier-overlay"));
}

function closeNewTierOverlay() {
  hideOverlayEl(document.getElementById("new-tier-shade"), document.getElementById("new-tier-overlay"));
}

/* Cancel, Close (X), and clicking outside all roll back the placeholder
   Coverage block added when the overlay was opened, so there's no orphaned
   Coverage section with no matching tier row. */
function cancelNewTierOverlay() {
  if (pendingTierContext) {
    const group = getPath(currentBenefit, pendingTierContext.groupPath);
    group.qualification.coverage.splice(pendingTierContext.coverageIndex, 1);
    pendingTierContext = null;
    scheduleRerender();
  }
  closeNewTierOverlay();
}

function generateRandomTierId() {
  return String(Math.floor(100 + Math.random() * 900));
}

/* ---- Tier ladder rules ----
   Each country in a group is its own ladder (one currency per country).
   A ladder runs in order with no overlaps and no gaps between tiers; the
   first tier may start above 0.00 (a minimum-spend hurdle). Only the top
   tier may be uncapped. New tiers always go on top of their ladder. */
const toAmount = (v) => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!s || s === "-") return null;
  const n = parseFloat(s.replace(/[^0-9.\-]/g, ""));
  return Number.isNaN(n) ? NaN : n;
};
const formatPlain = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = (n) => Math.round(n * 100) / 100;

function ladderFor(group, country) {
  return group.qualification.tiers
    .filter((t) => t.country === country)
    .map((t) => ({ tier: t, from: toAmount(t.spendFrom), to: toAmount(t.spendTo) }))
    .sort((a, b) => a.from - b.from);
}

function tierName(t) { return t.description || `Tier ${t.tierId}`; }

function checkNewTier(group, country, fromRaw, toRaw) {
  const errors = [];
  const from = toAmount(fromRaw);
  const to = toAmount(toRaw);
  const currency = COUNTRY_CURRENCY[country] || "";
  const money = (n) => `${currency} ${formatPlain(n)}`;
  if (Number.isNaN(from) || from < 0) errors.push({ field: "new-tier-spend-from", message: "Must enter an amount of 0.00 or more" });
  if (Number.isNaN(to)) errors.push({ field: "new-tier-spend-to", message: "Must enter an amount, or leave blank for no upper limit" });
  if (errors.length) return { errors };
  if (to !== null && to <= from) errors.push({ field: "new-tier-spend-to", message: "Spend To must be higher than Spend From" });

  const ladder = ladderFor(group, country);
  const top = ladder[ladder.length - 1];
  let capTier = null, capAt = null;
  if (top) {
    if (top.to === null) {
      if (from <= top.from) {
        errors.push({ field: "new-tier-spend-from", message: `Must start above ${tierName(top.tier)}, which starts at ${money(top.from)}` });
      } else {
        capTier = top.tier; capAt = round2(from - 0.01);
      }
    } else {
      const expected = round2(top.to + 0.01);
      if (from < expected) {
        errors.push({ field: "new-tier-spend-from", message: `Must start above ${tierName(top.tier)}, which runs to ${money(top.to)}. Spend From must be ${money(expected)}` });
      } else if (from > expected) {
        errors.push({ field: "new-tier-spend-from", message: `Leaves ${money(expected)} – ${money(round2(from - 0.01))} uncovered after ${tierName(top.tier)}. Spend From must be ${money(expected)}` });
      }
    }
  }
  return { errors, capTier, capAt };
}

/* Page Submit: re-check every ladder (tier amounts can also be typed into
   the table directly) and every tier's country against Basics. */
function tierLadderErrors(group, groupPath, countries) {
  const errors = [];
  const byCountry = {};
  group.qualification.tiers.forEach((t, i) => (byCountry[t.country] = byCountry[t.country] || []).push({ t, i }));
  Object.entries(byCountry).forEach(([country, rows]) => {
    const rowKey = (i) => `${groupPath}.qualification.tiers.${i}`;
    if (!countries.includes(country)) {
      rows.forEach(({ i }) => errors.push({ groupPath, tierRow: rowKey(i), message: `${country} has tiers, but ${country} isn't selected in Basics` }));
      return;
    }
    const ladder = rows.map(({ t, i }) => ({ t, i, from: toAmount(t.spendFrom), to: toAmount(t.spendTo) })).sort((a, b) => a.from - b.from);
    const money = (n) => `${COUNTRY_CURRENCY[country] || ""} ${formatPlain(n)}`;
    ladder.forEach((r, k) => {
      if (r.to !== null && r.to <= r.from) errors.push({ groupPath, tierRow: rowKey(r.i), message: `${tierName(r.t)}: Spend To must be higher than Spend From` });
      if (r.to === null && k < ladder.length - 1) errors.push({ groupPath, tierRow: rowKey(r.i), message: `${tierName(r.t)} has no upper limit, but ${tierName(ladder[k + 1].t)} starts above it` });
      if (k > 0) {
        const p = ladder[k - 1];
        if (p.to === null) return;
        const expected = round2(p.to + 0.01);
        if (r.from < expected) errors.push({ groupPath, tierRow: rowKey(r.i), message: `${tierName(r.t)} overlaps ${tierName(p.t)}. It must start at ${money(expected)}` });
        else if (r.from > expected) errors.push({ groupPath, tierRow: rowKey(r.i), message: `Gap between ${tierName(p.t)} and ${tierName(r.t)}: ${money(expected)} – ${money(round2(r.from - 0.01))} isn't covered` });
      }
    });
  });
  return errors;
}

/* Keeps tiers (and their parallel Coverage blocks) ordered by country,
   then amount, so each country's ladder reads top to bottom. */
function sortTiers(group) {
  const { tiers, coverage } = group.qualification;
  const rows = tiers.map((t, i) => ({ t, c: coverage[i] }));
  rows.sort((a, b) => a.t.country.localeCompare(b.t.country) || toAmount(a.t.spendFrom) - toAmount(b.t.spendFrom));
  group.qualification.tiers = rows.map((r) => r.t);
  if (coverage.length === tiers.length) group.qualification.coverage = rows.map((r) => r.c);
}

/* Country change in the Add New Tier form: lock the currency to that
   country's, pre-fill Spend From from the top of its ladder, refresh note. */
function applyNewTierCountry() {
  const country = document.getElementById("new-tier-country").value;
  const currencyEl = document.getElementById("new-tier-currency");
  const fromEl = document.getElementById("new-tier-spend-from");
  currencyEl.value = COUNTRY_CURRENCY[country] || "";
  if (currencyEl.value) clearFieldErrorEl(currencyEl);
  if (country && pendingTierContext) {
    const ladder = ladderFor(getPath(currentBenefit, pendingTierContext.groupPath), country);
    const top = ladder[ladder.length - 1];
    fromEl.value = !top ? "0.00" : top.to === null ? "" : formatPlain(round2(top.to + 0.01));
    clearFieldErrorEl(fromEl);
  }
  updateNewTierNote();
}

function updateNewTierNote() {
  const note = document.getElementById("new-tier-note");
  const country = document.getElementById("new-tier-country").value;
  note.hidden = true;
  if (!country || !pendingTierContext) return;
  const group = getPath(currentBenefit, pendingTierContext.groupPath);
  const top = ladderFor(group, country).slice(-1)[0];
  if (!top || top.to !== null) return;
  const from = toAmount(document.getElementById("new-tier-spend-from").value);
  if (from === null || Number.isNaN(from) || from <= top.from) return;
  note.textContent = `${tierName(top.tier)} has no upper limit. It will now end at ${COUNTRY_CURRENCY[country]} ${formatPlain(round2(from - 0.01))}.`;
  note.hidden = false;
}

function submitNewTier() {
  const values = {};
  let hasError = false;
  NEW_TIER_REQUIRED_FIELDS.forEach((id) => {
    const el = document.getElementById(id);
    const isEmpty = !el.value;
    if (isEmpty) {
      markFieldErrorEl(el, NEW_TIER_FIELD_MESSAGES[id]);
      hasError = true;
    } else {
      clearFieldErrorEl(el);
    }
    values[id] = el.value;
  });
  if (hasError) return;

  const spendToRaw = document.getElementById("new-tier-spend-to").value.trim();
  const currency = values["new-tier-currency"];

  const group = getPath(currentBenefit, pendingTierContext.groupPath);
  const check = checkNewTier(group, values["new-tier-country"], values["new-tier-spend-from"], spendToRaw);
  if (check.errors.length) {
    check.errors.forEach(({ field, message }) => markFieldErrorEl(document.getElementById(field), message));
    return;
  }
  // Adding above an uncapped tier caps it just below the new tier's start
  // (the form showed this in a note before Add was clicked).
  if (check.capTier) check.capTier.spendTo = formatMoney(currency, check.capAt);

  group.qualification.tiers.push({
    tierId: generateRandomTierId(),
    description: values["new-tier-description"],
    country: values["new-tier-country"],
    spendFrom: formatMoney(currency, values["new-tier-spend-from"]),
    spendTo: spendToRaw ? formatMoney(currency, spendToRaw) : "-",
    startDate: fromIsoDate(values["new-tier-start-date"]),
    endDate: fromIsoDate(values["new-tier-end-date"])
  });

  const coverage = group.qualification.coverage[pendingTierContext.coverageIndex];
  coverage.tierLabel = values["new-tier-description"];
  coverage.isCustomTier = true;
  sortTiers(group);

  pendingTierContext = null;
  closeNewTierOverlay();
  scheduleRerender();
}

/* Submit validation -- Save Draft never runs this; only Submit does, since a
   draft is explicitly allowed to be incomplete. Each entry in the required
   lists below got a " *" appended to its label in benefit.html / the
   formField() calls above; keep the two in sync if the required set ever
   changes. */
const BASICS_REQUIRED_FIELDS = [
  ["internalName", "Benefit Internal Name"],
  ["shortDescription", "Benefit Short Description"],
  ["displayName", "Benefit Display Name"],
  ["region", "Region"],
  ["benefitType", "Benefit Type"],
  ["benefitCategory", "Benefit Category"],
  ["supplier", "Supplier"],
  ["broker", "Broker"],
  ["serviceProvider", "Service Provider"],
  ["startDate", "Start Date"],
  ["endDate", "End Date"],
  ["coverageUntilDate", "Coverage Until Date"],
  ["fundedBy", "Funded By"]
];

const COST_REQUIRED_FIELDS = [
  ["costType", "Cost Type"],
  ["amount", "Cost Amount"],
  ["currency", "Currency"],
  ["billedTo", "Billed To"],
  ["billingOptions", "Billing Options"]
];

function validateBenefitPage() {
  const errors = [];

  BASICS_REQUIRED_FIELDS.forEach(([path, label]) => {
    const val = getPath(currentBenefit, path);
    if (!val || !String(val).trim()) {
      errors.push({ bindPath: path, message: `Must enter ${articleFor(label)} ${label}` });
    }
  });

  if (currentBenefit.startDate && currentBenefit.endDate) {
    if (new Date(toIsoDate(currentBenefit.endDate)) < new Date(toIsoDate(currentBenefit.startDate))) {
      errors.push({ bindPath: "endDate", message: "End Date must be on or after Start Date" });
    }
  }
  if (currentBenefit.endDate && currentBenefit.coverageUntilDate) {
    if (new Date(toIsoDate(currentBenefit.coverageUntilDate)) < new Date(toIsoDate(currentBenefit.endDate))) {
      errors.push({ bindPath: "coverageUntilDate", message: "Coverage Until Date must be on or after End Date" });
    }
  }

  currentBenefit.cardBudgetGroups.forEach((group, gi) => {
    const groupPath = `cardBudgetGroups.${gi}`;

    if (!group.cardTypes || group.cardTypes.length === 0) {
      errors.push({ bindPath: `${groupPath}.cardTypes`, message: "Must select at least one Card Type" });
    }

    group.costs.forEach((cost, ci) => {
      const costPath = `${groupPath}.costs.${ci}`;
      COST_REQUIRED_FIELDS.forEach(([field, label]) => {
        if (!cost[field] || !String(cost[field]).trim()) {
          errors.push({ bindPath: `${costPath}.${field}`, message: `Must enter ${articleFor(label)} ${label}` });
        }
      });
    });

    if (!group.qualification.tiers || group.qualification.tiers.length === 0) {
      errors.push({ groupPath, message: "At least one Tier is required" });
    } else {
      errors.push(...tierLadderErrors(group, groupPath, currentBenefit.countries || []));
    }

    group.qualification.coverage.forEach((cov, ki) => {
      if (!cov.coverageType) {
        errors.push({ bindPath: `${groupPath}.qualification.coverage.${ki}.coverageType`, message: "Must select a Coverage Type" });
      }
    });
  });

  // Every document already named in the main Attachments list must also be
  // uploaded for each additional language actually in use (syncLanguageDocuments
  // keeps the slots present; this is what stops Submit while one's still
  // blank). A language with no language selected yet -- the always-present,
  // still-optional first slot -- has nothing to require.
  currentBenefit.additionalLanguages.forEach((lang, li) => {
    if (!lang.language) return;
    lang.documents.forEach((doc, di) => {
      if (!doc.filename) {
        errors.push({ tileKey: `additionalLanguages.${li}.documents.${di}`, message: `Must upload ${doc.category} in ${lang.language}` });
      }
    });
  });

  return errors;
}

function clearAllValidationErrors() {
  document.querySelectorAll("#view-benefit-page .form-field-box--error").forEach((el) => el.classList.remove("form-field-box--error"));
  document.querySelectorAll("#view-benefit-page .form-field-label--error").forEach((el) => el.classList.remove("form-field-label--error"));
  document.querySelectorAll("#view-benefit-page .field-error-text").forEach((el) => el.remove());
  document.querySelectorAll("[data-qualification-error]").forEach((el) => { el.innerHTML = ""; });
  document.querySelectorAll(".attachment-tile--error").forEach((el) => el.classList.remove("attachment-tile--error"));
  document.querySelectorAll(".tier-row--error").forEach((el) => el.classList.remove("tier-row--error"));
}

function updateErrorToast(count) {
  const toast = document.getElementById("benefit-error-toast");
  const msg = document.getElementById("benefit-error-toast-message");
  if (!toast || !msg) return;
  if (count > 0) {
    msg.textContent = `Please fix ${count} issue${count === 1 ? "" : "s"} before submitting.`;
    toast.classList.add("error-toast--visible");
  } else {
    toast.classList.remove("error-toast--visible");
  }
  // Both the toast and the sidebar are sticky at the top of the viewport.
  // Push the sidebar's sticky offset down by the toast's real rendered
  // height whenever it's showing, so the toast never sits on top of the
  // sidebar's Status badge once both are stuck.
  const toastHeight = toast.classList.contains("error-toast--visible") ? toast.offsetHeight : 0;
  document.documentElement.style.setProperty("--sidebar-sticky-top", `${24 + toastHeight}px`);
}

function applyValidationErrors(errors, scrollToFirst) {
  clearAllValidationErrors();
  let firstWrapper = null;
  errors.forEach((err) => {
    let wrapper = null;
    if (err.bindPath) {
      wrapper = markFieldError(err.bindPath, err.message);
    } else if (err.groupPath) {
      const slot = document.querySelector(`[data-qualification-error="${err.groupPath}"]`);
      if (slot) {
        slot.insertAdjacentHTML("beforeend", `<p class="field-error-text">${escapeHtml(err.message)}</p>`);
        wrapper = slot;
      }
      if (err.tierRow) {
        const row = document.querySelector(`[data-tier-row="${err.tierRow}"]`);
        if (row) row.classList.add("tier-row--error");
      }
    } else if (err.tileKey) {
      const tile = document.querySelector(`[data-tile-key="${err.tileKey}"]`);
      if (tile) {
        tile.classList.add("attachment-tile--error");
        tile.querySelector(".attachment-tile-body").insertAdjacentHTML("beforeend", `<p class="field-error-text">${escapeHtml(err.message)}</p>`);
        wrapper = tile;
      }
    }
    if (wrapper && !firstWrapper) firstWrapper = wrapper;
  });
  updateErrorToast(errors.length);
  if (scrollToFirst && firstWrapper) {
    firstWrapper.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function initBenefitPageControls() {
  document.getElementById("benefit-cancel-top").addEventListener("click", () => confirmLeave(navigateToMenu));
  document.getElementById("benefit-cancel-footer").addEventListener("click", () => confirmLeave(navigateToMenu));
  document.querySelector('.topnav-tab[data-nav="benefits"]').addEventListener("click", () => confirmLeave(navigateToMenu));
  document.getElementById("leave-keep").addEventListener("click", closeLeaveOverlay);
  document.getElementById("leave-shade").addEventListener("click", closeLeaveOverlay);
  document.getElementById("leave-go").addEventListener("click", () => {
    const go = pendingLeave;
    pendingLeave = null;
    if (go) go();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && pendingLeave) closeLeaveOverlay();
  });

  document.getElementById("benefit-create-extension-top").addEventListener("click", () => {
    if (currentBenefit) navigateToExtension(currentBenefit);
  });
  document.getElementById("benefit-create-extension-footer").addEventListener("click", () => {
    if (currentBenefit) navigateToExtension(currentBenefit);
  });

  // Only rendered/visible in view mode (Published, Pending Approval,
  // Rejected, Expired -- anything not already inherently editable by
  // status). Cancel needs no special handling here: it already just
  // navigates away without ever writing to sessionStorage, so any edits
  // made after clicking Edit are discarded for free the moment the page
  // unloads -- the benefit's stored status and data are untouched.
  document.querySelectorAll(".benefit-edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      manualEditOverride = true;
      captureEditBaseline = true;
      if (currentBenefit.status === "published" && !currentBenefit.revision) {
        const { revision, ...live } = currentBenefit;
        liveSnapshot = JSON.parse(JSON.stringify(live));
      }
      scheduleRerender();
    });
  });

  document.querySelectorAll(".benefit-save-draft-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      persistCurrentBenefit("saved-draft");
      const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      showStatusToast(`Draft saved at ${time}.`);
    });
  });
  document.querySelectorAll(".benefit-submit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const errors = validateBenefitPage();
      if (errors.length > 0) {
        submitValidationActive = true;
        applyValidationErrors(errors, true);
        return;
      }
      submitValidationActive = false;
      clearAllValidationErrors();
      updateErrorToast(0);
      const wasDetails = currentDetailsOnly;
      persistCurrentBenefit("pending-approval");
      const time = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      showStatusToast(wasDetails
        ? `Edits submitted for approval at ${time}. The published version stays live until they're approved.`
        : `Submitted for approval at ${time}.`);
    });
  });

  document.getElementById("add-redemption-link-btn").addEventListener("click", () => {
    currentBenefit.redemptionLinks.push({ description: "", url: "" });
    scheduleRerender();
  });

  // Add New Tier overlay -- lives outside #view-benefit-page (a sibling, like
  // the menu's overlay pattern), so these need their own direct listeners
  // rather than riding the delegated #view-benefit-page listeners below.
  document.getElementById("new-tier-close").addEventListener("click", cancelNewTierOverlay);
  document.getElementById("new-tier-cancel").addEventListener("click", cancelNewTierOverlay);
  document.getElementById("new-tier-shade").addEventListener("click", cancelNewTierOverlay);
  document.getElementById("new-tier-add").addEventListener("click", submitNewTier);

  // Clear a field's red state as soon as it's given a value, rather than
  // waiting for the next "Add Tier" click.
  const newTierClearHandler = (event) => {
    if (event.target.value) clearFieldErrorEl(event.target);
  };
  document.querySelector(".new-tier-form").addEventListener("input", newTierClearHandler);
  document.getElementById("new-tier-country").addEventListener("change", applyNewTierCountry);
  document.getElementById("new-tier-spend-from").addEventListener("input", updateNewTierNote);
  document.querySelector(".new-tier-form").addEventListener("change", newTierClearHandler);

  // Upload document overlay -- also a sibling of #view-benefit-page. The X
  // and shade are stable elements (direct listeners); the Cancel/Add
  // Document/Close/Choose New File buttons live inside #upload-doc-content,
  // which gets its innerHTML replaced on every crossfade, so those are
  // handled via one delegated listener on the overlay itself instead of
  // being re-bound after every state change.
  document.getElementById("upload-doc-close-x").addEventListener("click", closeUploadOverlay);
  document.getElementById("upload-doc-shade").addEventListener("click", closeUploadOverlay);
  document.getElementById("upload-doc-overlay").addEventListener("click", (event) => {
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    if (action === "upload-doc-cancel" || action === "upload-doc-close") {
      closeUploadOverlay();
    } else if (action === "upload-doc-add") {
      submitUploadDocument();
    } else if (action === "upload-doc-choose-new") {
      startNewUpload();
    }
    // "upload-doc-select-files" is intentionally inert -- no real file
    // picker for this prototype, per the spec for this overlay.
  });
  document.getElementById("upload-doc-overlay").addEventListener("input", (event) => {
    if (event.target.id === "upload-doc-name" && event.target.value) {
      clearFieldErrorEl(event.target);
    }
  });

  // Text/number/URL inputs and textareas: update state on every keystroke,
  // but do NOT re-render (would lose focus and cursor position mid-type).
  document.getElementById("view-benefit-page").addEventListener("input", (event) => {
    const target = event.target;
    if (!target.dataset.bind) return;
    if (target.tagName === "SELECT") return; // selects fire "change", handled below
    setPath(currentBenefit, target.dataset.bind, target.value);
    if (submitValidationActive) applyValidationErrors(validateBenefitPage(), false);
  });

  // Selects, dates, and checkboxes: safe to fully re-render on change (no
  // typing cursor to preserve), and some of these have dependent UI
  // (Redemption Based Cost show/hide) that needs a re-render to reflect.
  document.getElementById("view-benefit-page").addEventListener("change", (event) => {
    const target = event.target;
    if (!target.dataset.bind) return;

    if (target.dataset.format === "date") {
      // Native date inputs fire "change" on nearly every keystroke while
      // editing an already-valid date (typing over an existing year, for
      // instance), not just once at the end. Re-rendering on each of those
      // -- like selects and checkboxes get, below -- destroys and recreates
      // this input mid-type, dropping focus and the next keystroke. Treat
      // it like a text field instead: capture the value, don't rebuild the
      // DOM. Matches how text inputs are already handled (see the "input"
      // listener above) -- not a new exception, the same rule applied to a
      // second field type that turned out to need it too.
      setPath(currentBenefit, target.dataset.bind, fromIsoDate(target.value));
      if (submitValidationActive) applyValidationErrors(validateBenefitPage(), false);
      return;
    }

    if (target.type === "checkbox") {
      setPath(currentBenefit, target.dataset.bind, target.checked);
    } else {
      setPath(currentBenefit, target.dataset.bind, target.value);
    }
    scheduleRerender();
  });

  // Multi-select: open/close, option toggling, Select All, and
  // outside-click-to-close. Delegated since these are re-rendered often.
  document.getElementById("view-benefit-page").addEventListener("click", (event) => {
    const trigger = event.target.closest(".multiselect-trigger");
    if (trigger) {
      const panel = trigger.nextElementSibling;
      const bindPath = panel.dataset.bind;
      const wasOpen = panel.classList.contains("multiselect-panel--open");
      document.querySelectorAll(".multiselect-panel--open").forEach((p) => p.classList.remove("multiselect-panel--open"));
      if (!wasOpen) {
        panel.classList.add("multiselect-panel--open");
        openMultiselectBindPath = bindPath;
      } else {
        openMultiselectBindPath = null;
      }
      return;
    }

    const selectAllRow = event.target.closest(".multiselect-select-all");
    if (selectAllRow) {
      const panel = selectAllRow.closest(".multiselect-panel");
      const bindPath = panel.dataset.bind;
      const allOptions = Array.from(panel.querySelectorAll(".multiselect-option-row:not(.multiselect-select-all)")).map((r) => r.dataset.optionValue);
      const current = getPath(currentBenefit, bindPath);
      const allSelected = current.length === allOptions.length;
      setPath(currentBenefit, bindPath, allSelected ? [] : allOptions.slice());
      scheduleRerender();
      return;
    }

    const optionRow = event.target.closest(".multiselect-option-row");
    if (optionRow) {
      const panel = optionRow.closest(".multiselect-panel");
      const bindPath = panel.dataset.bind;
      const value = optionRow.dataset.optionValue;
      const current = getPath(currentBenefit, bindPath);
      const index = current.indexOf(value);
      if (index >= 0) current.splice(index, 1); else current.push(value);
      scheduleRerender();
      return;
    }

    if (!event.target.closest(".multiselect-field")) {
      openMultiselectBindPath = null;
      document.querySelectorAll(".multiselect-panel--open").forEach((p) => p.classList.remove("multiselect-panel--open"));
    }

    // Add/remove actions (costs, tiers, card-budget groups, coverage toggle).
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === "add-cost") {
      getPath(currentBenefit, actionEl.dataset.groupPath).costs.push({
        costType: COST_TYPE_OPTIONS[0], amount: "", currency: "", billedTo: FUNDING_ENTITY_OPTIONS[0], billingOptions: BILLING_OPTIONS_OPTIONS[0]
      });
      scheduleRerender();
    } else if (action === "remove-cost") {
      const group = getPath(currentBenefit, actionEl.dataset.groupPath);
      group.costs.splice(Number(actionEl.dataset.index), 1);
      scheduleRerender();
    } else if (action === "add-tier") {
      // The Coverage block is added immediately (existing behavior, kept as
      // agreed); the actual Tier row is only added once the Add New Tier
      // overlay is submitted -- see submitNewTier().
      const group = getPath(currentBenefit, actionEl.dataset.groupPath);
      group.qualification.coverage.push({
        tierLabel: "New Tier", coverageType: "Spend-based", redemptionBasedCost: false,
        isPooled: false, statusCode: STATUS_CODE_OPTIONS[0], userType: USER_TYPE_OPTIONS[0], restrictionsPerVisit: "", userQuantity: "", entityToBill: FUNDING_ENTITY_OPTIONS[0],
        isCustomTier: false
      });
      const newCoverageIndex = group.qualification.coverage.length - 1;
      scheduleRerender();
      openNewTierOverlay(actionEl.dataset.groupPath, newCoverageIndex);
    } else if (action === "remove-tier") {
      const group = getPath(currentBenefit, actionEl.dataset.groupPath);
      const index = Number(actionEl.dataset.index);
      group.qualification.tiers.splice(index, 1);
      group.qualification.coverage.splice(index, 1);
      scheduleRerender();
    } else if (action === "add-card-group") {
      currentBenefit.cardBudgetGroups.push({
        cardTypes: [], totalBudgetValue: "", currency: "",
        costs: [], qualification: { counts: { global: 0, hurdle: 0, mcg: 0 }, tiers: [], coverage: [] }
      });
      scheduleRerender();
    } else if (action === "remove-coverage-cost") {
      setPath(currentBenefit, actionEl.dataset.bind, false);
      scheduleRerender();
    } else if (action === "add-language") {
      currentBenefit.additionalLanguages.push({
        language: "", benefitName: "", shortDescription: "", longDescription: "", benefitCategory: "", documents: []
      });
      activeLanguageIndex = currentBenefit.additionalLanguages.length - 1;
      scheduleRerender();
    } else if (action === "remove-language") {
      removeLanguage(Number(actionEl.dataset.index));
    } else if (action === "parent-use" || action === "parent-keep") {
      resolveParentChange(actionEl.dataset.path, action === "parent-use");
    } else if (action === "clear-document") {
      // Blanks the filename rather than removing the entry -- the category
      // slot stays in place so it can be re-uploaded later, and so it keeps
      // showing (as an empty "+ Upload Document" prompt) in edit mode.
      const arr = getPath(currentBenefit, actionEl.dataset.bind);
      arr[Number(actionEl.dataset.index)].filename = "";
      scheduleRerender();
    } else if (action === "upload-document") {
      openUploadOverlay(actionEl.dataset.bind, Number(actionEl.dataset.index), "");
    } else if (action === "replace-document") {
      const arr = getPath(currentBenefit, actionEl.dataset.bind);
      openUploadOverlay(actionEl.dataset.bind, Number(actionEl.dataset.index), arr[Number(actionEl.dataset.index)].filename);
    }
  });

  let suppressScrollSpy = false;

  // Delegated (not bound per-item) because Group N sub-items under Card
  // Types & Values are regenerated on every render as groups are added or
  // removed -- direct listeners on those specific elements would go stale
  // the moment the DOM they were attached to gets replaced.
  document.querySelector(".sidebar-nav").addEventListener("click", (event) => {
    const link = event.target.closest(".sidebar-nav-item");
    if (!link) return;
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

  function updateActiveSection() {
    if (suppressScrollSpy) return;
    // Queried fresh each call, for the same reason the click handler above
    // is delegated -- Group N items and their section anchors come and go.
    const sections = Array.from(document.querySelectorAll(".benefit-section"));
    const navItems = Array.from(document.querySelectorAll(".sidebar-nav-item"));
    if (sections.length === 0) return;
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
  if (document.getElementById("view-benefit-page")) {
    const stored = sessionStorage.getItem("activeBenefit");
    const benefit = stored ? JSON.parse(stored) : PLACEHOLDER_BENEFIT;
    renderBenefitPage(benefit);
    initBenefitPageControls();
  }
});
