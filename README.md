<p align="center">
  <img src="public/veil.svg" alt="Veil app icon" width="128" height="128" />
</p>

# Veil

Veil is a cross-platform desktop app for disk analysis, cleanup, privacy, and system monitoring.

Maintainer: night

## What Veil does

- Find large files, exact duplicates, and application caches.
- Review cleanup plans before removing files or changing system settings.
- Inspect startup items, privacy traces, storage usage, and system resources.
- Use a small local AI model for optional explanations.

## Local AI

Veil can use Ollama with the Qwen2.5 0.5B model. Install Ollama from https://ollama.com/download, then install the model from Veil settings. The model is about 400 MB. Prompts stay on this device; Ollama downloads model files from its own registry.

## Public IP lookup

The network panel can ask Cloudflare at https://www.cloudflare.com/cdn-cgi/trace for the current public egress IP and country code. The lookup sends no Veil installation identifier or device metadata.

## Updates

Veil checks for signed update manifests and release assets on GitHub Releases:
https://github.com/syrrnight/Veil/releases

The Tauri updater key is stored in the `TAURI_SIGNING_PRIVATE_KEY` GitHub Actions secret. Keep the local `.veil-updater.key` backup private; losing it prevents future updates from matching this app's public key. Windows installers are distributed without Authenticode signing. Windows CPU temperature sensor installation and Explorer context-menu integration are not included. Tauri updater metadata remains signed independently so the app can verify update downloads.

## Development

Install the Node.js and Rust toolchains, then install the locked frontend dependencies with pnpm. Run pnpm tauri dev to start the desktop app. Packaging uses the platform-specific Tauri configuration.

## License

Veil is distributed under GPL-3.0-only. See LICENSE for the full license text.

Veil is a fork of [MangoDisk](https://github.com/harry0703/MangoDisk).
