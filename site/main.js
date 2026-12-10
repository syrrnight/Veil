import { mountLoader } from './loader/loader.js';

const wrapper = document.querySelector('.page-wrapper');
const page = document.querySelector('.page-container');
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
const fontReady = document.fonts?.ready ?? Promise.resolve();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const backgroundReady = !reducedMotion && 'gpu' in navigator
  ? import('./background/main.js')
      .then(module => module.backgroundReady)
      .catch(error => {
        console.warn('Veil backdrop could not start; using the still background.', error);
        const status = document.querySelector('#status');
        status.hidden = false;
        status.textContent = 'Animated backdrop unavailable. The Veil preview is still ready.';
        return false;
      })
  : Promise.resolve(false);

let cleanupMotion = () => {};
const motionReady = Promise.resolve(fontReady).then(() => {
  try {
    cleanupMotion = window.PropagandeMotion?.mount() ?? cleanupMotion;
  } catch (error) {
    console.warn('Veil motion could not start; content remains available.', error);
  }
});

mountLoader({
  wrapper,
  gpu: backgroundReady,
  font: fontReady,
  revealBackground: async () => {
    await motionReady;
    await new Promise(resolve => {
      requestAnimationFrame(() => {
        page.classList.add('is-revealed');
        window.setTimeout(resolve, 450);
      });
    });
  },
});

if (header && menuToggle && siteNav) {
  header.classList.add('menu-ready');

  const closeMenu = () => {
    header.classList.remove('menu-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    header.classList.toggle('menu-open', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
  });

  siteNav.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
}

window.addEventListener('pagehide', () => cleanupMotion(), { once: true });
