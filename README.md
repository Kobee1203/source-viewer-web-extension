# Source Code Viewer

A browser extension that replaces the browser's plain "View Source" with a readable, syntax-highlighted view: with multiple themes, word wrap, and clickable links. It also renders a dedicated viewer for font files. Built with [WXT](https://wxt.dev/) + TypeScript + Vue 3, and [CodeMirror 6](https://codemirror.net/) for rendering.

[Source Code Viewer Demo](https://github.com/user-attachments/assets/11d04e83-48b7-4497-953d-93706fd52d97)

## Features

- **Syntax Highlighting**: Powered by CodeMirror 6, for HTML, CSS, JavaScript, JSON, and XML.
- **Code Formatting**: Automatic beautification of the source (via `js-beautify`).
- **In-Place Auto-Open**: Navigating directly to a raw `.css`/`.js`/`.json`/`.xml` URL renders the formatted viewer in place, keeping the original URL in the address bar.
- **Multiple Themes**: 45 CodeMirror themes (light & dark), loaded on demand, with a persistent selector.
- **Word Wrap, Line Numbers & Folding**: Toggle line wrapping; navigate with line numbers and code folding.
- **Advanced Search**: `Cmd`/`Ctrl`+`F` (or the toolbar button) searches the whole source (not just the rendered viewport). Includes standard text search (live highlighting, match case, whole word, RegExp) and **Structural Search Modes** (**XPath** & **CSS Selectors** for HTML/XML, and **JSONPath** for JSON), complete with a built-in help modal featuring official docs and syntax examples.
- **Download**: Save the formatted source in one click with a smart filename (from `Content-Disposition`, the URL, or a default). Downloaded HTML gets a `<base>` so it renders locally, and CSS has its relative `url(...)`/`@import` references rewritten so it keeps its assets.
- **Clickable Links**: URLs in the source are clickable and routed by type: images open in the browser, CSS/JS/JSON/XML open directly (keeping a clean, copy-able URL), and other sources reopen in the viewer.
- **Font Viewer**: Opening a font URL (`woff2`/`woff`/`ttf`/`otf`) shows a live preview with adjustable sample text, size, weight, style, and background, plus a glyph grid of the characters the font covers (click a glyph to copy it) and a writing-system selector listing only the scripts the font actually covers.
- **Native Viewer Toggle**: A toolbar button to open the browser's built-in `view-source:` viewer (same tab, or new tab with middle/Ctrl/Cmd-click).
- **Smart Fallback**: Detects restricted domains (like the Chrome Web Store) and falls back gracefully to the browser's native source viewer.
- **Localized**: Available in 9 languages (English, French, Spanish, German, Italian, Japanese, Simplified Chinese, and Brazilian/European Portuguese).
- **Cross-Platform**: Compatible with Google Chrome, Mozilla Firefox, and Microsoft Edge (all Manifest V3).

## Installation

### Firefox

Visit the [Firefox Add-ons](https://addons.mozilla.org/fr/firefox/addon/source-code-viewer/) page.

### Chrome

Visit the [Chrome Web Store](https://chromewebstore.google.com/detail/source-code-viewer/ninadapabgjafeobaoomggobomaogcdi) page.

### Edge

Visit the [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/hkidmldoeanehjofncoejjomlpcbimao) page.

## Reusable Packages

- [`packages/extension-rating-prompt`](packages/extension-rating-prompt/README.md): Framework-agnostic Shadow DOM rating prompt and store-review link manager (usable across Chrome, Firefox, and Edge extensions without WXT or Vue dependencies).

## Development

Requires Node.js ≥ 24 and pnpm ≥ 11 (see `packageManager` in `package.json`).

```bash
pnpm install        # install dependencies
pnpm dev            # run in dev mode (Chrome); pnpm dev:firefox for Firefox
pnpm build          # build both chrome-mv3 and firefox-mv3 into .output/
pnpm zip            # produce the store zips (+ sources.zip)
```

Other useful scripts:

```bash
pnpm compile        # type-check (vue-tsc)
pnpm lint           # ESLint (type-aware)
pnpm lint:css       # Stylelint
pnpm format         # Prettier
```

## License

Copyright (C) 2026 Nicolas Dos Santos

This project is licensed under the **GNU General Public License v3.0 (or later)**: see the [LICENSE](LICENSE) file for details.
