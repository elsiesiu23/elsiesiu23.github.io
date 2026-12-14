(() => {
  'use strict';
  const root = document.documentElement;
  const storageKey = 'elsie-theme';
  const readTheme = () => {
    try { return window.localStorage.getItem(storageKey); }
    catch { return null; }
  };
  function applyTheme(value) {
    const dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const header = document.querySelector('[data-ep-header]');
    const button = header?.querySelector('.ep-theme');
    if (button) {
      const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && header) meta.content = window.getComputedStyle(header).getPropertyValue('--ep-cream').trim();
  }
  applyTheme(readTheme());

  function initialise() {
    const header = document.querySelector('[data-ep-header]');
    if (!header || header.hasAttribute('data-enhanced')) return;
    const menu = header.querySelector('.ep-menu');
    const theme = header.querySelector('.ep-theme');
    const nav = header.querySelector('.ep-nav');
    const projects = nav.querySelector('.ep-projects');
    const summary = projects.querySelector('summary');
    const compact = window.matchMedia('(max-width: 55rem)');
    const stacked = window.matchMedia('(max-width: 42rem)');
    const categories = [...projects.querySelectorAll('.ep-category')];
    const currentPanel = projects.querySelector('a[aria-current="page"]')?.closest('.ep-panel');
    const defaultCategory = categories.find(button => button.nextElementSibling === currentPanel) || categories[0];
    let preview = false;
    let previewTimer;
    let categoryTimer;

    function selectCategory(selected) {
      clearTimeout(categoryTimer);
      for (const button of categories) {
        const active = button === selected;
        button.setAttribute('aria-expanded', String(active));
        button.nextElementSibling.hidden = !active;
      }
    }
    function resetCategories() {
      selectCategory(stacked.matches ? null : defaultCategory);
    }
    function closeProjects() {
      clearTimeout(previewTimer);
      preview = false;
      projects.open = false;
      resetCategories();
    }
    // A click keeps a mouse preview open. Touch and keyboard retain native disclosure behaviour.
    projects.addEventListener('pointerenter', event => {
      clearTimeout(previewTimer);
      if (event.pointerType !== 'mouse' || compact.matches || projects.open) return;
      previewTimer = setTimeout(() => {
        preview = true;
        projects.open = true;
      }, 120);
    });
    projects.addEventListener('pointerleave', () => {
      clearTimeout(previewTimer);
      if (preview) previewTimer = setTimeout(closeProjects, 180);
    });
    summary.addEventListener('click', event => {
      clearTimeout(previewTimer);
      if (preview) {
        event.preventDefault();
        preview = false;
      } else if (projects.open) {
        resetCategories();
      }
    });
    for (const button of categories) {
      button.hidden = false;
      const panel = button.nextElementSibling;
      button.addEventListener('click', () => {
        preview = false;
        selectCategory(stacked.matches && !panel.hidden ? null : button);
        if (stacked.matches) button.scrollIntoView({ block: 'nearest' });
      });
      button.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse' || stacked.matches || !panel.hidden) return;
        if (projects.querySelector('.ep-panel:focus-within')) return;
        // Let the pointer cross the second row on its way into the first panel.
        categoryTimer = setTimeout(() => selectCategory(button), 110);
      });
      button.addEventListener('pointerleave', () => clearTimeout(categoryTimer));
      button.addEventListener('keydown', event => {
        const index = categories.indexOf(button);
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          selectCategory(button);
          panel.querySelector('a').focus();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const offset = event.key === 'ArrowDown' ? 1 : -1;
          const next = categories[(index + offset + categories.length) % categories.length];
          next.focus();
          if (!stacked.matches) selectCategory(next);
        }
      });
      panel.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft') return;
        event.preventDefault();
        button.focus();
      });
    }
    projects.addEventListener('focusin', event => {
      if (event.target === summary) return;
      clearTimeout(previewTimer);
      clearTimeout(categoryTimer);
      preview = false;
    });

    function closeMenu() {
      closeProjects();
      header.removeAttribute('data-open');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open menu');
    }
    menu.addEventListener('click', () => {
      if (header.hasAttribute('data-open')) { closeMenu(); return; }
      header.setAttribute('data-open', '');
      menu.setAttribute('aria-expanded', 'true');
      menu.setAttribute('aria-label', 'Close menu');
      projects.open = true;
      nav.scrollTop = 0;
      summary.focus({ preventScroll: true });
    });
    summary.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      projects.open = true;
      const visible = [...projects.querySelectorAll('button, a')].filter(el => !el.closest('[hidden]'));
      const target = event.key === 'ArrowDown' ? visible[0] : visible[visible.length - 1];
      target.focus();
    });
    header.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      closeMenu();
      const destination = new URL(link.href);
      if (destination.pathname === location.pathname && destination.hash) {
        const target = document.getElementById(destination.hash.slice(1));
        if (target) {
          if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const menuOpen = header.hasAttribute('data-open');
      const focusInLinks = projects.contains(document.activeElement) && document.activeElement !== summary;
      if (projects.open && (!menuOpen || focusInLinks)) {
        event.preventDefault();
        closeProjects();
        summary.focus({ preventScroll: true });
      } else if (menuOpen) {
        event.preventDefault();
        closeMenu();
        menu.focus({ preventScroll: true });
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!header.contains(event.target)) closeMenu();
      else if (!projects.contains(event.target)) closeProjects();
    });
    header.addEventListener('focusout', event => {
      if (!event.relatedTarget) return;
      if (!header.contains(event.relatedTarget)) closeMenu();
      else if (!projects.contains(event.relatedTarget)) closeProjects();
    });
    function syncMenu() {
      const focused = document.activeElement;
      header.toggleAttribute('data-compact', compact.matches);
      closeMenu();
      if (compact.matches && nav.contains(focused)) {
        menu.focus({ preventScroll: true });
      } else if (!compact.matches && (focused === menu || projects.contains(focused))) {
        summary.focus({ preventScroll: true });
      }
    }
    for (const media of [compact, stacked]) {
      if (media.addEventListener) media.addEventListener('change', syncMenu);
      else media.addListener(syncMenu);
    }

    theme.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { window.localStorage.setItem(storageKey, next); } catch { /* The current page still switches. */ }
    });
    window.addEventListener('storage', event => {
      if (event.key === storageKey || event.key === null) applyTheme(readTheme());
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) { closeMenu(); applyTheme(readTheme()); }
    });
    const main = document.getElementById('main');
    if (main && !main.hasAttribute('tabindex')) main.tabIndex = -1;
    applyTheme(root.dataset.theme);
    theme.hidden = false;
    menu.hidden = false;
    header.setAttribute('data-enhanced', '');
    root.setAttribute('data-ep-nav', '');
    syncMenu();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise, { once: true });
  else initialise();
})();
