// Real .styled-checkbox / .checkbox-field markup, straight from the
// Basics section (Serviced by VCES, Issuer Sourced, Insurance Benefit).
export default {
  title: 'Components/Checkboxes',
};

export const Unchecked = {
  render: () => `<label class="checkbox-field"><input class="styled-checkbox" type="checkbox" /> Serviced by VCES</label>`,
};

export const Checked = {
  render: () => `<label class="checkbox-field"><input class="styled-checkbox" type="checkbox" checked /> Issuer Sourced</label>`,
};

export const BasicsGroup = {
  name: 'Basics checkbox group',
  render: () => `
    <div class="basics-checkboxes">
      <label class="checkbox-field"><input class="styled-checkbox" type="checkbox" /> Serviced by VCES</label>
      <label class="checkbox-field"><input class="styled-checkbox" type="checkbox" checked /> Issuer Sourced</label>
      <label class="checkbox-field"><input class="styled-checkbox" type="checkbox" /> Insurance Benefit</label>
    </div>`,
};
