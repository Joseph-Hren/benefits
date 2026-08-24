// The overlay's tab bar (Basic Info / Product Details) in isolation --
// the overlay's data panels/backdrop/actions are out of scope, but the
// tab-switching itself uses the real switchOverlayTab() from menu.js,
// called with animate=false since that's the only path that needs the
// overlay's own #overlay id (for a height-animation this isolated story
// doesn't need).
export default {
  title: 'Components/Tabs',
};

export const OverlayTabs = {
  name: 'Basic Info / Product Details',
  render: () => {
    const root = document.createElement('div');
    root.innerHTML = `
      <div class="overlay-tabs">
        <button class="overlay-tab overlay-tab--active" type="button" data-tab="basic-info">Basic Info</button>
        <button class="overlay-tab" type="button" data-tab="product-details">Product Details</button>
      </div>
      <div class="overlay-body">
        <div class="overlay-panel overlay-panel--active" data-panel="basic-info">
          <p class="field-line"><span class="field-label">Benefit ID:</span> <span class="field-value">1234567</span></p>
          <p class="field-line"><span class="field-label">Start Date:</span> <span class="field-value">01/15/2026</span></p>
        </div>
        <div class="overlay-panel" data-panel="product-details">
          <p class="product-groups-title">Product Groups:</p>
          <table class="product-groups-table">
            <thead><tr><th>Card Type</th><th>Spend Tier IDs</th><th>Coverage</th><th>Cost</th></tr></thead>
            <tbody><tr><td>Visa Signature</td><td>ID:934</td><td>Count: 1, 3, 5</td><td>AUD 500.00</td></tr></tbody>
          </table>
        </div>
      </div>`;

    root.querySelectorAll('.overlay-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchOverlayTab(tab.dataset.tab, false));
    });
    return root;
  },
};
