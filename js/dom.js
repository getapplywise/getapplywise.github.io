// ApplyWise site - small DOM and timing helpers shared by the animations.

/** True when the visitor asked their system for less motion. */
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Creates an element. `props`: class, text, dataset, on<Event> handlers, or plain attributes.
 * Children may be nodes, strings, arrays, or null/false (skipped).
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  node.append(...children.flat(Infinity).filter((c) => c != null && c !== false));
  return node;
}

const abortError = () => new DOMException('Animation stopped', 'AbortError');

/** True for the error an animation throws when it is stopped on purpose. */
export const isAbort = (error) => error?.name === 'AbortError';

/** Waits `ms` (no wait with reduced motion). Rejects with an AbortError if `signal` aborts. */
export function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, reducedMotion() ? 0 : ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** Types `text` into `node` character by character, with a blinking caret while typing. */
export async function typeText(node, text, signal, { cps = 40 } = {}) {
  if (reducedMotion()) {
    node.textContent = text;
    return;
  }
  node.textContent = '';
  node.classList.add('is-typing');
  try {
    for (const char of text) {
      node.textContent += char;
      await sleep(1000 / cps, signal);
    }
  } finally {
    node.classList.remove('is-typing');
  }
}

/** Deletes the text in `node` one character at a time, like holding Backspace. */
export async function eraseText(node, signal, { cps = 14 } = {}) {
  if (reducedMotion()) {
    node.textContent = '';
    return;
  }
  node.classList.add('is-typing');
  try {
    while (node.textContent.length) {
      node.textContent = node.textContent.slice(0, -1);
      await sleep(1000 / cps, signal);
    }
  } finally {
    node.classList.remove('is-typing');
  }
}

/** Plays the simulated click on `node`. */
export async function press(node, signal) {
  node.classList.remove('is-pressed');
  void node.offsetWidth; // restart the animation if it ran before
  node.classList.add('is-pressed');
  await sleep(380, signal);
  node.classList.remove('is-pressed');
}
