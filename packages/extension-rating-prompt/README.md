# extension-rating-prompt

A zero-dependency, framework-agnostic rating prompt and store-review link manager for WebExtensions (Manifest V2 & V3).

It separates pure eligibility/persistence logic from a Shadow DOM Custom Element UI so you can drop it into **any** browser extension — Vue 3, React, Monaco/VS Code webviews, Vanilla TypeScript, dedicated extension pages, popups, side panels, or content scripts — with zero CSS collisions and no framework lock-in.

## Features

- **Framework-agnostic & WXT-independent**: Pure TypeScript core + native Shadow DOM Custom Element (`<extension-rating-prompt>`).
- **Non-intrusive eligibility engine**: Triggers when **either** `minDaysSinceInstall` days have elapsed **or** `minUsageCount` effective usages are reached (defaults: `7` days or `10` usages).
- **Snooze & permanent dismiss**:
  - **Later** button reminds after `snoozeDays` days or `snoozeUsageCount` new usages, up to `maxSnoozes` times (defaults: `7` days / `10` usages / `2` snoozes). On the final reminder, the _Later_ button is automatically hidden.
  - **Close (`×`)** permanently dismisses the prompt.
  - **Rate** opens the store review page and permanently marks the extension as rated.
- **Cross-tab synchronization**: Listens to `storage.onChanged` so acting in one tab immediately hides the prompt in all other open tabs.
- **Resilient storage**: Prefers `browser.storage.sync` (when available) with automatic fallback to `browser.storage.local` and an in-memory fallback for non-extension test environments.
- **Multi-store URL resolution**: Built-in support for Chrome Web Store, Firefox Add-ons (AMO), and Microsoft Edge Add-ons, plus custom `https://` URLs. If no store is configured for the active browser target, the prompt stays disabled.
- **Theming via CSS Custom Properties**: Full dark/light customization piercing Shadow DOM cleanly.

## Installation / Reusing in Another Repo

You can copy `packages/extension-rating-prompt` directly into another repository (for example via `pnpm-workspace.yaml`) or install it as a local/workspace package:

```json
{
  "dependencies": {
    "extension-rating-prompt": "workspace:*"
  }
}
```

Or copy the `src/` directory directly into your extension's source tree — it has **zero runtime dependencies**.

## Usage Examples

### 1. Dedicated Extension Page / Iframe / Monaco Editor (`floating`)

Ideal for full-page extensions (e.g. viewers, editors using `monaco-vscode-api`, side panels):

```ts
import { createRatingPromptController, mountRatingPrompt } from 'extension-rating-prompt';

const controller = createRatingPromptController({
  browser: import.meta.env.BROWSER, // e.g. 'chrome' | 'firefox' | 'edge'
  stores: {
    chrome: 'your-chrome-extension-id',
    firefox: 'your-amo-slug',
    edge: 'your-edge-addon-id',
  },
  storageKey: 'my-ext:rating-prompt',
  minDaysSinceInstall: 7,
  minUsageCount: 10,
  snoozeDays: 7,
  snoozeUsageCount: 10,
  maxSnoozes: 2,
});

const prompt = mountRatingPrompt({
  controller,
  layout: 'floating',
  position: 'bottom-right',
  delayMs: 1500,
  labels: {
    title: 'Enjoying My Extension?',
    message: 'Your rating helps others discover it on the store.',
    rateButton: 'Rate extension',
    laterButton: 'Later',
    dismissAriaLabel: 'Do not ask again',
  },
});

// Call once per successful session / meaningful user action:
await prompt.recordUsageAndSchedule();
```

### 2. Extension Popup (`banner`)

Browser action popups are narrow (typically 300–450 px wide). Use `layout: 'banner'` and mount inside a dedicated container at the bottom or top of your popup:

```ts
const prompt = mountRatingPrompt({
  controller,
  target: document.getElementById('rating-banner-slot')!,
  layout: 'banner',
  delayMs: 300,
});

await prompt.recordUsageAndSchedule();
```

### 3. Content-Script-Only Extension

Because `<extension-rating-prompt>` renders inside an isolated Shadow DOM, host page CSS cannot break it and its styles cannot leak out. In a content script, `browser.tabs` is unavailable, so provide an `openUrl` handler that delegates tab creation to your background script:

```ts
const controller = createRatingPromptController({
  browser: 'chrome',
  stores: { chrome: 'your-chrome-extension-id' },
  openUrl: (url) => chrome.runtime.sendMessage({ type: 'OPEN_EXTERNAL_URL', url }),
});

const prompt = mountRatingPrompt({
  controller,
  layout: 'floating',
  position: 'bottom-right',
});

// Call only when the user actively uses your extension feature on the page:
await prompt.recordUsageAndSchedule();
```

### 4. Permanent "Leave a Review" Link in Settings / Options

```ts
import { createRatingPromptController, resolveStoreReviewUrl } from 'extension-rating-prompt';

const storeUrl = resolveStoreReviewUrl(import.meta.env.BROWSER, stores);

if (storeUrl) {
  // Show the button in your settings UI, and on click:
  const controller = createRatingPromptController({ browser: import.meta.env.BROWSER, stores });
  await controller.openStoreAndMarkRated();
  controller.destroy();
}
```

### 5. Using with WXT (`wxt/browser`)

Under WXT (`imports: false`), `browser` is imported from `'wxt/browser'` rather than assumed on `globalThis`. Pass `browser.storage` to `createWebExtStorageAdapter(browser.storage)` and `openUrl`:

```ts
import { browser } from 'wxt/browser';
import { createRatingPromptController, createWebExtStorageAdapter } from 'extension-rating-prompt';

const controller = createRatingPromptController({
  browser: import.meta.env.BROWSER,
  stores,
  storage: createWebExtStorageAdapter(browser.storage),
  openUrl: async (url) => {
    await browser.tabs.create({ url });
  },
});
```

## Store URL Formats

`resolveStoreReviewUrl(browser, stores)` builds URLs from store identifiers, or accepts full `https://` URLs directly:

| Browser   | Expected Identifier                                                             | Generated Review URL                                                |
| :-------- | :------------------------------------------------------------------------------ | :------------------------------------------------------------------ |
| `chrome`  | Chrome Web Store Item ID                                                        | `https://chromewebstore.google.com/detail/<id>/reviews`             |
| `firefox` | AMO Add-on Slug                                                                 | `https://addons.mozilla.org/firefox/addon/<slug>/reviews/`          |
| `edge`    | Edge Add-ons Store ID (from the store URL, not the Partner Center Product UUID) | `https://microsoftedge.microsoft.com/addons/detail/<addonId>`       |
| Any other | Full `https://...` URL                                                          | Returned unchanged; non-URL strings return `null` (prompt disabled) |

## CSS Custom Properties (Theming)

All properties can be set on `:root`, a parent container, or `extension-rating-prompt` directly:

| Variable                     | Default                                                                        | Description                    |
| :--------------------------- | :----------------------------------------------------------------------------- | :----------------------------- |
| `--ext-rating-bg`            | `#1e1e1e`                                                                      | Card background                |
| `--ext-rating-fg`            | `#e5e7eb`                                                                      | Title and primary text color   |
| `--ext-rating-muted`         | `#9ca3af`                                                                      | Subtitle and close icon color  |
| `--ext-rating-border`        | `#3f3f46`                                                                      | Card border color              |
| `--ext-rating-shadow`        | `0 10px 28px rgb(0 0 0 / 35%)`                                                 | Card box shadow (floating)     |
| `--ext-rating-accent`        | `#0e639c`                                                                      | Primary button background      |
| `--ext-rating-accent-hover`  | `#1177bb`                                                                      | Primary button hover color     |
| `--ext-rating-accent-fg`     | `#ffffff`                                                                      | Primary button text color      |
| `--ext-rating-btn-bg`        | `#2d2d30`                                                                      | Secondary button background    |
| `--ext-rating-btn-bg-hover`  | `#3e3e42`                                                                      | Secondary button hover         |
| `--ext-rating-btn-fg`        | `#e5e7eb`                                                                      | Secondary button text color    |
| `--ext-rating-btn-border`    | `#52525b`                                                                      | Secondary button border        |
| `--ext-rating-star`          | `#f59e0b`                                                                      | Star icon color                |
| `--ext-rating-offset-bottom` | `16px`                                                                         | Bottom offset in floating mode |
| `--ext-rating-offset-right`  | `16px`                                                                         | Right offset in floating mode  |
| `--ext-rating-offset-left`   | `16px`                                                                         | Left offset in floating mode   |
| `--ext-rating-offset-top`    | `16px`                                                                         | Top offset in floating mode    |
| `--ext-rating-z-index`       | `2147483640`                                                                   | Stacking order (floating)      |
| `--ext-rating-font-family`   | `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` | Font stack                     |

## Storage Behavior

`createWebExtStorageAdapter()` uses `storage.sync` as primary storage and falls back to `storage.local` if `sync` is unavailable, disabled, or rejects. When both exist, the state with the most recent `updatedAt` timestamp wins. Once the user rates or dismisses the prompt, `recordUsage()` becomes a no-op with zero further storage writes.
