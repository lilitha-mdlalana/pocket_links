# Pocket Links Extension

Chrome (MV3) extension for saving/updating links from any page. Built with [WXT](https://wxt.dev) + React.

## Setup

1. Generate an API token: web app → Profile → "extension token" → Generate → copy.
2. Build the extension:

   ```bash
   pnpm install
   pnpm build
   ```

3. Load in Chrome: `chrome://extensions` → enable Developer mode → "Load unpacked" → select `extension/.output/chrome-mv3`.
4. Click the extension icon → gear icon → set server URL (deployed URL or `http://localhost:3000`) and paste the token.

## Dev

```bash
pnpm dev   # launches Chrome with the extension loaded, HMR enabled
```

To test against a local backend, run `pnpm dev` in the repo root too and point the extension's server URL at `http://localhost:3000`.

## Features

- **Popup**: prefills current tab's URL/title. If the URL is already saved, switches to edit mode (update title/description/tag).
- **Context menu**: right-click → "Save to Pocket Links" quick-saves the page (or the link under the cursor). Badge feedback: `✓` saved, `DUP` already exists, `KEY` bad/missing token, `ERR` other failure.

## Auth

Bearer token (`Authorization: Bearer plk_…`) — no cookies. The token is stored in `chrome.storage.sync`, hashed server-side (SHA-256). Regenerating from the Profile page invalidates the old token.

If you deploy to a custom domain (not `*.vercel.app`), add it to `host_permissions` in `wxt.config.ts` and rebuild.
