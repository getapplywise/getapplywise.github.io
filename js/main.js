// ApplyWise site - entry point: wires up every part of the page once it has loaded.

import { CONFIG } from './config.js';
import { initHero } from './hero.js';
import { initReveal } from './reveal.js';
import { initStory } from './story.js?v=5';

/** Points every "Get early access" link at the sign-up form, once it exists. */
function initFormLinks() {
  const links = document.querySelectorAll('[data-form-link]');
  const note = document.querySelector('[data-form-note]');
  if (CONFIG.formUrl) {
    links.forEach((link) => {
      link.href = CONFIG.formUrl;
      link.target = '_blank';
      link.rel = 'noopener';
    });
  } else if (note) {
    note.textContent = 'The sign-up form opens soon.';
  }
}

/** Adds a hairline under the header once the page has scrolled. */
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

document.documentElement.classList.add('js');
initFormLinks();
initHeader();
initYear();
initReveal();
initHero(document.querySelector('[data-hero]'));
initStory(document.querySelector('[data-story]'));
