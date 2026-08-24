// STATUS_CONFIG is the real, single source of truth from data.js (loaded
// globally via .storybook/preview-body.html) -- five real states, real
// icons, real badge classes. No invented content.
function badgeHtml(statusKey) {
  const s = STATUS_CONFIG[statusKey];
  return `<span class="badge ${s.badgeClass}"><img class="badge-icon" src="/${s.icon}" alt="" /><span class="badge-label">${s.label}</span></span>`;
}

export default {
  title: 'Components/Status Badges',
};

export const UnsavedDraft = { render: () => badgeHtml('unsaved-draft') };
export const SavedDraft = { render: () => badgeHtml('saved-draft') };
export const PendingApproval = { render: () => badgeHtml('pending-approval') };
export const Published = { render: () => badgeHtml('published') };
export const Rejected = { render: () => badgeHtml('rejected') };
export const Expired = { render: () => badgeHtml('expired') };

export const AllStates = {
  name: 'All states',
  render: () => `
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      ${Object.keys(STATUS_CONFIG).map(badgeHtml).join('')}
    </div>`,
};
