import { mountLoader } from './loader/loader.js';

const wrapper = document.querySelector('.page-wrapper');
const page = wrapper?.querySelector('.page-container');
const installerRows = [...document.querySelectorAll('[data-installer]')];
const downloadButtons = [...document.querySelectorAll('[data-download-primary]')];
const downloadStatus = document.querySelector('#download-status');
const releaseVersion = document.querySelector('[data-release-version]');
const releasesUrl = 'https://api.github.com/repos/syrrnight/Veil/releases/latest';

const formatBytes = bytes => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const megabytes = bytes / (1024 * 1024);
  return (megabytes >= 100 ? Math.round(megabytes) : megabytes.toFixed(1)) + ' MB';
};

const isX64 = (architecture, bitness) => {
  const arch = String(architecture ?? '').toLowerCase();
  return ['x86', 'x86_64', 'amd64', 'x64'].includes(arch) && String(bitness ?? '') === '64';
};

async function detectInstaller() {
  const ua = navigator.userAgent ?? '';
  const uaData = navigator.userAgentData;
  const platform = String(uaData?.platform || navigator.platform || ua).toLowerCase();
  if (/android|iphone|ipad|ipod/i.test(ua)) return null;

  let architecture = '';
  let bitness = '';
  if (uaData?.getHighEntropyValues) {
    try {
      ({ architecture = '', bitness = '' } = await uaData.getHighEntropyValues(['architecture', 'bitness']));
    } catch {}
  }

  if (/windows|win32|win64/i.test(platform)) {
    const compatible = architecture || bitness ? isX64(architecture, bitness) : /win64|x64|wow64/i.test(ua);
    return compatible ? 'windows' : null;
  }
  if (/macintosh|mac os|macintel|macos/i.test(platform)) {
    return isX64(architecture, bitness) ? 'macos' : null;
  }
  if (/linux|x11/i.test(platform)) {
    const compatible = architecture || bitness
      ? isX64(architecture, bitness)
      : /x86_64|amd64/i.test(ua + ' ' + (navigator.platform ?? ''));
    return compatible ? 'linux-appimage' : null;
  }
  return null;
}

function setPrimaryDownload(platform) {
  const row = installerRows.find(item => item.dataset.installer === platform);
  const canDownload = Boolean(row?.href && row.href.startsWith('https://github.com/'));
  const label = platform === 'windows' ? 'Windows' : platform === 'macos' ? 'macOS' : 'Linux';

  for (const button of downloadButtons) {
    button.href = canDownload ? row.href : '#all-installers';
    button.innerHTML = canDownload
      ? 'Download for ' + label + ' <span aria-hidden="true">↓</span>'
      : 'Choose installer <span aria-hidden="true">↓</span>';
  }
  if (downloadStatus) {
    downloadStatus.textContent = canDownload
      ? label + ' x64 detected. The download starts when you click.'
      : 'Choose the package for your system from the list below.';
  }
}

async function updateLatestInstallers() {
  try {
    const response = await fetch(releasesUrl, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error('Could not load the latest release.');
    const release = await response.json();
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const patterns = {
      windows: /_x64-setup\.exe$/i,
      macos: /_x64\.dmg$/i,
      'linux-appimage': /_amd64\.AppImage$/i,
      'linux-deb': /_amd64\.deb$/i,
    };

    for (const row of installerRows) {
      const asset = assets.find(item => patterns[row.dataset.installer]?.test(item.name));
      if (!asset?.browser_download_url) continue;
      row.href = asset.browser_download_url;
      const name = row.querySelector('[data-asset-name]');
      const size = row.querySelector('[data-asset-size]');
      if (name) name.textContent = asset.name;
      const formattedSize = formatBytes(asset.size);
      if (size && formattedSize) size.textContent = formattedSize + ' · ' + size.dataset.package;
    }

    if (releaseVersion && release.tag_name) releaseVersion.textContent = 'Veil ' + release.tag_name;
  } catch {
    // Keep the versioned links embedded in the page if the release API is unavailable.
  }

  try {
    setPrimaryDownload(await detectInstaller());
  } catch {
    setPrimaryDownload(null);
  }
}

detectInstaller().then(setPrimaryDownload).catch(() => setPrimaryDownload(null));
updateLatestInstallers();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fontReady = document.fonts?.ready ?? Promise.resolve();
const backgroundReady = !reducedMotion && 'gpu' in navigator
  ? import('./background/main.js')
      .then(module => module.backgroundReady)
      .catch(error => {
        console.warn('Veil backdrop could not start; using the still background.', error);
        const status = document.querySelector('#status');
        if (status) {
          status.hidden = false;
          status.textContent = 'Animated backdrop unavailable. Veil is still ready.';
        }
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
        page?.classList.add('is-revealed');
        window.setTimeout(resolve, 450);
      });
    });
  },
});

window.addEventListener('pagehide', () => cleanupMotion(), { once: true });
