# Cleaner

A tiny browser extension that strips tracking junk out of URLs — `utm_*`,
`fbclid`, `gclid`, Amazon affiliate `tag`, mailchimp/hubspot ids and a bunch
more. No build step, no dependencies, just the files.

## What it does

- Click the toolbar icon → see the current tab's URL before/after, with a chip
  for every param it would remove. **Apply to tab** rewrites the address, or
  **Copy clean link** puts the clean version on your clipboard.
- Right-click any link → **Open cleaned link**.
- The icon shows a small badge with how many trackers the current page carries.

## Install (Load unpacked)

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top-right)
3. **Load unpacked** → pick this folder

Works on Chrome, Edge, Brave and any Chromium browser.

## Files

| file | what it is |
| --- | --- |
| `manifest.json` | extension config (Manifest V3) |
| `clean.js` | the url cleaning logic + the list of tracked params |
| `popup.html` / `popup.css` / `popup.js` | the toolbar popup |
| `background.js` | service worker: right-click menu + badge |
| `icons/` | toolbar icons |

To add a param to strip, drop it into the right group in `clean.js`.
