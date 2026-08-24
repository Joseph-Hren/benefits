// renderWizard(state, containerId) is the real function from shared.js.
// It looks the container up by id via document.getElementById, so the
// container has to actually be in the document before we call it --
// we attach to <body> momentarily, then Storybook moves the returned
// node into its own mount point (a node can only have one parent, so
// this is a relocation, not a duplication).
function wizardStory(state) {
  return () => {
    const root = document.createElement('div');
    const id = 'story-wizard-' + Math.random().toString(36).slice(2);
    const container = document.createElement('div');
    container.id = id;
    container.className = 'status-wizard';
    root.appendChild(container);
    document.body.appendChild(root);
    renderWizard(state, id);
    return root;
  };
}

export default {
  title: 'Components/Status Wizard',
};

export const Draft = { render: wizardStory('draft') };
export const PendingApproval = { render: wizardStory('pending-approval') };
export const Published = { render: wizardStory('published') };
