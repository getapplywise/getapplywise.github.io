// ApplyWise site - fades sections in as they scroll into view.

/** Adds `is-visible` to every [data-reveal] element the first time it enters the viewport. */
export function initReveal(root = document) {
  const items = [...root.querySelectorAll('[data-reveal]')];
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  items.forEach((item) => observer.observe(item));
}
