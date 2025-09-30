# PWA Support — WebAuthn Demo

This document explains how to test and install the Progressive Web App (PWA) for the WebAuthn demo.

Quick checklist performed by the project:
- Added `public/manifest.json` with `name`, `short_name`, `start_url`, `display`, `theme_color`, `background_color`, and `icons`.
- Added placeholder icons under `public/icons` (192x192 and 512x512).
- Added `pages/_app.js` which registers the service worker at `/sw.js` and includes global `<Head>` tags.

How to test locally (best-effort):

1) Serve the app over HTTPS (required for many PWA features and for WebAuthn on non-localhost origins).

- For local testing on Windows you can use `mkcert` to create a local TLS certificate and run Next.js with that cert, or use `ngrok` to expose an HTTPS tunnel to your local server.

2) Run the app in production mode and open via HTTPS (or use `localhost` which is considered secure by browsers):

```bash
# dev (localhost is secure for testing WebAuthn and PWA install)
npm run dev

# build + start
npm run build
npm run start
```

3) Open Chrome/Edge and open DevTools > Application to inspect the manifest, service worker, and available icons. The app should be installable when it meets PWA criteria (manifest + service worker + served over HTTPS or localhost).

Notes & next steps:
- Replace placeholder icons with real app icons (192x192, 512x512 PNG or WebP).
- Consider adding a small offline page and precaching for core assets inside `public/sw.js` using Workbox or a simple caching strategy.
- Add a `shortcuts` field to `manifest.json` for quick actions.
