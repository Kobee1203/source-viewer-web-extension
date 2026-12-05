import { createWebExtStorageAdapter } from './storage.ts';
import { openExtensionUrl, resolveStoreReviewUrl } from './stores.ts';
import type { RatingPromptConfig, RatingPromptController, RatingPromptSnapshot, RatingPromptState } from './types.ts';

const MS_PER_DAY = 86_400_000;

export const DEFAULT_RATING_THRESHOLDS = {
  storageKey: 'extension-rating-prompt:state',
  minDaysSinceInstall: 7,
  minUsageCount: 10,
  snoozeDays: 7,
  snoozeUsageCount: 10,
  maxSnoozes: 2,
} as const;

interface ResolvedThresholds {
  minDaysSinceInstall: number;
  minUsageCount: number;
  snoozeDays: number;
  snoozeUsageCount: number;
  maxSnoozes: number;
}

function createInitialState(now: number): RatingPromptState {
  return {
    version: 1,
    installedAt: now,
    usageCount: 0,
    status: 'pending',
    snoozeCount: 0,
    snoozedAt: null,
    snoozeUsageCount: 0,
    updatedAt: now,
  };
}

/**
 * Pure eligibility evaluation for whether a snooze ("Later") action is still allowed.
 */
export function canSnoozeRatingPrompt(state: RatingPromptState, maxSnoozes: number): boolean {
  return state.status !== 'rated' && state.status !== 'dismissed' && state.snoozeCount < maxSnoozes;
}

/**
 * Pure eligibility evaluation for displaying the rating prompt.
 */
export function shouldShowRatingPrompt(
  state: RatingPromptState,
  thresholds: ResolvedThresholds,
  hasStoreUrl: boolean,
  now: number,
): boolean {
  if (!hasStoreUrl) {
    return false;
  }

  if (state.status === 'rated' || state.status === 'dismissed') {
    return false;
  }

  if (state.status === 'pending') {
    const daysSinceInstall = (now - state.installedAt) / MS_PER_DAY;
    return state.usageCount >= thresholds.minUsageCount || daysSinceInstall >= thresholds.minDaysSinceInstall;
  }

  if (state.snoozeCount > thresholds.maxSnoozes) {
    return false;
  }

  const daysSinceSnooze = state.snoozedAt !== null ? (now - state.snoozedAt) / MS_PER_DAY : 0;
  const usagesSinceSnooze = state.usageCount - state.snoozeUsageCount;
  return usagesSinceSnooze >= thresholds.snoozeUsageCount || daysSinceSnooze >= thresholds.snoozeDays;
}

/**
 * Creates a framework-agnostic rating prompt controller that manages persisted state,
 * eligibility rules, cross-tab synchronization, and store review URL opening.
 */
export function createRatingPromptController(config: RatingPromptConfig): RatingPromptController {
  const storeReviewUrl = resolveStoreReviewUrl(config.browser, config.stores);
  const isAvailable = storeReviewUrl !== null;
  const storageKey = config.storageKey ?? DEFAULT_RATING_THRESHOLDS.storageKey;
  const storage = config.storage ?? createWebExtStorageAdapter();
  const now = config.now ?? (() => Date.now());

  const thresholds: ResolvedThresholds = {
    minDaysSinceInstall: config.minDaysSinceInstall ?? DEFAULT_RATING_THRESHOLDS.minDaysSinceInstall,
    minUsageCount: config.minUsageCount ?? DEFAULT_RATING_THRESHOLDS.minUsageCount,
    snoozeDays: config.snoozeDays ?? DEFAULT_RATING_THRESHOLDS.snoozeDays,
    snoozeUsageCount: config.snoozeUsageCount ?? DEFAULT_RATING_THRESHOLDS.snoozeUsageCount,
    maxSnoozes: config.maxSnoozes ?? DEFAULT_RATING_THRESHOLDS.maxSnoozes,
  };

  const listeners = new Set<(snapshot: RatingPromptSnapshot) => void>();
  let queue: Promise<unknown> = Promise.resolve();

  function buildSnapshot(state: RatingPromptState): RatingPromptSnapshot {
    const currentNow = now();
    return {
      state,
      shouldShow: shouldShowRatingPrompt(state, thresholds, isAvailable, currentNow),
      canSnooze: canSnoozeRatingPrompt(state, thresholds.maxSnoozes),
      storeReviewUrl,
    };
  }

  function notify(snapshot: RatingPromptSnapshot): void {
    for (const listener of listeners) {
      listener(snapshot);
    }
  }

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const next = queue.then(task, task);
    queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async function readOrInitState(): Promise<{ state: RatingPromptState; existed: boolean }> {
    const existing = await storage.read(storageKey);
    if (existing) {
      return { state: existing, existed: true };
    }
    return { state: createInitialState(now()), existed: false };
  }

  const unsubscribeStorage =
    storage.subscribe?.(storageKey, (incomingState) => {
      const nextState = incomingState ?? createInitialState(now());
      notify(buildSnapshot(nextState));
    }) ?? (() => {});

  return {
    storeReviewUrl,
    isAvailable,

    getSnapshot(): Promise<RatingPromptSnapshot> {
      return enqueue(async () => {
        const { state } = await readOrInitState();
        return buildSnapshot(state);
      });
    },

    recordUsage(): Promise<RatingPromptSnapshot> {
      return enqueue(async () => {
        const { state, existed } = await readOrInitState();
        if (!isAvailable) {
          return buildSnapshot(state);
        }

        if (state.status === 'rated' || state.status === 'dismissed') {
          return buildSnapshot(state);
        }

        const currentNow = now();
        const nextState: RatingPromptState = {
          ...state,
          installedAt: existed ? state.installedAt : currentNow,
          usageCount: state.usageCount + 1,
          updatedAt: currentNow,
        };

        await storage.write(storageKey, nextState);
        const snapshot = buildSnapshot(nextState);
        notify(snapshot);
        return snapshot;
      });
    },

    snooze(): Promise<RatingPromptSnapshot> {
      return enqueue(async () => {
        const { state } = await readOrInitState();
        if (state.status === 'rated' || state.status === 'dismissed') {
          return buildSnapshot(state);
        }

        const currentNow = now();
        const nextState: RatingPromptState =
          state.snoozeCount >= thresholds.maxSnoozes
            ? {
                ...state,
                status: 'dismissed',
                updatedAt: currentNow,
              }
            : {
                ...state,
                status: 'snoozed',
                snoozeCount: state.snoozeCount + 1,
                snoozedAt: currentNow,
                snoozeUsageCount: state.usageCount,
                updatedAt: currentNow,
              };

        await storage.write(storageKey, nextState);
        const snapshot = buildSnapshot(nextState);
        notify(snapshot);
        return snapshot;
      });
    },

    dismiss(): Promise<RatingPromptSnapshot> {
      return enqueue(async () => {
        const { state } = await readOrInitState();
        const nextState: RatingPromptState = {
          ...state,
          status: 'dismissed',
          updatedAt: now(),
        };

        await storage.write(storageKey, nextState);
        const snapshot = buildSnapshot(nextState);
        notify(snapshot);
        return snapshot;
      });
    },

    markRated(): Promise<RatingPromptSnapshot> {
      return enqueue(async () => {
        const { state } = await readOrInitState();
        const nextState: RatingPromptState = {
          ...state,
          status: 'rated',
          updatedAt: now(),
        };

        await storage.write(storageKey, nextState);
        const snapshot = buildSnapshot(nextState);
        notify(snapshot);
        return snapshot;
      });
    },

    async openStoreAndMarkRated(): Promise<boolean> {
      if (!storeReviewUrl) {
        return false;
      }
      await this.markRated();
      await openExtensionUrl(storeReviewUrl, config.openUrl);
      return true;
    },

    subscribe(listener: (snapshot: RatingPromptSnapshot) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    destroy(): void {
      unsubscribeStorage();
      listeners.clear();
    },
  };
}
