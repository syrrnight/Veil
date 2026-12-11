# Veil landing page

This standalone, one-page marketing site lives beside the desktop app so it can be published independently.

From the repository root, start the local preview server with:

```powershell
node site/server.mjs
```

Then open <http://127.0.0.1:4173>. The page uses the bundled loader, the supplied blue-violet animated background with a static gradient fallback, small scroll reveals, and a scroll-aware navigation bar that contracts into a pill. Motion respects reduced-motion settings. No page-switch transition is loaded.

The scroll navbar is adapted from the supplied `scroll-navbar` extraction of nuvx.lol, licensed under GPL-3.0-only. This repository uses the same license; see the root `LICENSE` for the full text and retain the attribution comments in `navbar.css` and `navbar.js`.
