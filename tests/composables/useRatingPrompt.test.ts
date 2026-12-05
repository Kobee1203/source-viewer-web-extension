import { nextTick, ref } from 'vue';
import { withSetup } from '@@/tests/helpers/withSetup';
import {
  RATING_PROMPT_TAG_NAME,
  type RatingPromptState,
  type RatingStorageAdapter,
  createRatingPromptController,
} from 'extension-rating-prompt';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRatingPrompt } from '@/composables/useRatingPrompt';

function createInMemoryAdapter(initial: RatingPromptState | null = null): RatingStorageAdapter {
  let current = initial;
  return {
    read() {
      return Promise.resolve(current);
    },
    write(_key, state) {
      current = state;
      return Promise.resolve();
    },
  };
}

describe('useRatingPrompt', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('does not record usage when content is not rendered (drop zone / error)', async () => {
    const isContentRendered = ref(false);
    const controller = createRatingPromptController({
      browser: 'chrome',
      stores: { chrome: 'ext-id' },
      storage: createInMemoryAdapter(),
      minUsageCount: 1,
    });
    const recordSpy = vi.spyOn(controller, 'recordUsage');

    const [, app] = withSetup(() => {
      useRatingPrompt({ isContentRendered, controller, delayMs: 0 });
    });

    await nextTick();
    expect(recordSpy).not.toHaveBeenCalled();
    expect(document.querySelector(RATING_PROMPT_TAG_NAME)).toBeNull();
    app.unmount();
  });

  it('records at most one usage per viewer session and shows after delay once eligible', async () => {
    vi.useFakeTimers();
    const isContentRendered = ref(false);
    const controller = createRatingPromptController({
      browser: 'chrome',
      stores: { chrome: 'ext-id' },
      storage: createInMemoryAdapter({
        version: 1,
        installedAt: 1_700_000_000_000,
        usageCount: 9,
        status: 'pending',
        snoozeCount: 0,
        snoozedAt: null,
        snoozeUsageCount: 0,
        updatedAt: 1_700_000_000_000,
      }),
      minUsageCount: 10,
    });
    const recordSpy = vi.spyOn(controller, 'recordUsage');

    const [, app] = withSetup(() => {
      useRatingPrompt({ isContentRendered, controller, delayMs: 1500 });
    });

    // First successful render records 1 usage (reaching 10)
    isContentRendered.value = true;
    await nextTick();
    await vi.waitFor(() => {
      expect(recordSpy).toHaveBeenCalledTimes(1);
    });

    // Switching files within the same session should not increment usage again
    isContentRendered.value = false;
    await nextTick();
    isContentRendered.value = true;
    await nextTick();

    vi.advanceTimersByTime(1500);
    await vi.waitFor(() => {
      expect(document.querySelector(RATING_PROMPT_TAG_NAME)).not.toBeNull();
    });
    expect(recordSpy).toHaveBeenCalledTimes(1);

    app.unmount();
    expect(document.querySelector(RATING_PROMPT_TAG_NAME)).toBeNull();
  });
});
