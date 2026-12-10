/* Adapted from the supplied nuvx.lol scroll-navbar extraction (GPL-3.0-only); see the root LICENSE. */
(() => {
  const topbar = document.querySelector('.topbar');
  const menuToggle = topbar?.querySelector('.menu-toggle');
  const navigation = topbar?.querySelector('.site-nav');

  const updateTopbar = () => {
    if (!topbar) return;
    const isCompact = topbar.classList.contains('is-forward');
    topbar.classList.toggle('is-forward', window.scrollY > (isCompact ? 8 : 20));
  };

  const closeMenu = () => {
    topbar?.classList.remove('is-menu-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  };

  updateTopbar();
  window.addEventListener('scroll', updateTopbar, { passive: true });

  menuToggle?.addEventListener('click', () => {
    const isOpen = !topbar.classList.contains('is-menu-open');
    topbar.classList.toggle('is-menu-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', event => {
    if (topbar && !topbar.contains(event.target)) closeMenu();
  });
})();
