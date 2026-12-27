// ApplyWise site - setup guide page: install link, Windows/Mac tabs and copy buttons.

import { CONFIG } from './config.js';

/** Shows the "Add to Chrome" button once the store listing exists; until then the email note stays. */
function initInstallLink() {
  const link = document.querySelector('[data-install-link]');
  const note = document.querySelector('[data-install-note]');
  if (!link || !CONFIG.installUrl) return;
  link.href = CONFIG.installUrl;
  link.target = '_blank';
  link.rel = 'noopener';
  link.hidden = false;
  if (note) note.hidden = true;
}

/** Windows / Mac tabs, with arrow-key support as in the WAI-ARIA tabs pattern. Opens on the visitor's OS. */
function initOsTabs() {
  const root = document.querySelector('[data-os-tabs]');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      select(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
  if (/Mac/i.test(navigator.platform || navigator.userAgent)) select(document.getElementById('tab-mac'));
}

/** "Copy" buttons next to each command. */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.setAttribute('aria-label', `Copy command: ${button.previousElementSibling.textContent}`);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.previousElementSibling.textContent);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select and copy';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    });
  });
}

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initYear() {
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

initInstallLink();
initOsTabs();
initCopyButtons();
initHeader();
initYear();
