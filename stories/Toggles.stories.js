// Real .toggle-switch markup (a styled native checkbox) from benefit.js's
// Redemption Based Cost row -- native :checked state, no JS needed.
export default {
  title: 'Components/Toggles',
};

export const Off = {
  render: () => `
    <div class="coverage-toggle-row">
      <input class="toggle-switch" type="checkbox" aria-label="Redemption Based Cost" />
      <p class="redemption-cost-label">Redemption Based Cost: OFF</p>
    </div>`,
};

export const On = {
  render: () => `
    <div class="coverage-toggle-row">
      <input class="toggle-switch" type="checkbox" checked aria-label="Redemption Based Cost" />
      <p class="redemption-cost-label">Redemption Based Cost: ON</p>
    </div>`,
};
