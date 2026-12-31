import type { VitePWAOptions } from 'vite-plugin-pwa';

/** PWA options, kept separate from vite.config.ts so tests can inspect them. */
export const pwaOptions: Partial<VitePWAOptions> = {
  // "prompt": a new deploy waits until the player taps Update, so it never
  // reloads the page mid-checklist.
  registerType: 'prompt',
  includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
  manifest: {
    name: 'Breath of Fire III Companion',
    short_name: 'BoF3 Companion',
    description: 'A fan-made guide to Breath of Fire III: dragon genes, masters, treasure and what to get before you move on.',
    theme_color: '#3a2416',
    background_color: '#3a2416',
    display: 'standalone',
    orientation: 'portrait',
    // Relative so the app works under any GitHub Pages subpath.
    start_url: '.',
    scope: '.',
    icons: [
      { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,webp,jpg,woff2,webmanifest}'],
    navigateFallback: 'index.html',
    cleanupOutdatedCaches: true,
  },
};
