// Native single-selects go through the same renderFieldValue() as every
// other form field, just with controlType "select" and a real data.js
// option list. The Card Types / Country multi-select is a separate real
// function, renderMultiSelect() -- its open/close/Select-All/checkbox
// behavior is wired via delegated listeners already attached globally by
// benefit.js (event.target.closest(...) on document), so it's interactive
// here with zero extra story-side JS. Click the closed box to open it.
currentIsEditMode = true;

// .benefit-page--edit is the real app's edit-mode page class -- the chevron
// (and its icon padding) are display:none without it, since the real page
// only shows them once its own page-level wrapper carries that class.
function field(label, controlHtml, chevron = true) {
  return `<div class="benefit-page--edit"><div class="form-field${chevron ? ' form-field--chevron' : ''}"><label class="form-field-label">${label}</label><div class="form-field-box">${controlHtml}</div></div></div>`;
}

function multiField(label, bindPath, allOptions, selected) {
  const root = document.createElement('div');
  root.className = 'benefit-page--edit';
  const inner = document.createElement('div');
  inner.className = 'form-field form-field--chevron multiselect-field';
  inner.innerHTML = `<label class="form-field-label">${label}</label>${renderMultiSelect(bindPath, allOptions, selected)}`;
  root.appendChild(inner);
  document.body.appendChild(root);
  // indeterminate is a DOM property, not an HTML attribute -- same
  // post-render fix-up benefit.js itself runs after inserting this markup.
  root.querySelectorAll('[data-indeterminate="true"]').forEach((cb) => { cb.indeterminate = true; });
  return root;
}

export default {
  title: 'Components/Dropdowns',
};

export const NativeSelect = {
  name: 'Native select (Benefit Category)',
  render: () => field('Benefit Category', renderFieldValue('Travel & Transportation', 'benefitCategory', 'select', BENEFIT_CATEGORY_OPTIONS)),
};

export const NativeSelectEmpty = {
  name: 'Native select — unselected placeholder',
  render: () => field('Funded By', renderFieldValue('', 'fundedBy', 'select', FUNDING_ENTITY_OPTIONS)),
};

export const CoreOptional = {
  render: () => field('Core / Optional', renderFieldValue('Core', 'coreOptional', 'select', CORE_OPTIONAL_OPTIONS)),
};

export const MultiSelectCardTypes = {
  name: 'Multi-select — Card Types (partial)',
  render: () => multiField('Card Types', 'cardTypes', CARD_TYPE_OPTIONS, ['Visa Classic', 'Visa Infinite']),
};

export const MultiSelectCountries = {
  name: 'Multi-select — Countries (all selected)',
  render: () => multiField('Country / Countries', 'countries', COUNTRY_OPTIONS, [...COUNTRY_OPTIONS]),
};
