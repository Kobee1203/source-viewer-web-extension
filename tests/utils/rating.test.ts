import { mockBrowser } from '@@/tests/setup';
import { describe, expect, it } from 'vitest';
import { EXTENSION_RATING_STORAGE_KEY, getExtensionStoreReviewUrl, openExtensionStoreReview } from '@/utils/rating';

describe('rating utils', () => {
  it('resolves store review URLs for Chrome, Firefox, and Edge', () => {
    expect(getExtensionStoreReviewUrl('chrome')).toBe(
      'https://chromewebstore.google.com/detail/ninadapabgjafeobaoomggobomaogcdi/reviews',
    );
    expect(getExtensionStoreReviewUrl('firefox')).toBe(
      'https://addons.mozilla.org/firefox/addon/source-code-viewer/reviews/',
    );
    expect(getExtensionStoreReviewUrl('edge')).toBe(
      'https://microsoftedge.microsoft.com/addons/detail/hkidmldoeanehjofncoejjomlpcbimao',
    );
  });

  it('returns null for unconfigured browser targets', () => {
    expect(getExtensionStoreReviewUrl('safari')).toBeNull();
  });

  it('opens the store review tab and persists rated state when invoked', async () => {
    const opened = await openExtensionStoreReview('edge');

    expect(opened).toBe(true);
    expect(mockBrowser.storage.sync.set).toHaveBeenCalledWith(
      expect.objectContaining({
        [EXTENSION_RATING_STORAGE_KEY]: expect.objectContaining({
          status: 'rated',
        }),
      }),
    );
    expect(mockBrowser.tabs.create).toHaveBeenCalledWith({
      url: 'https://microsoftedge.microsoft.com/addons/detail/hkidmldoeanehjofncoejjomlpcbimao',
    });
  });
});
