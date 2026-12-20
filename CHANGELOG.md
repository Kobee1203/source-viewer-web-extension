# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [1.16.1] - 2026-12-20

### Changed

- **Localized Store Listing & Metadata Validation**:
  - Switched the extension manifest `name` in `wxt.config.ts` to localized i18n keys (`__MSG_extName__` for Chrome/Edge ≤ 75 chars, `__MSG_extNameFirefox__` for Firefox AMO ≤ 45 chars) across all 9 supported locales (`de`, `en`, `es`, `fr`, `it`, `ja`, `pt_BR`, `pt_PT`, `zh_CN`).
  - Enriched `extDescription` and `store/metadata/*` (`summary.txt`, `description.md`, and `.checksums.json`) across all 9 locales to highlight CodeMirror 6, XML formatting, structural search (`XPath`, `CSS Selectors`, `JSONPath`), web font formats (`woff2`/`woff`/`ttf`/`otf`/`eot`), local files/folders, 45 themes, `Alt+U`, and privacy-first GPL-3.0 open-source positioning.
  - Extended `scripts/check-store-metadata.ts` and `scripts/metadata/validator.ts` (with a shared `localeParser.ts` helper and unit tests in `tests/scripts/metadataValidator.test.ts`) to enforce manifest `extName`, `extNameFirefox`, and `extDescription` length limits in CI.
- **Dependency Updates**:
  - Bumped `eslint` from `10.13.0` to `10.16.0`, `typescript-eslint` from `8.72.2` to `8.74.0` and `@trivago/prettier-plugin-sort-imports` from `6.0.2` to `6.0.3`, and updated the `glob` overrides in `pnpm-workspace.yaml`.
  - Bumped `@uiw/codemirror-theme-xcode` from `4.25.12` to `4.25.14` (#85).
  - Bumped `@uiw/codemirror-theme-abyss` from `4.25.12` to `4.25.14` (#86).
  - Bumped `@uiw/codemirror-theme-tomorrow-night-blue` from `4.25.12` to `4.25.14` (#87).
  - Bumped `@uiw/codemirror-theme-github` from `4.25.12` to `4.25.14` (#88).
  - Bumped `playwright` and `@playwright/test` from `1.64.1` to `1.66.1` (#89).
  - Bumped the transitive dependency `vite` from `8.3.4` to `8.4.4` (#90).
  - Bumped `@uiw/codemirror-theme-okaidia` from `4.25.12` to `4.25.14` (#91).
  - Bumped `@uiw/codemirror-theme-nord` from `4.25.12` to `4.25.14` (#92).
  - Bumped `@uiw/codemirror-theme-material` from `4.25.12` to `4.25.14` (#93).
  - Bumped `eslint-plugin-vue` from `10.12.0` to `10.13.0` (#94).
  - Bumped `@wxt-dev/i18n` from `0.2.8` to `0.2.9` (#95).

### Fixed

- **E2E Test Runner**: Aligned `@playwright/test` with `playwright` so a single `playwright-core` copy is installed. A version mismatch made every E2E spec fail with `test.describe() did not expect to be called here` and `No tests found` (#89).

### Maintenance

- **Dependabot Configuration**: Added a `playwright` group (`playwright` and `@playwright/*`) in `.github/dependabot.yml` so both packages are always updated together in a single pull request (#89).

## [1.16.0] - 2026-12-05

### Added

- **Non-Intrusive Extension Rating Prompt & Store Review Links** (#84):
  - Created a standalone, framework-agnostic workspace package (`packages/extension-rating-prompt`) featuring a pure TypeScript eligibility engine and an isolated Shadow DOM Custom Element (`<extension-rating-prompt>`) supporting `floating` and `banner` layouts.
  - Configured store review URLs for Chrome Web Store, Firefox Add-ons (AMO), and Microsoft Edge Add-ons, automatically hiding the prompt and links when a browser target has no configured store.
  - Implemented non-intrusive trigger thresholds (7 days since first usage or 10 effective usages, capped at 1 usage per viewer session after successful code or font rendering), up to 2 snooze reminders (_Later_), permanent dismiss (`×`) and rated states, `browser.storage.sync` persistence with `browser.storage.local` fallback, and cross-tab synchronization via `storage.onChanged`.
  - Integrated the floating prompt into the viewer (`viewer.html` standalone and in-place iframe) and added a permanent _Leave a review_ action in both `SettingsDialog` and the Options page.
  - Added localized strings across all 9 supported locales (`de`, `en`, `es`, `fr`, `it`, `ja`, `pt_BR`, `pt_PT`, `zh_CN`), unit/integration tests, and documentation (`packages/extension-rating-prompt/README.md`, `README.md`, `docs/agents/architecture.md`).

### Changed

- **Dependency Updates**:
  - Bumped `typescript-eslint` from `8.72.0` to `8.72.2` (#73).
  - Bumped `stylelint-config-recess-order` from `7.8.2` to `7.10.0` (#74).
  - Bumped `vue-tsc` from `3.3.13` to `3.3.14` (#75).
  - Bumped `vue-codemirror6` from `1.7.0` to `1.8.0` (#76).
  - Bumped `@lucide/vue` from `1.63.0` to `1.72.0` (#77).
  - Bumped `@uiw/codemirror-theme-abcdef` from `4.25.12` to `4.25.13` (#78).
  - Bumped `@codemirror/view` from `6.43.15` to `6.44.2` (#79).
  - Bumped `@uiw/codemirror-theme-tokyo-night-day` from `4.25.12` to `4.25.14` (#80).
  - Bumped `@uiw/codemirror-theme-eclipse` from `4.25.12` to `4.25.14` (#81).
  - Bumped `@uiw/codemirror-theme-monokai-dimmed` from `4.25.12` to `4.25.14` (#82).
  - Bumped `cross-spawn` from `7.0.6` to `7.1.2` and `node-forge` from `1.4.3` to `1.4.4` (#83).

## [1.15.0] - 2026-11-11

### Added

- **Dependabot Configuration**:
  - Configured Dependabot (`.github/dependabot.yml`) for weekly automated dependency updates for pnpm via the `npm` package ecosystem.

- **Store Promo Assets**:
  - Added vector `icon.svg` and a promo image generation script with HTML templates for marketing marquee images.
  - Updated store screenshots and demo video.

### Changed

- **Unified Reference URL Parsing**:
  - Extracted shared `referenceUrl` utility (`src/utils/referenceUrl.ts`) for reference extraction and URL resolution, centralizing parsing logic across the CodeMirror linkify plugin (`src/utils/cm-linkify.ts`) and Reference Sidebar extractor (`src/utils/extractReferences.ts`).
  - Added dedicated unit test suites for `referenceUrl` and `extractReferences`.
- **Dependency Updates**:
  - Bumped `typescript-eslint` from `8.71.0` to `8.71.2` (#45).
  - Bumped `prettier` from `3.9.9` to `3.9.10` (#46).
  - Bumped `web-ext` from `10.7.0` to `10.8.0` (#48).
  - Bumped `@playwright/test` and `playwright` from `1.63.0` to `1.64.1` (#47).
  - Bumped `vue` from `3.5.43` to `3.5.44` (#50).
  - Bumped `happy-dom` from `20.14.5` to `21.0.3` (#51).
  - Bumped `@codemirror/view` from `6.43.13` to `6.43.14` (#53).
  - Bumped `vitest` from `5.0.3` to `5.0.5` (#52).
  - Bumped `typescript` from `5.9.3` to `6.0.3` (#54).
  - Bumped `xpath` from `0.0.34` to `0.0.35` (#55).
  - Bumped `@lucide/vue` from `1.52.0` to `1.59.0` (#57).
  - Bumped `vue-tsc` from `3.3.12` to `3.3.13` (#58).
  - Bumped `jsonpath-plus` from `10.4.0` to `11.2.1` (#56).
  - Bumped `eslint` from `10.12.0` to `10.13.0`.
  - Bumped `@codemirror/view` to `6.43.15`, `@lucide/vue` to `1.63.0`, `jsonpath-plus` to `11.2.2`, `xpath` to `0.0.36`, `happy-dom` to `21.0.4`, `typescript-eslint` to `8.72.0`, `eslint-plugin-vue` to `10.12.0`, `stylelint-config-recess-order` to `7.8.2`, `wxt` to `0.21.5` and `glob` (#59–#71).

### Fixed

- **In-Place XML Rendering**: Serialize the XML DOM and strip injected nodes in `hostSource` so XML documents render correctly in-place (#72).

### Security

- **CodeQL Alert Remediations & URL Scheme Hardening**:
  - Hardened reference URL scheme validation in `parseReferenceUrl` to reject `vbscript:` and `data:` protocols case-insensitively alongside `javascript:`, resolving CodeQL `js/incomplete-url-scheme-check` alerts.
  - Added explicit least-privilege `contents: read` permissions to the GitHub Actions validation workflow (`.github/workflows/validate.yml`), resolving CodeQL `actions/missing-workflow-permissions` alert.

## [1.14.0] - 2026-10-18

### Added

- **Keyboard Shortcut via Commands API** (#34):
  - Added the `view-source` command in `manifest.json` with a suggested default shortcut of `Alt+U` across Windows, Linux, and macOS.
  - Implemented a `browser.commands.onCommand` listener in the background service worker that resolves the active tab and opens Source Viewer directly without any intermediate redirection flicker.
  - Added localized command descriptions across all 9 supported locales (`de`, `en`, `es`, `fr`, `it`, `ja`, `pt_BR`, `pt_PT`, `zh_CN`).
  - Supports user customization and rebinding via the browser's native extension shortcut management page (`chrome://extensions/shortcuts` or `about:addons`).
- **Debounce & Reentrancy Guard for Viewer Opening Actions** (#33):
  - Implemented a reusable, self-cleaning hybrid reentrancy and cooldown guard (`createReentrancyGuard`) to prevent duplicate viewer instances when actions are triggered concurrently or rapidly in succession (e.g. rapid double-clicking on toolbar icons, context menu clicks, or keyboard shortcut autorepeat).
  - Encapsulated `openSourceViewer` in the background service worker with active in-flight locks and a 400ms cooldown window.
  - Scoped action locks using discriminant keys (`getViewerActionKey`) indexed by tab ID (`tab:<id>`), link target URL (`link:<url>`), or global fallback.
  - Added full test coverage including 10 unit tests and 4 integration tests verifying duplicate dropping during in-flight capture, rapid successive clicks, multi-tab concurrency, and post-cooldown re-enablement.
- **Testing Guidelines & Conventions Documentation**:
  - Added `docs/agents/testing.md` outlining the test hierarchy (Unit, Integration, E2E), Vitest global mock lifecycle (`clearMocks: true`), asynchronous event testing patterns (`vi.waitFor`, `void`), and Red-to-Green bug verification.
  - Updated `docs/agents/coding-guidelines.md` with guidelines forbidding redundant defensive calls and linked testing conventions in `AGENTS.md`.

## [1.13.0] - 2026-10-08

### Added

- **Embedded OpenType (EOT) Font Support** (#42):
  - Added preview and rendering support for legacy `.eot` fonts in the Font Viewer.
  - Integrated `mtx-decompressor` to decompress and convert EOT fonts to TrueType (`.ttf`) in-memory, enabling the browser `FontFace` API to load and render EOT files across remote URLs, local file buffers, and directory projects.
  - Added automated format detection via `isEot` validating magic byte signatures (`0x504C`) and header versions.

### Changed

- **Build Optimization & Static Imports** (#41):
  - Resolved ineffective dynamic imports in `CustomSearchPanel.vue` by switching to static imports for `@codemirror/search` navigation functions (`findNext`, `findPrevious`).
  - Optimized reference scanning in `useReferenceSidebar.ts` to extract resource links directly from raw response text, eliminating redundant formatting passes and dynamic imports of `@/utils/beautify`.
  - Adjusted Vite `chunkSizeWarningLimit` to 1000 kB in `wxt.config.ts` to avoid build warnings on large parser chunks.
- **TypeScript Strictness & Type Safety**:
  - Enforced strict `noUncheckedIndexedAccess` across the workspace and hardened all indexed array and object accesses against `undefined`.
  - Added `/// <reference lib="dom.asynciterable" />` to `src/composables/useLocalDirectory.ts`, removing custom `lib` compiler option overrides from `tsconfig.json`.
- **Test Suite Hygiene & Performance**:
  - Configured global mock cleanup and restoration (`clearMocks`, `restoreMocks`, `unstubGlobals`, `unstubEnvs`) in `vitest.config.ts`, eliminating repetitive teardown boilerplate across test suites.
  - Standardized fetch test spies using `vi.spyOn(window, 'fetch')`.
  - Configured the `vmThreads` test pool in Vitest to optimize test execution in the Happy DOM environment.
- **Chrome Web Store API v2 Migration**:
  - Migrated automated store deployment in `.github/workflows/release.yml` and release documentation to Chrome Web Store API v2 using Google Cloud Service Account credentials (`CHROME_PUBLISHER_ID`, `CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL`, `CHROME_SERVICE_ACCOUNT_PRIVATE_KEY`), replacing legacy OAuth 2.0 user tokens.
- **Dependency Updates & Deduplication**:
  - Deduplicated CodeMirror packages and updated project dependencies.
  - Pinned `jsonpath-plus` to `10.4.0`, updated `typescript` to `5.9.3`, and added `web-ext` `10.7.0`.

## [1.12.0] - 2026-10-04

### Added

- **Unified Multi-View Font & Code Viewer** (#39):
  - **Single Viewer Application**: Unified the Font Viewer into `viewer.html` alongside `CodeView`, rendering fonts dynamically via `FontView` based on resource type ('code' | 'font') and eliminating the separate `fontviewer.html` entrypoint.
  - **Font Fetching & Binary Pipeline**: Added `fontFetchStrategy` for remote fonts and enabled binary ArrayBuffer decoding across local files, directory loading, and session snapshots.
  - **Dynamic Toolbar & Status Bar**: Adaptive controls that adjust based on active resource type, including a "Copy URL" button in font mode with transient checkmark visual feedback.
  - **Local Directory Font Exploration**: Font files within loaded local directories can be opened, inspected, and navigated directly from the Reference Sidebar tree.
- **Unified Tab Source Capture & Live Refresh**:
  - **Force-Cache Capture**: Implemented tab source capture that fetches unmodified source code directly from browser cache via background scripts before falling back to DOM snapshots.
  - **Live Tab Refresh**: Added a source refresh mechanism (`requestRefreshTabSource`) allowing the viewer to re-capture updated content directly from the active host tab.
  - **Contextual Status Badges**: Added visual indicators in the status bar for DOM extraction fallbacks, closed source tabs, and local snapshot restores.
- **Local Directory Projects & Virtual File System Navigation**:
  - **Directory Loading**: Added support for opening entire local folders via the directory picker or drag-and-drop.
  - **Interactive Directory Tree**: Dynamically builds the Reference Sidebar's Virtual File System (VFS) tree from loaded directories, with automatic entrypoint resolution (`index.html`, `sample.html`).
  - **In-Place File Link Resolution**: Intercepts cross-reference links in the code viewer and sidebar shortcuts to seamlessly navigate between local files in the active directory project.
  - **Project Session Persistence**: Persists loaded directory files and active paths in IndexedDB, automatically restoring local projects on reload when no URL parameter is present.
- **Configurable Context Menu Item** (#36):
  - Added an option in extension preferences and the viewer settings modal to toggle the "View source with Source Viewer" entry in the browser's right-click context menu.

### Changed

- **Viewer Architecture Modularization**:
  - **Composables Extraction**: Decomposed the monolithic `src/entrypoints/viewer/App.vue` into focused composables (`useViewerDragAndDrop`, `useViewerProjectActions`, `useViewerNavigationResolver`, `useViewerSidebarSync`), reducing `App.vue` script lines by 75%.
  - **Consolidated Component Props**: Unified 17 separate props on `Toolbar.vue` and 8 on `StatusBar.vue` into a single, strictly typed `:source` prop.
  - **Dead Code Purge**: Cleaned up obsolete legacy props and redundant fallbacks across viewer components, adhering to the updated coding guidelines against speculative backward compatibility.
- **Composable Testing Modernization**:
  - Standardized all composable tests using a `withSetup` helper (`tests/helpers/withSetup.ts`), eliminating test-specific shims (e.g. `if (getCurrentInstance())`) from production code.
- **Agent Coding Guidelines**:
  - Added Section 6 to `docs/agents/coding-guidelines.md` forbidding dead code, unused reactive state, and speculative backward-compatibility shims on internal components.
  - Added Section 7 detailing DRY architecture and the KISS principle of inspecting template context before duplicating state.
  - Added Section 8 enforcing separation of concerns and prohibiting test-specific guards in production code.

### Fixed

- **Font Links Navigation in Code Viewer** (#39): Removed improper in-place link click interception so clicking font URLs in CodeMirror opens the font in a new tab (`target="_blank"`), consistent with other file types.
- **In-Place JSON and MIME Formatting** (#39): Propagated document `contentType` from `inplace-viewer.content.ts` to `inplaceLocalStrategy.ts`, fixing an issue where direct navigations to JSON API endpoints without a `.json` extension were incorrectly treated as unformatted HTML.
- **Firefox Local File Scheme In-Place Viewing**: Allowed in-place iframe injection for local `file://` scheme on Firefox.
- **Tab Source Capture Error Handling**: Handled restricted browser tabs and scripting failures gracefully without crashing the viewer.

## [1.11.0] - 2026-09-20

### Added

- **Local Files Support (`file://` Protocol & Drag-and-Drop)** (#29):
  - **Local File Scheme Support**: Added support for inspecting local files (`file:///`) across all supported formats (HTML, CSS, JS, JSON, XML).
  - **In-Place DOM Extraction for Chromium MV3**: Chromium Manifest V3 service workers cannot fetch `file://` resources. In-place viewing on local files extracts source code directly from the host DOM via a dedicated content script and transfers it securely to the viewer via `postMessage`.
  - **Reference Sidebar VFS Tree for Local Projects**: Local file links and subresources are automatically resolved and grouped under a dedicated `local` domain folder in the Reference Sidebar, allowing full site tree exploration for local projects.
  - **Drag-and-Drop & File Picker**: Added a dedicated drop zone in the viewer and window-wide drag-and-drop support, alongside a file browser button supporting the modern File System Access API (`showOpenFilePicker`) with live reload (`reloadLocalFile()`) and `<input type="file">` fallback.
  - **Snapshot Persistence Across Reloads**: In-memory snapshots of dropped files are persisted in `sessionStorage` with a status bar badge (`In-memory snapshot`), preventing data loss upon page refresh (F5 / Cmd+R).
  - **Permission Guidance**: Added an onboarding guidance card with step-by-step instructions and a fallback drop zone when file URL access is not yet enabled in Chromium extension settings.
- **Microsoft Edge Support**: Added Microsoft Edge target across development, build, and packaging scripts (`pnpm dev:edge`, `pnpm build`, `pnpm zip`).
- **Store Listing Automation & Metadata**:
  - **Multi-Language Store Metadata**: Added comprehensive, localized store listings across 9 languages (`.store/metadata.json`) covering titles, summaries, descriptions, keywords, and store categories.
  - **Automated Store Screenshots**: Added Playwright automation (`pnpm screenshots`, `pnpm screenshots:all`) to capture high-DPI screenshots in both light and dark themes across feature views.
  - **Automated Promotional Demo Video**: Added Playwright and ffmpeg automation (`pnpm demo:video`) to record high-definition showcase videos with virtual cursor movements, typing animations, and HUD feature callouts.
  - **Metadata Validation & Sync Tooling**: Added scripts to validate store text length constraints (`pnpm metadata:check`) and synchronize descriptions (`pnpm metadata:sync`).
- **Automated Release Pipeline (CI/CD)**:
  - **Automated Release Workflow**: Added GitHub Actions workflow (`release.yml`) to automatically package extensions, extract changelog release notes with comparative GitHub diff links, publish GitHub Releases, and submit packages to Chrome Web Store, Firefox AMO (including automated source code archives), and Microsoft Edge Add-ons via `wxt submit`.
  - **Dry-Run Mode**: Added manual dispatch input (`dryRun`) allowing verification of build packaging and submission logic without publishing releases or store submissions.
  - **Enhanced CI Validation**: Updated `validate.yml` to validate store metadata and multi-browser compilation (Chrome, Firefox, Edge) on pull requests and commits.

### Changed

- **Modular Source Fetching Architecture & Test Suite** (#32):
  - **Strategy Pattern Modularization**: Refactored the monolithic `useSourceFetch` composable into an isolated strategy pattern under `src/composables/source/` (`remoteFetchStrategy`, `inplaceLocalStrategy`, `directLocalStrategy`, `sessionSnapshotStrategy`, `fileObjectStrategy`) coordinated by a functional resolver.
  - **Navigation & URL Decoupling**: Extracted browser history synchronization and query parameter management (`url`, `root`, `fileAccess`) into a dedicated `useViewerNavigation` composable.
  - **Automated Unit Testing with Vitest**: Introduced Vitest and Happy DOM with a dedicated test runner suite (24 unit tests) covering all strategies, resolution logic, and reactive states.
  - **CI Pipeline Integration**: Integrated automated test execution (`pnpm test`) into GitHub Actions validation workflows.
- **Codebase Minification**: Enabled default Vite/esbuild minification in extension production builds, reducing package archive sizes by over 30%.
- **Typography & Punctuation Standardization**: Standardized punctuation across the entire repository (code, documentation, store metadata), replacing em-dashes and en-dashes with standard typography.

## [1.10.0] - 2026-09-10

### Added

- **Reference Sidebar & Site Tree**: A collapsible left sidebar in the Source Viewer displays an interactive virtual file system (VFS) tree of all resources referenced in the viewed source file (scripts, stylesheets, fonts, XML, JSON).
  - **Hierarchical Site Tree**: Internal references are organized into an expandable root-domain folder with subdirectories reflecting the site's path structure. External references are neatly grouped under their respective domain folders.
  - **Direct Dependencies & Shortcut Navigation**: Explored source files display an expandable chevron listing their direct references underneath with distinct shortcut badges. Clicking a shortcut navigates to the file, automatically expands any collapsed parent folders in the tree to reveal the canonical file, and smoothly scrolls to it with a pulse highlight animation.
  - **Dynamic In-Page Navigation & Exploration**: Clicking files loads them in the viewer and injects their discovered references into the site tree.
  - **Font Routing**: Web fonts open directly in the dedicated Font Viewer in a separate tab.
  - **State Preservation Across Reloads**: The initial site tree is preserved across page reloads and internal navigation via root URL tracking (`?url=...&root=...`).
  - **Resizable Sidebar**: The panel can be resized horizontally via a drag handle on its right edge.
- **Viewer Tab Favicon**: Added favicon to the Source Code Viewer, Font Viewer, and in-place viewer tabs so they are easily identifiable among open browser tabs (#20).
- **Improved Download Filenames**: Downloaded source files now derive meaningful names from the original page's `<title>` (formatted as `"{title} - {hostname}.html"`) when the URL path lacks a specific filename, replacing generic `download.html` names with sanitized, safe titles (#20).
- **Toolbar Copy Split Button**: Added a split-button dropdown in the toolbar allowing one-click copying of the formatted source code (default action), raw unformatted source code, or the source URL, with visual "Copied!" feedback (#20).
- **Dedicated "View Source" Context Menu**: Right-clicking any webpage, frame, link, or selection now offers a _"View source with Source Viewer"_ action in the browser context menu, opening the viewer directly without routing through the browser's native `view-source:` navigation and completely bypassing redirection flicker (#20).
- **Configurable Opening Mode**: Added an "Open source viewer in" preference allowing users to choose whether to open the viewer in a **New tab** (default) or **Current tab (In-place)** (#20).
  - Both the browser toolbar action icon and the new context menu entry respect this setting.
  - Configurable directly from a new Settings button in the viewer toolbar (via a dedicated modal dialog) and from a standalone Options page opened in a dedicated browser tab.
- **In-Place Viewer Dismissal**: Added a "Close" button to the toolbar when running in-place inside an iframe over an active webpage, allowing users to dismiss the viewer overlay and resume browsing the host page without reloading (#20).

### Fixed

- **Keyboard Navigation in Code Viewer**: Arrow keys (`↑`, `↓`, `←`, `→`) and page keys (`PgUp`, `PgDn`) were not scrolling the code viewer on initial load or after clicking into the code due to a focus trap on the non-scrollable root element. Focus is now assigned directly to CodeMirror's scroller, and the browser focus ring is suppressed.
- **Visual Flicker During Viewer Loading**: Eliminated white flashes and intermediate layout/styling transitions when opening source files (#20):
  - Injected `:root { visibility: hidden !important; overflow: hidden !important; }` immediately on sandboxed CSP pages (e.g. `raw.githubusercontent.com`) prior to redirecting to the viewer, avoiding unformatted raw text flashes.
  - Synchronously initialized user preferences from `window.localStorage` so Vue and the loading screen never temporarily render with light-mode defaults when a dark theme is selected.
  - Injected a synchronous script and critical inline CSS in `viewer/index.html` to paint the canvas with the matching theme background (`--app-bg`) on the very first frame before JavaScript bundles execute, eliminating OS media query mismatches.
  - Delayed mounting CodeMirror until the initial theme extension has finished loading asynchronously, avoiding intermediate renders of unstyled text or default syntax coloring.

## [1.9.0] - 2026-08-31

### Added

- **Font Size Selector**: A new dropdown in the toolbar allows you to adjust the code viewer's font size (from 8px up to 72px). The selection is saved and applied persistently across files, with an option to revert to the theme's default size.
- **Structural Search Modes**: The search panel now supports advanced structural search engines: **XPath** (for HTML/XML), **CSS Selectors** (for HTML/XML), and **JSONPath** (for JSON).
  - **Search Help Modal**: A new help icon in the search panel provides official documentation links and concrete, localized query examples for each structural search mode.

### Changed

- **Codebase Standardization**: Enforced strict `import type` policies via ESLint and automated import sorting/grouping via Prettier (`@trivago/prettier-plugin-sort-imports`).

### Fixed

- **In-Place Viewer on CSP-Sandboxed Pages**: Navigating directly to a raw CSS/JS/JSON/XML file served with a `Content-Security-Policy: sandbox` header (e.g. `raw.githubusercontent.com`) left a blank page: the injected in-place iframe inherited the page's sandbox and couldn't run the viewer's scripts. Such pages are now detected (opaque document origin) and opened as a full-tab navigation to the viewer instead.

## [1.8.0] - 2006-08-20

### Added

- **Writing System Selector**: The font viewer's preview now offers a **writing system** dropdown listing only the scripts the loaded font actually covers (detected via the existing canvas coverage probe: no font parsing or extra network). Picking a script fills the preview with a native sample sentence for it. Covers Latin, Greek, Cyrillic, Armenian, Hebrew, Arabic, Devanagari, Thai, Ethiopic, Japanese, Chinese, and Korean. The dropdown is hidden when a single script is detected.
- **Download Button**: A toolbar button downloads the formatted source you're viewing. The filename follows the server's `Content-Disposition`, the URL's own filename, or a `download.<ext>` default. A downloaded **HTML** page gets a `<base>` pointing at the original URL so it still renders (styles, images, scripts) when opened locally, and a downloaded **CSS** file has its relative `url(...)`/`@import` references rewritten to absolute so it keeps finding its fonts and images. (Cross-origin webfonts that the server doesn't expose via CORS won't render from a local file: a fully self-contained download is planned for later.)
- **Search in Source**: `Cmd`/`Ctrl`+`F` (or the toolbar search button) now searches the whole source, not just the part rendered in the viewport. Matches are highlighted and scrolled into view as you type, with next/previous, match-case, whole-word, and regular-expression options. The search bar is localized in all languages.

### Changed

- **Locale-Aware Preview Text**: The initial preview text now follows the browser's UI language, derived from its ISO 15924 script (e.g. Japanese, Chinese, or Cyrillic instead of a Latin pangram). This replaces the previous per-locale sample string with a single source of truth shared with the writing-system selector, so the initial text and the "Latin" menu entry no longer diverge.
- **Direct Source Links**: Links to CSS/JS/JSON/XML files in the source now point at the real file URL (still shown in place by the extension when navigated to) instead of an encoded `viewer.html` link, so the address bar keeps a clean, copy-able URL. HTML links still open through the viewer to show their source.

### Fixed

- **Source Text Encoding**: Pages that declare their charset only in an HTML `<meta>` tag or via a malformed `Content-Type` header were decoded as UTF-8 and showed replacement characters (`�`) on accented or non-Latin text (e.g. `développeurs`). The source is now decoded using the charset from the HTTP header (parsed leniently), falling back to the `<meta>` declaration, then UTF-8. The page-weight status also reflects the true transferred size.

## [1.7.0] - 2026-07-24

### Added

- **Font Viewer**: Navigating directly to a font URL (`woff2`/`woff`/`ttf`/`otf`) now opens a dedicated font viewer with a live preview (editable sample text, adjustable size, bold/italic toggles, and a light/dark background switch) alongside font details (source, format, file size, HTTP status).
- **Glyph Grid**: A **Glyphs** view lists the characters the font actually renders. Hover a cell to see its `U+XXXX` code point, click to copy the character.
- **HTTP Status in Status Bar**: The status bar now surfaces the response's HTTP status.

### Changed

- **Theme-Aware Link Hover**: The link hover color now adapts to the theme type (light or dark).

### Fixed

- **Error Response Bodies**: The response body is now shown on an HTTP error status when the server returns one.
- **Authenticated Requests**: Credentials are now included in the fetch request, so pages behind a session cookie load correctly.
- **Empty Glyph Grid on Firefox**: The glyph-coverage probe canvas is now attached to the document: Firefox only exposes a `FontFace`-loaded font to a canvas connected to the DOM, so the grid no longer renders empty.
- **Firefox Store Name**: Shortened the Firefox extension name to comply with AMO's 45-character limit.

## [1.6.1] - 2026-07-22

### Changed

- **Store Listing**: Renamed the extension to "Source Code Viewer - HTML, CSS, JS, JSON & XML Formatter" and reworded the store summary across all locales to mention the supported languages (HTML, CSS, JavaScript, JSON, XML) and formatting, improving discoverability. No functional changes.

## [1.6.0] - 2026-07-20

### Changed

- **Syntax Highlighting Engine**: Migrated the viewer from PrismJS to **CodeMirror 6** for rendering and highlighting (read-only). Source is still formatted with `js-beautify`; CodeMirror now handles display, line numbers, word wrap, and code folding.
- **Themes**: Replaced the 8 bundled Prism themes with the full CodeMirror theme set (`@uiw/codemirror-theme-*`) (**45 themes**), with `default` mapped to _Basic Light_.\
  ⚠️ **Theme ids changed, so a previously selected theme resets to the default and must be re-picked once.**
- **On-Demand Loading**: Themes and language grammars are now code-split and loaded on demand (only the selected theme and the current file's language are fetched from the packaged extension, without network, and parsed), keeping them out of the initial viewer bundle.

## [1.5.0] - 2026-07-18

### Added

- **In-Place Auto-Open**: Navigating directly to a raw `.css`/`.js`/`.json`/`.xml` URL now renders the formatted viewer in place (as a full-viewport iframe embedding the viewer page over the original page) instead of redirecting the tab. The address bar keeps the original URL and the browser back button works in a single hop. (Firefox's built-in JSON viewer, when enabled via `devtools.jsonview.enabled`, still intercepts direct `.json` navigations before the extension can run.)
- **JSON Support**: Added JSON syntax highlighting and formatting (with a safe fallback for invalid JSON), plus content-type-aware file detection: the response's real MIME type now takes precedence over the URL extension (handles extensionless URLs such as `fonts.googleapis.com/css2?…`).
- **Type-Aware Link Routing**: Links in the viewer are now routed by the target's type: image URLs (`.png`, `.svg`, …) open in the browser to render natively, while source files reopen in the code viewer. Clickable URLs now also cover CSS `url(…)` values and the HTML `content` attribute (e.g. `og:image`), the latter only when it holds an absolute URL.

### Fixed

- **Theme Stylesheet URL**: Theme stylesheets are now resolved via `browser.runtime.getURL`, so they load correctly regardless of the page hosting the viewer.
- **Line-Number Alignment**: Line numbers no longer misalign when word wrap is on. The viewer now waits for fonts (`document.fonts.ready`) and a frame (`requestAnimationFrame`) before highlighting, and recomputes line-number row heights whenever word wrap is toggled.

## [1.4.0] - 2026-07-17

### Added

- **Additional Languages**: Added Spanish, German, Italian, Japanese, Simplified Chinese, and Portuguese (Brazilian + European) on top of English and French (9 locales total). The store description is now localized as well.
- **Native Source Viewer Action**: Added a toolbar button to open the current page in the browser's built-in `view-source:` viewer (left click opens in the same tab; middle click or Ctrl/Cmd+click opens in a new tab).

### Changed

- **Build & Codebase Migration**: Migrated the extension to WXT + TypeScript + Vue 3, with behaviour parity. Source is now organized into components, composables, and typed utilities.
- **Toolbar Redesign**: Reworked the toolbar into a coherent icon-button bar: word wrap became an icon toggle (highlighted when active), the theme selector gained a palette icon, and the native-viewer action is a dedicated icon button (using `@lucide/vue`).
- **Localization Overhaul**: Switched to YAML-based, type-safe messages via `@wxt-dev/i18n`; the `_locales/*/messages.json` files are now generated at build time.
- **Developer Tooling**: Added type-aware ESLint, Prettier (`printWidth` 120), and Stylelint; husky + lint-staged pre-commit hooks; a GitHub Actions CI workflow (lint + typecheck + build); and pinned Node 24 and pnpm via `engines`/`packageManager`.

### Fixed

- **Native Viewer Redirects**: The native-viewer action now survives redirects that strip the query string (e.g. sites that 301 `/?...` back to `/`). The request is routed through the background script, which tracks the intended tab by id instead of relying on a fragile query parameter, keeping the target URL clean.

## [1.3.0] - 2026-06-30

### Added

- **Language-aware Formatting**: Source files are now detected by extension (`.js`/`.mjs`, `.css`) and formatted with the matching beautifier (`beautify-js`, `beautify-css`), falling back to HTML formatting for other content.
- **Language-aware Syntax Highlighting**: The code block's PrismJS language class is set dynamically based on the detected file type (`javascript`, `css`, `markup`).
- **Clickable URLs**: `href` and `src` attribute values in HTML source are now clickable links that open the target in the viewer, resolving relative URLs and skipping hash fragments, `javascript:`, and `data:` URIs.
- **Page Size Status Bar**: A bottom status bar displays the page weight (formatted as B/KB/MB/GB), themed to match light and dark viewer backgrounds.

## [1.2.0] - 2026-05-13

### Added

- **Restricted Domain Handling**: The extension now detects sites where browsers prohibit extension activity (Chrome Web Store, Firefox Add-ons, account pages).
- **Native Fallback**: Added a button to open the browser's built-in "View Page Source" when the extension is blocked.
- **Manual Fallback**: Added a "Copy to clipboard" option if the browser blocks the extension from programmatically opening internal `view-source:` URLs.
- **Localization**: Added full support for French and English error messages and UI elements.

### Changed

- **Code Refactoring**: Centralized shared logic into `src/utils.js` to eliminate duplication between background and viewer scripts.
- **Firefox Compatibility**: Fixed background script loading issue on Firefox by including `utils.js` in the manifest's background scripts list.
- **Improved URL Extraction**: Enhanced URL parameter parsing to correctly handle anchors and fragments (hashes).

## [1.1.0] - 2026-05-02

### Added

- **Word Wrap**: Added a toggle to enable/disable line wrapping in the source view.
- **Theme Support**: Integrated multiple PrismJS themes (Default, Dark, Funky, etc.) with a persistent selector.
- **Syntax Highlighting**: Added support for HTML, CSS, and JavaScript formatting using `beautify-html`.
- **Cross-browser Compatibility**: Integrated `browser-polyfill.js` to ensure support for both Chrome and Firefox.

## [1.0.0] - 2026-04-19

### Added

- Initial release of the Source Code Viewer extension.
- Basic syntax highlighting using PrismJS.
- `view-source:` protocol interception.
