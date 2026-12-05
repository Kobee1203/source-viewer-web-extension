import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  RATING_PROMPT_TAG_NAME,
  createRatingPromptController,
  createWebExtStorageAdapter,
  mountRatingPrompt,
  resolveStoreReviewUrl,
} from '../src/index.ts';
import type { RatingPromptState, RatingStorageAdapter } from '../src/index.ts';
import { buildStoreReviewUrl } from '../src/stores.ts';

const DAY_MS = 86_400_000;

function createMemoryStorage(initialState: RatingPromptState | null = null) {
  let stored = initialState;
  const listeners = new Set<(state: RatingPromptState | null) => void>();

  const adapter: RatingStorageAdapter = {
    read() {
      return Promise.resolve(stored);
    },
    write(_key, state) {
      stored = state;
      return Promise.resolve();
    },
    subscribe(_key, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };

  return {
    adapter,
    getStored: () => stored,
    emitRemoteChange: (next: RatingPromptState | null) => {
      stored = next;
      for (const listener of listeners) {
        listener(next);
      }
    },
  };
}

describe('stores', () => {
  it('builds store review URLs for chrome, firefox, edge, and explicit URLs', () => {
    expect(buildStoreReviewUrl('chrome', 'abc123')).toBe('https://chromewebstore.google.com/detail/abc123/reviews');
    expect(buildStoreReviewUrl('firefox', 'my-addon')).toBe(
      'https://addons.mozilla.org/firefox/addon/my-addon/reviews/',
    );
    expect(buildStoreReviewUrl('edge', 'edge-addon-id')).toBe(
      'https://microsoftedge.microsoft.com/addons/detail/edge-addon-id',
    );
    expect(buildStoreReviewUrl('safari', 'https://apps.apple.com/app/id123')).toBe('https://apps.apple.com/app/id123');
  });

  it('returns null when browser store is missing or unconfigured', () => {
    expect(buildStoreReviewUrl('safari', 'my-id')).toBeNull();
    expect(buildStoreReviewUrl('chrome', '   ')).toBeNull();
    expect(resolveStoreReviewUrl('edge', { chrome: 'abc123' })).toBeNull();
  });
});

describe('createRatingPromptController', () => {
  it('stays disabled and avoids storage writes when no store is configured', async () => {
    const storage = createMemoryStorage();
    const writeSpy = vi.spyOn(storage.adapter, 'write');
    const controller = createRatingPromptController({
      browser: 'safari',
      stores: { chrome: 'abc' },
      storage: storage.adapter,
    });

    expect(controller.isAvailable).toBe(false);
    expect(controller.storeReviewUrl).toBeNull();

    const snapshot = await controller.recordUsage();
    expect(snapshot.shouldShow).toBe(false);
    expect(writeSpy).not.toHaveBeenCalled();
    expect(await controller.openStoreAndMarkRated()).toBe(false);
    controller.destroy();
  });

  it('triggers when minUsageCount is reached before minDaysSinceInstall', async () => {
    const currentNow = 1_700_000_000_000;
    const storage = createMemoryStorage();
    const controller = createRatingPromptController({
      browser: 'chrome',
      stores: { chrome: 'ext-id' },
      storage: storage.adapter,
      minDaysSinceInstall: 7,
      minUsageCount: 3,
      now: () => currentNow,
    });

    expect((await controller.recordUsage()).shouldShow).toBe(false);
    expect((await controller.recordUsage()).shouldShow).toBe(false);

    const third = await controller.recordUsage();
    expect(third.state.usageCount).toBe(3);
    expect(third.shouldShow).toBe(true);
    expect(third.canSnooze).toBe(true);
    controller.destroy();
  });

  it('triggers when minDaysSinceInstall elapses even with fewer usages', async () => {
    let currentNow = 1_700_000_000_000;
    const storage = createMemoryStorage();
    const controller = createRatingPromptController({
      browser: 'firefox',
      stores: { firefox: 'my-slug' },
      storage: storage.adapter,
      minDaysSinceInstall: 7,
      minUsageCount: 10,
      now: () => currentNow,
    });

    const day0 = await controller.recordUsage();
    expect(day0.shouldShow).toBe(false);

    currentNow += 7 * DAY_MS;
    const day7 = await controller.recordUsage();
    expect(day7.state.usageCount).toBe(2);
    expect(day7.shouldShow).toBe(true);
    controller.destroy();
  });

  it('handles snooze reminders and maxSnoozes cap', async () => {
    let currentNow = 1_700_000_000_000;
    const storage = createMemoryStorage();
    const controller = createRatingPromptController({
      browser: 'edge',
      stores: { edge: 'edge-id' },
      storage: storage.adapter,
      minDaysSinceInstall: 7,
      minUsageCount: 2,
      snoozeDays: 7,
      snoozeUsageCount: 3,
      maxSnoozes: 2,
      now: () => currentNow,
    });

    await controller.recordUsage();
    expect((await controller.recordUsage()).shouldShow).toBe(true);

    // Snooze #1
    const snoozed1 = await controller.snooze();
    expect(snoozed1.state.status).toBe('snoozed');
    expect(snoozed1.state.snoozeCount).toBe(1);
    expect(snoozed1.shouldShow).toBe(false);

    // 2 usages not enough yet
    await controller.recordUsage();
    expect((await controller.recordUsage()).shouldShow).toBe(false);

    // 3rd usage after snooze triggers reminder #1
    const reminder1 = await controller.recordUsage();
    expect(reminder1.shouldShow).toBe(true);
    expect(reminder1.canSnooze).toBe(true);

    // Snooze #2
    const snoozed2 = await controller.snooze();
    expect(snoozed2.state.snoozeCount).toBe(2);
    expect(snoozed2.shouldShow).toBe(false);

    // 7 days pass -> final reminder (canSnooze is false)
    currentNow += 7 * DAY_MS;
    const reminder2 = await controller.getSnapshot();
    expect(reminder2.shouldShow).toBe(true);
    expect(reminder2.canSnooze).toBe(false);

    // Calling snooze past maxSnoozes permanently dismisses
    const capped = await controller.snooze();
    expect(capped.state.status).toBe('dismissed');
    expect(capped.shouldShow).toBe(false);
    controller.destroy();
  });

  it('stops writing after dismiss or markRated', async () => {
    const storage = createMemoryStorage();
    const writeSpy = vi.spyOn(storage.adapter, 'write');
    const openUrl = vi.fn();
    const controller = createRatingPromptController({
      browser: 'chrome',
      stores: { chrome: 'ext-id' },
      storage: storage.adapter,
      minUsageCount: 1,
      openUrl,
    });

    expect((await controller.recordUsage()).shouldShow).toBe(true);
    expect(await controller.openStoreAndMarkRated()).toBe(true);
    expect(openUrl).toHaveBeenCalledWith('https://chromewebstore.google.com/detail/ext-id/reviews');

    const writesAfterRate = writeSpy.mock.calls.length;
    const next = await controller.recordUsage();
    expect(next.shouldShow).toBe(false);
    expect(writeSpy).toHaveBeenCalledTimes(writesAfterRate);
    controller.destroy();
  });
});

describe('createWebExtStorageAdapter', () => {
  it('prefers sync and falls back to local when sync rejects', async () => {
    const syncStore: Record<string, unknown> = {};
    const localStore: Record<string, unknown> = {};
    const listeners: Array<(changes: Record<string, { newValue?: unknown }>, area: string) => void> = [];

    const storageNamespace = {
      sync: {
        get: vi.fn((key: string) => Promise.resolve({ [key]: syncStore[key] })),
        set: vi.fn((items: Record<string, unknown>) => {
          Object.assign(syncStore, items);
          return Promise.resolve();
        }),
      },
      local: {
        get: vi.fn((key: string) => Promise.resolve({ [key]: localStore[key] })),
        set: vi.fn((items: Record<string, unknown>) => {
          Object.assign(localStore, items);
          return Promise.resolve();
        }),
      },
      onChanged: {
        addListener: vi.fn((fn: (changes: Record<string, { newValue?: unknown }>, area: string) => void) => {
          listeners.push(fn);
        }),
        removeListener: vi.fn(),
      },
    };

    const adapter = createWebExtStorageAdapter(storageNamespace);
    const sampleState: RatingPromptState = {
      version: 1,
      installedAt: 100,
      usageCount: 3,
      status: 'pending',
      snoozeCount: 0,
      snoozedAt: null,
      snoozeUsageCount: 0,
      updatedAt: 200,
    };

    await adapter.write('k', sampleState);
    expect(storageNamespace.sync.set).toHaveBeenCalledTimes(1);
    expect(storageNamespace.local.set).not.toHaveBeenCalled();

    // Now simulate sync write failure -> writes to local fallback with newer timestamp
    storageNamespace.sync.set.mockRejectedValueOnce(new Error('QUOTA_BYTES'));
    const updatedState: RatingPromptState = {
      ...sampleState,
      status: 'dismissed',
      updatedAt: 500,
    };
    await adapter.write('k', updatedState);
    expect(storageNamespace.local.set).toHaveBeenCalledWith({ k: updatedState });

    // Read resolves the fresher local state even when sync still holds the older state
    expect(await adapter.read('k')).toEqual(updatedState);

    const subSpy = vi.fn();
    const unsub = adapter.subscribe?.('k', subSpy);
    listeners[0]?.({ k: { newValue: updatedState } }, 'local');
    expect(subSpy).toHaveBeenCalledWith(updatedState);
    unsub?.();
  });
});

describe('mountRatingPrompt', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('mounts Shadow DOM element after delay, handles actions, and syncs across tabs', async () => {
    vi.useFakeTimers();
    const storage = createMemoryStorage({
      version: 1,
      installedAt: 1_700_000_000_000,
      usageCount: 10,
      status: 'pending',
      snoozeCount: 0,
      snoozedAt: null,
      snoozeUsageCount: 0,
      updatedAt: 1_700_000_000_000,
    });
    const openUrl = vi.fn();
    const controller = createRatingPromptController({
      browser: 'chrome',
      stores: { chrome: 'ext-id' },
      storage: storage.adapter,
      openUrl,
    });

    const mounted = mountRatingPrompt({
      controller,
      delayMs: 1500,
      layout: 'floating',
      position: 'bottom-right',
    });

    await mounted.evaluateAndSchedule();
    expect(document.querySelector(RATING_PROMPT_TAG_NAME)).toBeNull();

    vi.advanceTimersByTime(1500);
    const el = document.querySelector(RATING_PROMPT_TAG_NAME);
    expect(el).not.toBeNull();
    expect(el?.getAttribute('data-layout')).toBe('floating');
    expect(el?.getAttribute('data-position')).toBe('bottom-right');

    // Verify Shadow DOM buttons exist
    const buttons = el?.shadowRoot?.querySelectorAll('button');
    expect(buttons?.length).toBe(3);

    // Simulate another tab marking as rated -> removes element automatically
    storage.emitRemoteChange({
      ...storage.getStored()!,
      status: 'rated',
      updatedAt: 1_700_000_005_000,
    });
    expect(document.querySelector(RATING_PROMPT_TAG_NAME)).toBeNull();

    mounted.destroy();
    controller.destroy();
  });

  it('opens store and marks rated when clicking the primary button', async () => {
    const storage = createMemoryStorage({
      version: 1,
      installedAt: 1_700_000_000_000,
      usageCount: 10,
      status: 'pending',
      snoozeCount: 0,
      snoozedAt: null,
      snoozeUsageCount: 0,
      updatedAt: 1_700_000_000_000,
    });
    const openUrl = vi.fn();
    const controller = createRatingPromptController({
      browser: 'edge',
      stores: { edge: 'edge-id' },
      storage: storage.adapter,
      openUrl,
    });

    const mounted = mountRatingPrompt({
      controller,
      delayMs: 0,
      layout: 'banner',
    });

    await mounted.evaluateAndSchedule();
    const el = document.querySelector(RATING_PROMPT_TAG_NAME);
    expect(el?.getAttribute('data-layout')).toBe('banner');

    const rateBtn = el?.shadowRoot?.querySelector<HTMLButtonElement>('.btn-primary');
    expect(rateBtn).not.toBeNull();
    rateBtn?.click();

    await vi.waitFor(() => {
      expect(openUrl).toHaveBeenCalledWith('https://microsoftedge.microsoft.com/addons/detail/edge-id');
    });
    expect(document.querySelector(RATING_PROMPT_TAG_NAME)).toBeNull();
    expect(storage.getStored()?.status).toBe('rated');

    mounted.destroy();
    controller.destroy();
  });
});
