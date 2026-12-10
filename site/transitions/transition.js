/* Adapted from the supplied shutter controller for one-page section links. */
(() => {
  const shutter = document.querySelector('#page-shutter');
  if (!shutter || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const reveal = () => requestAnimationFrame(() => shutter.classList.add('shutter-trig'));
  let isTransitioning = false;
  reveal();

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || isTransitioning) return;
      const href = link.getAttribute('href');
      const target = href && document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      isTransitioning = true;
      shutter.classList.remove('shutter-trig');
      shutter.classList.add('shutter-closing');
      window.setTimeout(() => {
        history.pushState(null, '', href);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        shutter.classList.remove('shutter-closing');
        reveal();
        window.setTimeout(() => { isTransitioning = false; }, 720);
      }, 380);
    });
  });

  window.addEventListener('pageshow', event => {
    if (event.persisted) reveal();
  });
})();
