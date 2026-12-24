// Article menu: switch between subjects and tags, and remember the choice.
(() => {
  const root = document.documentElement;
  const load = () => { try { return localStorage.getItem('menu-view'); } catch { return null; } };
  const show = (view) => {
    root.dataset.menu = view;
    for (const button of document.querySelectorAll('.nav-views button')) button.setAttribute('aria-pressed', button.dataset.view === view);
  };
  show(load() === 'tags' ? 'tags' : 'subjects'); // before first paint
  addEventListener('DOMContentLoaded', () => {
    show(root.dataset.menu);
    for (const button of document.querySelectorAll('.nav-views button')) {
      button.addEventListener('click', () => {
        show(button.dataset.view);
        try { localStorage.setItem('menu-view', button.dataset.view); } catch { /* storage blocked */ }
      });
    }
  });
})();
