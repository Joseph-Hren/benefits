/* shared.js — sessionStorage store, hierarchy helpers, and view-state
   routing used by both the menu (menu.js) and the benefit page (benefit.js).
   No data. No page-specific DOM structure assumptions beyond the top nav
   clock, which exists on every page. */

function parseUsDate(mmddyyyy) {
  const [mm, dd, yyyy] = mmddyyyy.split("/").map(Number);
  return new Date(yyyy, mm - 1, dd);
}

function formatDate2024(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${mm}/${dd}/2024`;
}

/* The narrative "today" behind every status/date rule since Session 5
   (Pending Approval rows start after this date, Expired rows end on or
   before it, and every invented history date reads relative to it) --
   distinct from the topnav clock above, which always shows 2024 per its
   own spec. Anything that stamps a live action with "now" (Approve/
   Reject/Add Comment, Create Extension, New Benefit) needs this, not
   formatDate2024(new Date()), or it sorts out of order against the rest
   of a benefit's 2026-dated history. */
function getBusinessToday() {
  return "07/04/2026";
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

/* The family tree stores names only, so each name is matched back to its
   benefit: one made this session (New Benefit / Create Extension) or one from
   data.js, with any saved edits applied. */
function findBenefitByName(name) {
  const created = getCreatedBenefits().find((b) => b.benefitName === name);
  if (created) return created;
  for (const set of BENEFIT_ROW_SETS) {
    const row = set.find((b) => b.benefitName === name);
    if (row) return applyBenefitOverride({ ...PLACEHOLDER_BENEFIT, ...row });
  }
  return null;
}

/* Every family member except the one being viewed links to its benefit page.
   A name with no matching benefit stays plain text. */
function relatedBenefitLabel(name, currentName) {
  if (name === currentName || !findBenefitByName(name)) return name;
  return `<button class="related-benefits-link" type="button" data-benefit-name="${name.replace(/"/g, "&quot;")}">${name}</button>`;
}

/* One handler for both the sidebar and the menu overlay. On the benefit page,
   confirmLeave (benefit.js) checks for unsaved edits first. */
document.addEventListener("click", (event) => {
  const link = event.target.closest(".related-benefits-link");
  if (!link) return;
  const benefit = findBenefitByName(link.dataset.benefitName);
  if (!benefit) return;
  const go = () => navigateToBenefitPage(benefit);
  if (typeof confirmLeave === "function") confirmLeave(go);
  else go();
});

function countRelatedBenefits(nodes) {
  return nodes.reduce((total, node) => total + 1 + countRelatedBenefits(node.children || []), 0);
}

function renderRelatedBenefitNodes(nodes, currentName) {
  const items = nodes
    .map((node) => {
      const nested = node.children && node.children.length ? renderRelatedBenefitNodes(node.children, currentName) : "";
      const currentClass = node.name === currentName ? " related-benefits-current" : "";
      return `<li class="${currentClass}">${relatedBenefitLabel(node.name, currentName)}${nested}</li>`;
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
    <li class="related-benefits-root${rootCurrentClass}">${relatedBenefitLabel(rootLabel, currentName)}
      ${renderRelatedBenefitNodes(benefit.relatedBenefits, currentName)}
    </li>
  `;
}

/* Shared store: extension benefits created this session (via "Create
   Extension"), keyed by their own benefitId, each carrying parentBenefitId.
   The static data in data.js is never mutated -- a full page reload
   re-executes data.js fresh every time, so any in-memory mutation would be
   lost anyway. This sessionStorage registry is the durable record of what's
   been created, and resolveRelatedBenefits() merges it into a benefit's
   family tree at render time. */

const CREATED_BENEFITS_KEY = "vdbp_created_benefits";

function getCreatedBenefits() {
  const raw = sessionStorage.getItem(CREATED_BENEFITS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveCreatedBenefit(benefit) {
  const created = getCreatedBenefits();
  const existingIndex = created.findIndex((b) => b.benefitId === benefit.benefitId);
  if (existingIndex >= 0) {
    created[existingIndex] = benefit;
  } else {
    created.push(benefit);
  }
  sessionStorage.setItem(CREATED_BENEFITS_KEY, JSON.stringify(created));
}

function getChildrenOf(parentBenefitId) {
  return getCreatedBenefits().filter((b) => b.parentBenefitId === parentBenefitId);
}

/* Separate store for edits to a benefit that already exists in data.js
   (Approve / Reject / Add Comment from the menu overlay) -- kept apart
   from CREATED_BENEFITS_KEY, which means "a genuinely new record that
   doesn't exist in data.js at all". Same shape, same dedupe-by-benefitId
   pattern. applyBenefitOverride() is the one call site both menu.js (now)
   and the Session 7 benefit-page loader (later) need: hand it whatever a
   row/page would otherwise show, get back the edited version if one has
   been saved this session. */
const BENEFIT_OVERRIDES_KEY = "vdbp_benefit_overrides";

function getBenefitOverrides() {
  const raw = sessionStorage.getItem(BENEFIT_OVERRIDES_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveBenefitOverride(benefit) {
  const overrides = getBenefitOverrides();
  const existingIndex = overrides.findIndex((b) => b.benefitId === benefit.benefitId);
  if (existingIndex >= 0) {
    overrides[existingIndex] = benefit;
  } else {
    overrides.push(benefit);
  }
  sessionStorage.setItem(BENEFIT_OVERRIDES_KEY, JSON.stringify(overrides));
}

function getBenefitOverride(benefitId) {
  return getBenefitOverrides().find((b) => b.benefitId === benefitId) || null;
}

function applyBenefitOverride(benefit) {
  return getBenefitOverride(benefit.benefitId) || benefit;
}

/* Session 7: every menu benefit already has real overlay data (Sessions
   5-6) -- this fills in the handful of full-page-only sections from that,
   rather than hand-authoring another dataset per benefit. Skipped for the
   flagship (already real) and for a blank New Benefit (empty
   productGroups -- nothing to derive from, and BLANK_BENEFIT's own empty
   shape is already correct). */
/* Money in one format everywhere: "BRL 2,500.00". Accepts a number or a
   typed string ("2500", "2,500.5"); anything unreadable is left as typed. */
function formatMoney(currency, amount) {
  const n = typeof amount === "number" ? amount : parseFloat(String(amount).replace(/,/g, ""));
  if (Number.isNaN(n)) return `${currency} ${amount}`;
  return `${currency} ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function deriveCardBudgetGroups(benefit) {
  const sample = benefit.productGroups[0];
  const [, amount, currency] = sample.cost.match(/^([\d,]+\.\d{2}) ([A-Z]{3})$/);
  const country = CURRENCY_COUNTRY[currency] || "Brazil";
  const tierIds = sample.spendTierIds.split(",").map((s) => s.trim());
  const tierNames = sample.coverage.split(",").map((s) => s.trim());
  const tiers = tierIds.map((tierId, i) => ({
    tierId, description: tierNames[i] || tierNames[0], country,
    // Each tier starts 0.01 above the previous tier's Spend To, so the
    // ranges run in order with no overlaps and no gaps.
    spendFrom: formatMoney(currency, i === 0 ? 0 : i * 1000 + 0.01),
    spendTo: i === tierIds.length - 1 ? "-" : formatMoney(currency, (i + 1) * 1000),
    startDate: benefit.effectiveStart, endDate: benefit.effectiveEnd
  }));
  const coverage = tiers.map((t) => ({
    tierLabel: t.description, coverageType: "Spend-based", currency, redemptionBasedCost: false,
    isPooled: false, statusCode: STATUS_CODE_OPTIONS[0], userType: USER_TYPE_OPTIONS[0],
    restrictionsPerVisit: "", userQuantity: "", entityToBill: FUNDING_ENTITY_OPTIONS[0]
  }));
  return [{
    cardTypes: benefit.cardTypes, totalBudgetValue: amount, currency,
    costs: [{ costType: "Cost to Visa", amount, currency, billedTo: "Issuer", billingOptions: "Annual" }],
    qualification: { counts: { global: 0, hurdle: tiers.length, mcg: 0 }, tiers, coverage }
  }];
}

function deriveFullBenefitPage(benefit) {
  if (benefit.pageSaved || benefit.benefitId === PLACEHOLDER_BENEFIT.benefitId || !benefit.productGroups || !benefit.productGroups.length) {
    return benefit;
  }
  const idNum = Number(benefit.benefitId);
  const currency = benefit.productGroups[0].cost.match(/([A-Z]{3})$/)[1];
  const slug = benefit.benefitType.replace(/[^A-Za-z0-9]+/g, "_");
  return {
    ...benefit,
    /* Not benefit.internalName || benefit.benefitName -- internalName is
       always truthy here already, inherited from PLACEHOLDER_BENEFIT via
       the menu row's spread, so that fallback would never actually fire. */
    internalName: benefit.benefitName,
    displayName: benefit.benefitName,
    shortDescription: `${benefit.benefitType} for eligible Bradesco cardholders.`,
    longDescription: `Provides ${benefit.benefitType.toLowerCase()} to eligible Bradesco cardholders, subject to the card type and tier qualifications configured for this benefit.`,
    region: "LatAm",
    countries: [CURRENCY_COUNTRY[currency] || "Brazil"],
    issuerBank: "Bradesco Bank",
    benefitCategory: BENEFIT_TYPE_CATEGORY[benefit.benefitType] || "Rewards & Loyalty",
    supplier: SUPPLIER_POOL[idNum % SUPPLIER_POOL.length],
    broker: BROKER_POOL[idNum % BROKER_POOL.length],
    serviceProvider: SERVICE_PROVIDER_POOL[idNum % SERVICE_PROVIDER_POOL.length],
    servicedByVCES: true,
    issuerSourced: false,
    insuranceBenefit: /insurance|warranty/i.test(benefit.benefitType),
    startDate: benefit.effectiveStart,
    endDate: benefit.effectiveEnd,
    coverageUntilDate: benefit.effectiveEnd,
    coreOptional: benefit.isCore ? "Core" : "Optional",
    fundedBy: FUNDING_ENTITY_OPTIONS[idNum % FUNDING_ENTITY_OPTIONS.length],
    redemptionLinks: [{ description: `${benefit.benefitName} Program Details`, url: "https://www.visa.com/benefits" }],
    cardBudgetGroups: deriveCardBudgetGroups(benefit),
    asOfDate: benefit.effectiveStart,
    nonEffectiveDatedChanges: {
      issuerBenefitReference: `BRADESCO-${benefit.benefitId}`,
      billingOptions: "Monthly",
      supplierBenefitName: `${benefit.benefitType} Program`,
      supplierBenefitId: `SP-${benefit.benefitId.slice(-4)}`,
      cardholderNotes: "Present your eligible Visa card to redeem this benefit.",
      csrNotes: "Refer to the Card Types & Budget section for tier-specific coverage details."
    },
    videoUrl: "",
    attachments: [
      { category: "Terms and Conditions", filename: `Bradesco_${slug}_Terms.pdf` },
      { category: "Insurance Certificate", filename: "" },
      { category: "FAQs", filename: "" },
      { category: "Product Brochure / Flyer", filename: "" },
      { category: "Other", filename: "" }
    ],
    additionalLanguages: [{ language: "", benefitName: "", shortDescription: "", longDescription: "", benefitCategory: "", documents: [] }]
  };
}

/* Resolves the full family tree for whichever benefit is being displayed
   (the Base benefit itself, or one of its extensions), merging in any
   children recorded in the store, and returns the count + rendered HTML
   ready to drop into a sidebar or overlay. Works whether "benefit" is the
   Base benefit or a child of it -- the tree is always rooted at Base, with
   the currently-viewed benefit highlighted wherever it falls in that tree. */
function resolveRelatedBenefits(benefit) {
  const isBase = benefit.hierarchyLevel === "Base";
  const rootId = isBase ? benefit.benefitId : benefit.baseBenefitId;
  /* Always the Base's name, not the immediate parent's -- for a grandchild,
     parentBenefitName is its Ext Lvl 1 parent, which would otherwise show
     the wrong root in a tree that's supposed to always be rooted at Base. */
  const rootLabel = isBase ? benefit.benefitName : benefit.baseBenefitName;
  const rootStaticRelated = isBase ? benefit.relatedBenefits : (benefit.baseRelatedBenefits || []);

  const storedChildren = getChildrenOf(rootId).map((child) => ({ name: child.benefitName, children: [] }));
  const mergedTree = { relatedBenefits: [...rootStaticRelated, ...storedChildren] };

  return {
    count: countRelatedBenefits(mergedTree.relatedBenefits),
    html: renderRelatedBenefits(mergedTree, rootLabel, benefit.benefitName)
  };
}

function navigateToBenefitPage(benefit) {
  sessionStorage.setItem("activeBenefit", JSON.stringify(deriveFullBenefitPage(benefit)));
  window.location.href = "benefit.html";
}

function navigateToMenu() {
  window.location.href = "index.html";
}

/* Base -> Ext Lvl 1 -> Ext Lvl 2 is the only path (no further level after
   Ext Lvl 2 -- Create Extension is hidden there, see renderBenefitPage).
   Keyed by the PARENT's current hierarchyLevel. */
const NEXT_HIERARCHY_LEVEL = {
  "Base": "Ext Lvl 1",
  "Ext Lvl 1": "Ext Lvl 2"
};

/* Strips whichever hierarchy suffix a name currently ends with (if any)
   before appending the new one -- handles Base -> Ext Lvl 1 -> Ext Lvl 2
   uniformly instead of only recognizing ": Base", which is what produced
   "... Ext. Lvl 1: Ext. Lvl 1" when extending an already-extended name. */
function withHierarchySuffix(name, newSuffix) {
  const stripped = name.replace(/: Base$|: Ext\. Lvl 1$|: Ext\. Lvl 2$/, "");
  return `${stripped}${newSuffix}`;
}

function buildExtensionBenefit(parentBenefit) {
  const child = JSON.parse(JSON.stringify(parentBenefit));

  const nextLevel = NEXT_HIERARCHY_LEVEL[parentBenefit.hierarchyLevel];
  const suffix = nextLevel === "Ext Lvl 1" ? ": Ext. Lvl 1" : ": Ext. Lvl 2";

  child.benefitName = withHierarchySuffix(parentBenefit.benefitName, suffix);
  child.internalName = withHierarchySuffix(parentBenefit.internalName, suffix);
  child.displayName = withHierarchySuffix(parentBenefit.displayName, suffix);

  child.parentBenefitName = parentBenefit.benefitName;
  child.parentBenefitId = parentBenefit.benefitId;
  child.baseBenefitId = parentBenefit.hierarchyLevel === "Base" ? parentBenefit.benefitId : parentBenefit.baseBenefitId;
  child.baseBenefitName = parentBenefit.hierarchyLevel === "Base" ? parentBenefit.benefitName : parentBenefit.baseBenefitName;
  child.baseRelatedBenefits = parentBenefit.hierarchyLevel === "Base" ? parentBenefit.relatedBenefits : parentBenefit.baseRelatedBenefits;

  child.status = "unsaved-draft";
  child.benefitId = generateRandomBenefitId();
  child.hierarchyLevel = nextLevel;
  child.relatedBenefits = [];

  child.versions = [{ version: 1, start: child.startDate, end: child.endDate, current: true }];
  child.asOfDate = getBusinessToday();
  child.includedInPackages = [];

  const parentLevelLabel = parentBenefit.hierarchyLevel === "Base" ? "Base" : "Ext. Lvl 1";
  child.history = [
    { date: getBusinessToday(), text: `Created from ${parentBenefit.benefitName} (${parentLevelLabel}) by Carolina Silva` }
  ];

  saveCreatedBenefit(child);

  return child;
}

function navigateToExtension(parentBenefit) {
  const child = buildExtensionBenefit(parentBenefit);
  sessionStorage.setItem("activeBenefit", JSON.stringify(child));
  window.location.href = "benefit.html";
}

function generateRandomBenefitId() {
  return String(Math.floor(6090101 + Math.random() * (8909900 - 6090101 + 1)));
}

/* "New Benefit" -- a fresh, standalone Base benefit with every field
   blank, per BLANK_BENEFIT (data.js). A random ID (rather than
   buildExtensionBenefit's fixed "7042296") avoids colliding with a child
   extension created in the same session. */
function buildBlankBenefit() {
  const benefit = JSON.parse(JSON.stringify(BLANK_BENEFIT));

  benefit.benefitId = generateRandomBenefitId();
  benefit.asOfDate = getBusinessToday();
  benefit.versions = [{ version: 1, start: "", end: "", current: true }];
  benefit.history = [
    { date: getBusinessToday(), text: "Created by Carolina Silva" }
  ];

  saveCreatedBenefit(benefit);

  return benefit;
}

/* Generic overlay/modal show-hide, shared by the benefit-menu detail overlay
   (menu.js) and any other overlay in the app (e.g. the benefit page's Add
   New Tier overlay). Fade timing matches the menu overlay spec: 0.5s fade
   in, 0.25s fade out. */
function showOverlayEl(shadeEl, overlayEl) {
  shadeEl.classList.add("overlay-shade--visible");
  overlayEl.classList.add("overlay--visible");
  requestAnimationFrame(() => {
    overlayEl.classList.add("overlay--fade-in");
  });
}

function hideOverlayEl(shadeEl, overlayEl) {
  overlayEl.classList.remove("overlay--fade-in");
  overlayEl.classList.add("overlay--fade-out");
  setTimeout(() => {
    shadeEl.classList.remove("overlay-shade--visible");
    overlayEl.classList.remove("overlay--visible", "overlay--fade-out");
  }, 250);
}

document.addEventListener("DOMContentLoaded", () => {
  updateTopnavDateTime();
  setInterval(updateTopnavDateTime, 30000);
});

/* Status toast, shared by the benefit page and the menu overlay. Slides
   down from the top, holds 4s, slides back up; the timer pauses while the
   pointer is over it or focus is inside it, so there's time to reach Undo.
   variant: "success" (green) or "warning" (amber). Markup is created on
   first use so neither page needs to carry it. */
let statusToastTimer = null;
let statusToastUndo = null;

function getStatusToast() {
  let toast = document.getElementById("status-toast");
  if (toast) return toast;
  toast = document.createElement("div");
  toast.className = "status-toast";
  toast.id = "status-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.innerHTML = `
    <img class="status-toast-icon" id="status-toast-icon" src="assets/icon-check.svg" alt="" />
    <span id="status-toast-message"></span>
    <button class="status-toast-undo" id="status-toast-undo" type="button" hidden>Undo</button>`;
  document.body.prepend(toast);
  const pause = () => clearTimeout(statusToastTimer);
  const resume = () => {
    if (toast.classList.contains("status-toast--visible") && !toast.matches(":hover, :focus-within")) startStatusToastTimer();
  };
  toast.addEventListener("mouseenter", pause);
  toast.addEventListener("mouseleave", resume);
  toast.addEventListener("focusin", pause);
  toast.addEventListener("focusout", () => setTimeout(resume, 0));
  toast.querySelector("#status-toast-undo").addEventListener("click", () => { if (statusToastUndo) statusToastUndo(); });
  return toast;
}

function showStatusToast(message, { variant = "success", onUndo = null } = {}) {
  const toast = getStatusToast();
  toast.classList.toggle("status-toast--warning", variant === "warning");
  toast.querySelector("#status-toast-icon").src = variant === "warning" ? "assets/icon-warning.svg" : "assets/icon-check.svg";
  toast.querySelector("#status-toast-message").textContent = message;
  statusToastUndo = onUndo;
  toast.querySelector("#status-toast-undo").hidden = !onUndo;
  toast.classList.add("status-toast--visible");
  startStatusToastTimer();
}

function startStatusToastTimer() {
  clearTimeout(statusToastTimer);
  statusToastTimer = setTimeout(hideStatusToast, 4000);
}

function hideStatusToast() {
  clearTimeout(statusToastTimer);
  const toast = document.getElementById("status-toast");
  if (toast) toast.classList.remove("status-toast--visible");
}

/* Restartable one-shot flash (see .flash--* in common.css). */
function flashElement(el, variant) {
  if (!el) return;
  el.classList.remove("flash--success", "flash--warning");
  void el.offsetWidth; // restart the animation if it's already applied
  el.classList.add(`flash--${variant}`);
  el.addEventListener("animationend", () => el.classList.remove(`flash--${variant}`), { once: true });
}

/* Text under the status badge for a Published benefit carrying edits made
   with "Edit details" (see benefit.js persistCurrentBenefit). */
/* Text under the status badge for an extension whose parent changed after it
   was copied, until every changed field has been reviewed. */
function parentChangeNoteText(benefit) {
  return benefit.parentChange && benefit.parentChange.fields.length ? "Parent changed" : "";
}

function revisionNoteText(benefit) {
  if (!benefit.revision) return "";
  return benefit.revision.state === "pending" ? "Edits pending approval" : "Unsubmitted edits";
}
