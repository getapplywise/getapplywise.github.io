// ApplyWise site - the hero's looping mock-up: fields fill in, a toast appears, the score dial rises.
// Runs only while the hero is on screen; shows the finished state with reduced motion.

import { isAbort, reducedMotion, sleep, typeText } from './dom.js';

const SCORE = 82;

/** Starts the hero animation inside `root` ([data-hero]). */
export function initHero(root) {
  if (!root) return;
  const fields = [...root.querySelectorAll('[data-hero-field]')];
  const toast = root.querySelector('[data-hero-toast]');
  const dial = root.querySelector('[data-hero-dial]');
  const score = root.querySelector('[data-hero-score]');

  const showFinished = () => {
    fields.forEach((f) => { f.textContent = f.dataset.heroField; f.classList.add('is-filled'); });
    toast.classList.add('is-in');
    dial.style.strokeDashoffset = String(100 - SCORE);
    score.textContent = String(SCORE);
  };

  const reset = () => {
    fields.forEach((f) => { f.textContent = ''; f.classList.remove('is-filled'); });
    toast.classList.remove('is-in');
    dial.style.strokeDashoffset = '100';
    score.textContent = '0';
  };

  const countUp = async (signal) => {
    for (let n = 0; n <= SCORE; n += 2) {
      score.textContent = String(n);
      await sleep(16, signal);
    }
    score.textContent = String(SCORE);
  };

  const loop = async (signal) => {
    for (;;) {
      reset();
      await sleep(700, signal);
      for (const f of fields) {
        await typeText(f, f.dataset.heroField, signal, { cps: 22 });
        f.classList.add('is-filled');
        await sleep(180, signal);
      }
      toast.classList.add('is-in');
      dial.style.strokeDashoffset = String(100 - SCORE);
      await countUp(signal);
      await sleep(3200, signal);
    }
  };

  if (reducedMotion() || !('IntersectionObserver' in window)) {
    showFinished();
    return;
  }

  let controller = null;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !controller) {
      controller = new AbortController();
      loop(controller.signal).catch((error) => { if (!isAbort(error)) console.error(error); });
    } else if (!entry.isIntersecting && controller) {
      controller.abort();
      controller = null;
    }
  });
  observer.observe(root);
}
