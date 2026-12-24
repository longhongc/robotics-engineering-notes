// Reading helpers: hide the article list or the contents, keep the current note
// in view in the list, and mark the current heading in the contents.
(() => {
  const root = document.documentElement;
  const panes = { nav: { label: 'articles', key: '[' }, toc: { label: 'contents', key: ']' } };
  const load = (k) => { try { return localStorage.getItem('pane-' + k) === 'hidden'; } catch { return false; } };
  const save = (k, hidden) => { try { localStorage.setItem('pane-' + k, hidden ? 'hidden' : 'shown'); } catch { /* storage blocked */ } };
  // Small windows: the article list starts folded and opens over the text.
  const small = matchMedia('(max-width: 1429.98px)');
  const applyWidth = () => {
    root.classList.toggle('narrow', small.matches);
    root.classList.toggle('hide-nav', small.matches || load('nav'));
  };
  applyWidth(); // before first paint
  root.classList.toggle('hide-toc', load('toc'));

  // Light or dark: the system setting until the reader picks one.
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const savedTheme = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  let picked = savedTheme(), syncTheme = () => {};
  const applyTheme = () => { root.dataset.theme = picked || (systemDark.matches ? 'dark' : 'light'); syncTheme(); };
  applyTheme(); // before first paint
  systemDark.addEventListener('change', applyTheme);
  addEventListener('storage', (e) => { if (e.key === 'theme') { picked = e.newValue; applyTheme(); } });
  function switchTheme() {
    picked = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', picked); } catch { /* storage blocked */ }
    applyTheme();
  }

  function addThemeSwitch() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pane-tab theme-switch';
    button.innerHTML = '<svg class="moon" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.500 8.500z"/></svg><svg class="sun" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.500"/><path d="M10 1.500v2M10 16.500v2M1.500 10h2M16.500 10h2M4 4l1.400 1.400M14.600 14.600 16 16M4 16l1.400-1.400M14.600 5.400 16 4"/></svg>';
    button.addEventListener('click', switchTheme);
    syncTheme = () => {
      const label = `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} mode`;
      button.setAttribute('aria-label', label);
      button.title = `${label} (d)`;
    };
    syncTheme();
    document.body.append(button);
  }

  const isHidden = (k) => root.classList.contains('hide-' + k);

  // Rewrapped text changes height, so hold the first visible block in place.
  function holdingPlace(change) {
    const line = scrollY > 0 && [...document.querySelectorAll('.section > *')].find((el) => el.getBoundingClientRect().bottom > 60);
    const before = line && line.getBoundingClientRect().top;
    change();
    if (line) scrollBy({ top: line.getBoundingClientRect().top - before, behavior: 'instant' });
  }

  const toggle = (k) => { if (panes[k].set) holdingPlace(() => panes[k].set(!isHidden(k))); };

  // Hide both sides, or bring both back when nothing is left to hide.
  function toggleBoth() {
    // The contents count only while they are a column; the folded box stays.
    const keys = Object.keys(panes).filter((k) => panes[k].set && (k !== 'toc' || root.classList.contains('toc-column')));
    const hide = keys.some((k) => !isHidden(k));
    holdingPlace(() => keys.forEach((k) => panes[k].set(hide)));
  }

  function addTab(k, pane) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = `pane-tab pane-tab-${k}`;
    // A page outline with one side marked; CSS mirrors it for the contents.
    tab.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2"/><path d="M7.5 3.5v13"/></svg>';
    const sync = () => {
      const hidden = isHidden(k);
      const label = `${hidden ? 'Show' : 'Hide'} ${pane.label}`;
      tab.setAttribute('aria-label', label);
      tab.title = `${label} (${pane.key})\nBoth sides: f or Shift-click`;
      tab.setAttribute('aria-expanded', String(!hidden));
    };
    pane.sync = sync;
    pane.set = (hidden) => {
      root.classList.toggle('hide-' + k, hidden);
      if (!(k === 'nav' && small.matches)) save(k, hidden); // folding on small windows is not a choice
      sync();
      if (k === 'nav' && !hidden) showCurrentNote();
    };
    tab.addEventListener('click', (e) => (e.shiftKey ? toggleBoth() : toggle(k)));
    sync();
    document.body.append(tab);
  }

  function showCurrentNote() {
    const list = document.querySelector('.wy-side-scroll');
    const links = list.querySelectorAll('.wy-menu-vertical a.current');
    const link = links[links.length - 1];
    if (!link) return;
    const top = list.querySelector('.wy-side-nav-search').offsetHeight;
    const box = link.getBoundingClientRect();
    if (box.top < top || box.bottom > innerHeight - 60) list.scrollTop += box.top - top - (innerHeight - top) / 3;
  }

  function followHeadings(toc) {
    const details = toc.querySelector('details');
    const items = [...toc.querySelectorAll('a')].map((link) => ({ link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1))) })).filter((i) => i.heading);
    let wide = null, current = null, queued = false;
    const update = () => {
      queued = false;
      const nowWide = getComputedStyle(toc).position === 'sticky';
      if (nowWide !== wide) { wide = nowWide; details.open = wide; root.classList.toggle('toc-column', wide); }
      const atEnd = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 2;
      const next = atEnd ? items.at(-1) : items.findLast((i) => i.heading.getBoundingClientRect().top < 120);
      if (next === current) return;
      current?.link.removeAttribute('aria-current');
      next?.link.setAttribute('aria-current', 'location');
      current = next;
      if (!wide || !next) return;
      const a = next.link.getBoundingClientRect(), b = toc.getBoundingClientRect();
      if (a.top < b.top + 30 || a.bottom > b.bottom - 30) toc.scrollTop += a.top - b.top - b.height / 3;
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', queue, { passive: true });
    new ResizeObserver(queue).observe(document.querySelector('.wy-nav-content-wrap'));
    update();
  }

  document.addEventListener('DOMContentLoaded', () => {
    addTab('nav', panes.nav);
    addThemeSwitch();
    const toc = document.querySelector('.page-toc');
    if (toc) { addTab('toc', panes.toc); followHeadings(toc); }
    showCurrentNote();
    addEventListener('load', showCurrentNote);
    small.addEventListener('change', () => { applyWidth(); panes.nav.sync(); showCurrentNote(); });
    const listIsOver = () => small.matches && !isHidden('nav') && innerWidth > 768;
    document.addEventListener('click', (e) => { if (listIsOver() && !e.target.closest('.wy-nav-side, .rst-versions, .pane-tab')) panes.nav.set(true); });
    // Phones: a tap on the strip of page beside the open menu closes it.
    document.addEventListener('click', (e) => {
      if (innerWidth > 768 || !document.querySelector('.wy-nav-side.shift') || !e.target.closest('.wy-nav-content-wrap') || e.target.closest('[data-toggle="wy-nav-top"]')) return;
      e.preventDefault();
      e.stopPropagation();
      document.querySelector('.wy-nav-top [data-toggle="wy-nav-top"]').click();
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && listIsOver()) { panes.nav.set(true); document.querySelector('.pane-tab-nav').focus(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'f') toggleBoth();
      if (e.key === 'd') switchTheme();
      for (const k in panes) if (e.key === panes[k].key) toggle(k);
    });
  });
})();
