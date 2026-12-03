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

    function closeMenu() {
      projects.open = false;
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
      summary.focus({ preventScroll: true });
    });
    summary.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      projects.open = true;
      const links = projects.querySelectorAll('a');
      links[event.key === 'ArrowDown' ? 0 : links.length - 1].focus({ preventScroll: true });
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
        projects.open = false;
        summary.focus({ preventScroll: true });
      } else if (menuOpen) {
        event.preventDefault();
        closeMenu();
        menu.focus({ preventScroll: true });
      }
    });
    document.addEventListener('pointerdown', event => {
      if (!header.contains(event.target)) closeMenu();
      else if (!projects.contains(event.target)) projects.open = false;
    });
    header.addEventListener('focusout', event => {
      if (!event.relatedTarget) return;
      if (!header.contains(event.relatedTarget)) closeMenu();
      else if (!projects.contains(event.relatedTarget)) projects.open = false;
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
    if (compact.addEventListener) compact.addEventListener('change', syncMenu);
    else compact.addListener(syncMenu);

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
