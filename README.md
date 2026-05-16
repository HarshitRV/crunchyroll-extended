# Crunchyroll Extended

A Chrome extension that automatically skips Intros, Outro, Recaps, and Credits on Crunchyroll — and optionally jumps to the next episode after credits.

## Features

- **Auto-skip** Intros, Outro, Recaps & Credits
- **Auto Next Episode** after credits are skipped
- **Per-feature toggles** — enable or disable each skip type individually
- **Master toggle** — pause all skipping with one click
- Lightweight, privacy-first — no data collected, no external requests

## Prerequisites

- [Node.js](https://nodejs.org/) v24+
- [pnpm](https://pnpm.io/) package manager

## Build

```bash
# Install dependencies
pnpm install

# Build the extension (type-checks + compiles)
pnpm build

# Or watch for changes during development
pnpm watch
```

## Load in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the root folder of this project (`crunchyroll-extended/`)
5. The extension icon should appear in your toolbar

> **Note:** After rebuilding (`pnpm build`), click the refresh icon (↻) on the extension card in `chrome://extensions` to pick up changes.

## Project Structure

```
crunchyroll-extended/
├── manifest.json          # Chrome extension manifest (MV3)
├── public/
│   ├── popup.html         # Extension popup UI
│   ├── icon16.png         # Toolbar icon
│   ├── icon48.png         # Extensions page icon
│   └── icon128.png        # Chrome Web Store icon
├── src/
│   ├── content.ts         # Content script — auto-skip logic
│   └── popup.ts           # Popup script — settings UI
├── dist/                  # Compiled output (gitignored)
├── tsconfig.json          # TypeScript config (type-checking only)
└── package.json           # Scripts & dependencies
```

## Scripts

| Command | Description |
|---|---|
| `pnpm build` | Type-check + compile to `dist/` |
| `pnpm watch` | Compile on file changes (no type-check) |
| `pnpm typecheck` | Type-check only (no emit) |
| `pnpm clean` | Remove `dist/` |
