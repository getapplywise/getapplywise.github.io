// ApplyWise site - the scroll story controller. Watches which step is in the reading zone,
// plays that step's scene in the sticky browser, and scales the stage to fit.

import { el, isAbort } from './dom.js';
import { SCENES, STAGE_SIZE } from './scenes.js?v=5';

/** Sets up the story inside `root` ([data-story]). */
export function initStory(root) {
  if (!root) return;
  const steps = [...root.querySelectorAll('[data-story-step]')];
  const stage = root.querySelector('[data-story-stage]');
  const fit = root.querySelector('[data-story-fit]');
  const url = root.querySelector('[data-story-url]');
  const replay = root.querySelector('[data-story-replay]');
  const progress = root.querySelector('[data-story-progress]');

  if (steps.length !== SCENES.length) {
    console.warn(`Story has ${steps.length} steps but ${SCENES.length} scenes.`);
  }

  const dots = SCENES.map(() => el('i'));
  progress.append(...dots);

  let current = -1;
  let controller = null;

  const play = (index) => {
    controller?.abort();
    controller = new AbortController();
    const scene = SCENES[index];
    url.textContent = scene.url;
    stage.replaceChildren();
    scene.run(stage, controller.signal).catch((error) => {
      if (!isAbort(error)) console.error(error);
    });
  };

  const activate = (index) => {
    if (index === current || index < 0 || index >= SCENES.length) return;
    current = index;
    steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    play(index);
  };

  replay.addEventListener('click', () => play(Math.max(current, 0)));

  // Scale the fixed-size stage to the width available (a little larger than designed at most).
  const MAX_SCALE = 1.15;
  const resize = () => {
    const scale = Math.min(MAX_SCALE, fit.clientWidth / STAGE_SIZE.width);
    stage.style.setProperty('--stage-scale', String(scale));
    fit.style.height = `${Math.round(STAGE_SIZE.height * scale)}px`;
  };
  new ResizeObserver(resize).observe(fit);
  resize();

  // A step becomes active when its top crosses a line across the viewport. Side by side (wide
  // screens) the line is near the middle, beside the browser; stacked (narrow screens) it is low,
  // just below the sticky browser, so the active step's text is the one you can read.
  const stacked = window.matchMedia('(max-width: 900px)');
  let observer = null;
  const watchSteps = () => {
    observer?.disconnect();
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activate(steps.indexOf(entry.target));
      }
    }, { rootMargin: stacked.matches ? '-84% 0px -15% 0px' : '-58% 0px -41% 0px' });
    steps.forEach((step) => observer.observe(step));
  };
  stacked.addEventListener('change', watchSteps);
  watchSteps();

  activate(0);
}
