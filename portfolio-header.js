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
    const button = document.querySelector('[data-ep-header] .ep-theme');
    if (button) {
      const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#20211f' : '#f6f0e5');
  }
  applyTheme(readTheme());

  function initialise() {
    const header = document.querySelector('[data-ep-header]');
    if (!header || header.hasAttribute('data-enhanced')) return;
    const menu = header.querySelector('.ep-menu');
    const theme = header.querySelector('.ep-theme');
    const nav = header.querySelector('.ep-nav');
    const compact = window.matchMedia('(max-width: 55rem)');

    function closeMenu() {
      header.removeAttribute('data-open');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open menu');
    }
    menu.addEventListener('click', () => {
      if (header.hasAttribute('data-open')) { closeMenu(); return; }
      header.setAttribute('data-open', '');
      menu.setAttribute('aria-expanded', 'true');
      menu.setAttribute('aria-label', 'Close menu');
      nav.querySelector('a')?.focus({ preventScroll: true });
    });
    nav.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || !header.hasAttribute('data-open')) return;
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
      if (event.key !== 'Escape' || !header.hasAttribute('data-open')) return;
      closeMenu();
      menu.focus({ preventScroll: true });
    });
    document.addEventListener('pointerdown', event => {
      if (header.hasAttribute('data-open') && !header.contains(event.target)) closeMenu();
    });
    header.addEventListener('focusout', event => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
    });
    function syncMenu() {
      if (compact.matches && nav.contains(document.activeElement)) {
        menu.focus({ preventScroll: true });
      } else if (!compact.matches && document.activeElement === menu) {
        nav.querySelector('a')?.focus({ preventScroll: true });
      }
      closeMenu();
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
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise, { once: true });
  else initialise();
})();
