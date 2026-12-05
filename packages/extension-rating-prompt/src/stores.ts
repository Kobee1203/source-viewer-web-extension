import type { RatingStoreConfig, StoreTarget } from './types.ts';

const HTTP_URL_RE = /^https?:\/\//i;

interface TabsCreateApi {
  create: (options: { url: string }) => unknown;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTabsCreateFn(value: unknown): value is (options: { url: string }) => unknown {
  return typeof value === 'function';
}

function getTabsApi(): TabsCreateApi | null {
  const candidates = [Reflect.get(globalThis, 'browser'), Reflect.get(globalThis, 'chrome')];
  for (const candidate of candidates) {
    if (!isObjectRecord(candidate)) continue;
    const tabs = candidate.tabs;
    if (isObjectRecord(tabs) && isTabsCreateFn(tabs.create)) {
      const createFn = tabs.create;
      return {
        create: (options: { url: string }) => createFn.call(tabs, options),
      };
    }
  }
  return null;
}

/**
 * Builds the direct review page URL for a given browser store and extension identifier.
 * Passing an explicit `http://` or `https://` URL returns it unchanged.
 */
export function buildStoreReviewUrl(browser: StoreTarget, identifierOrUrl: string): string | null {
  const trimmed = identifierOrUrl.trim();
  if (!trimmed) {
    return null;
  }

  if (HTTP_URL_RE.test(trimmed)) {
    return trimmed;
  }

  const encoded = encodeURIComponent(trimmed);
  switch (browser) {
    case 'chrome':
      return `https://chromewebstore.google.com/detail/${encoded}/reviews`;
    case 'firefox':
      return `https://addons.mozilla.org/firefox/addon/${encoded}/reviews/`;
    case 'edge':
      return `https://microsoftedge.microsoft.com/addons/detail/${encoded}`;
    default:
      return null;
  }
}

/**
 * Resolves the store review URL for the active browser target from a store config map.
 * Returns `null` if the browser has no configured store identifier or URL.
 */
export function resolveStoreReviewUrl(browser: StoreTarget, stores: RatingStoreConfig): string | null {
  const configured = stores[browser];
  if (typeof configured !== 'string') {
    return null;
  }
  return buildStoreReviewUrl(browser, configured);
}

/**
 * Opens an external store URL using a custom opener if provided, otherwise `tabs.create`
 * when available (extension pages/popups), falling back to `window.open`.
 */
export async function openExtensionUrl(
  url: string,
  customOpener?: (url: string) => void | Promise<void>,
): Promise<void> {
  if (customOpener) {
    await customOpener(url);
    return;
  }

  const tabsApi = getTabsApi();
  if (tabsApi) {
    try {
      await tabsApi.create({ url });
      return;
    } catch {
      // Fall through to window.open if tabs.create fails in the current context.
    }
  }

  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
