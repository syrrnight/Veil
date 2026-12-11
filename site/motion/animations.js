/* Small scroll reveals; no text splitting, parallax, or page switching. */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const elements = [...document.querySelectorAll('[data-reveal]')];
  if (!elements.length) return;

  document.documentElement.classList.add('has-reveals');
  if (!('IntersectionObserver' in window)) {
    elements.forEach(element => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -32px 0px', threshold: 0.08 });

  elements.forEach(element => observer.observe(element));
})();
