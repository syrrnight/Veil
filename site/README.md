# Veil landing page

This standalone, one-page marketing site lives beside the desktop app so it can be published independently.

From the repository root, start the local preview server with:

```powershell
node site/server.mjs
```

Then open <http://127.0.0.1:4173>. The page uses the bundled loader, a low-grain WebGPU background in Veil's blue and violet palette, subtle text reveals, and a scroll-aware navigation bar that contracts into a pill. The page-switch transition is not loaded. The background and text motion respect reduced-motion settings and fall back to a still gradient when WebGPU is unavailable.

The scroll navbar is adapted from the supplied `scroll-navbar` extraction of nuvx.lol, licensed under GPL-3.0-only. This repository uses the same license; see the root `LICENSE` for the full text and retain the attribution comments in `navbar.css` and `navbar.js`.
