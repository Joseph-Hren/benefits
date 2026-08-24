// Real classes from common.css / benefit.css -- no reimplementation.
export default {
  title: 'Components/Buttons',
};

export const Primary = {
  render: () => `<button class="btn btn--primary" type="button">Submit</button>`,
};

export const Secondary = {
  render: () => `<button class="btn btn--secondary" type="button">Save Draft</button>`,
};

export const Small = {
  render: () => `<button class="btn btn--secondary btn--small" type="button">Cancel</button>`,
};

export const AddButton = {
  name: '+ Add (New Cost / New Tier)',
  render: () => `<button class="btn btn--add" type="button">+ New Tier</button>`,
};

/* The overlay's action row (Approve / Reject / Add Comment / View benefit
   page) exactly as it appears in index.html -- the overlay shell itself
   is out of scope, but these buttons are the same .btn markup used
   everywhere else, just grouped as they are in that one context. */
export const OverlayActionRow = {
  render: () => `
    <div class="overlay-actions">
      <button class="btn btn--secondary" type="button">Approve</button>
      <button class="btn btn--secondary" type="button">Reject</button>
      <button class="btn btn--secondary" type="button">Add Comment</button>
      <button class="btn btn--primary" type="button">View benefit page</button>
    </div>`,
};
