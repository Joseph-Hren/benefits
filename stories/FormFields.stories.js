// renderFieldValue(value, bindPath, controlType, options) is the one real
// shared function (benefit.js) behind every text input, date input,
// textarea, and native <select> on the Benefit page. It only renders an
// editable control when currentIsEditMode is true -- otherwise it just
// returns escaped plain text -- so these stories force it on, the same
// way renderBenefitPage() does for a Draft benefit.
currentIsEditMode = true;

function field(label, controlHtml) {
  return `<div class="form-field"><label class="form-field-label">${label}</label><div class="form-field-box">${controlHtml}</div></div>`;
}

export default {
  title: 'Components/Form Fields',
};

export const TextInput = {
  render: () => field('Benefit Internal Name', renderFieldValue('Lounge Access - Base', 'internalName', 'text')),
};

export const DateInput = {
  render: () => field('Start Date', renderFieldValue('01/15/2026', 'startDate', 'date')),
};

export const Textarea = {
  render: () => field('Benefit Long Description', renderFieldValue('Complimentary access to Priority Pass lounges worldwide for the primary cardholder.', 'longDescription', 'textarea')),
};
