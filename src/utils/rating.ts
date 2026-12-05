import { browser } from 'wxt/browser';
import {
  type RatingPromptConfig,
  type RatingPromptController,
  type RatingPromptLabels,
  type RatingStoreConfig,
  type StoreTarget,
  createRatingPromptController,
  createWebExtStorageAdapter,
  resolveStoreReviewUrl,
} from 'extension-rating-prompt';
import { t } from '@/utils/i18n';

export const EXTENSION_RATING_STORAGE_KEY = 'source-viewer:rating-prompt';

export const EXTENSION_RATING_STORES: RatingStoreConfig = {
  chrome: 'ninadapabgjafeobaoomggobomaogcdi',
  firefox: 'source-code-viewer',
  edge: 'hkidmldoeanehjofncoejjomlpcbimao',
};

/**
 * Resolves the active browser target from WXT build metadata, defaulting to `'chrome'`
 * when running outside a WXT bundle (such as unit tests).
 */
export function getTargetBrowser(browserOverride?: StoreTarget): StoreTarget {
  if (browserOverride) {
    return browserOverride;
  }
  return import.meta.env.BROWSER || 'chrome';
}

/**
 * Returns the store review URL for the active browser build, or `null` if unconfigured.
 */
export function getExtensionStoreReviewUrl(browserOverride?: StoreTarget): string | null {
  return resolveStoreReviewUrl(getTargetBrowser(browserOverride), EXTENSION_RATING_STORES);
}

/**
 * Resolves localized labels for the floating rating prompt.
 */
export function getExtensionRatingLabels(): RatingPromptLabels {
  return {
    title: t('ratingPromptTitle'),
    message: t('ratingPromptMessage'),
    rateButton: t('ratingPromptRate'),
    laterButton: t('ratingPromptLater'),
    dismissAriaLabel: t('ratingPromptDismiss'),
    regionAriaLabel: t('ratingPromptRegion'),
  };
}

/**
 * Builds the rating prompt configuration bound to WXT browser storage and tab APIs.
 */
export function getExtensionRatingConfig(browserOverride?: StoreTarget): RatingPromptConfig {
  return {
    browser: getTargetBrowser(browserOverride),
    stores: EXTENSION_RATING_STORES,
    storageKey: EXTENSION_RATING_STORAGE_KEY,
    storage: createWebExtStorageAdapter(browser.storage),
    minDaysSinceInstall: 7,
    minUsageCount: 10,
    snoozeDays: 7,
    snoozeUsageCount: 10,
    maxSnoozes: 2,
    openUrl: async (url: string) => {
      await browser.tabs.create({ url });
    },
  };
}

/**
 * Creates a rating prompt controller configured for Source Code Viewer.
 */
export function createExtensionRatingController(browserOverride?: StoreTarget): RatingPromptController {
  return createRatingPromptController(getExtensionRatingConfig(browserOverride));
}

/**
 * Opens the store review page in a new tab and marks the extension as rated
 * so the automatic prompt will no longer appear.
 */
export async function openExtensionStoreReview(browserOverride?: StoreTarget): Promise<boolean> {
  const controller = createExtensionRatingController(browserOverride);
  try {
    return await controller.openStoreAndMarkRated();
  } finally {
    controller.destroy();
  }
}
