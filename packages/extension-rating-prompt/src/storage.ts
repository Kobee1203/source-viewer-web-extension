import type { RatingPromptState, RatingPromptStatus, RatingStorageAdapter } from './types.ts';

interface StorageAreaLike {
  get: (keys: string) => Promise<Record<string, unknown>>;
  set: (items: Record<string, unknown>) => Promise<void>;
}

interface StorageChangeEntry {
  newValue?: unknown;
  oldValue?: unknown;
}

interface StorageOnChangedLike {
  addListener: (listener: (changes: Record<string, StorageChangeEntry>, areaName: string) => void) => void;
  removeListener: (listener: (changes: Record<string, StorageChangeEntry>, areaName: string) => void) => void;
}

interface StorageNamespaceLike {
  sync: StorageAreaLike | null;
  local: StorageAreaLike | null;
  onChanged: StorageOnChangedLike | null;
}

function isRatingPromptStatus(value: unknown): value is RatingPromptStatus {
  return value === 'pending' || value === 'snoozed' || value === 'rated' || value === 'dismissed';
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStorageAreaLike(value: unknown): value is StorageAreaLike {
  return isObjectRecord(value) && typeof value.get === 'function' && typeof value.set === 'function';
}

function isStorageOnChangedLike(value: unknown): value is StorageOnChangedLike {
  return isObjectRecord(value) && typeof value.addListener === 'function' && typeof value.removeListener === 'function';
}

function extractStorageNamespace(candidate: unknown): StorageNamespaceLike | null {
  if (!isObjectRecord(candidate)) return null;
  if ('storage' in candidate && isObjectRecord(candidate.storage)) {
    const storage = candidate.storage;
    return {
      sync: isStorageAreaLike(storage.sync) ? storage.sync : null,
      local: isStorageAreaLike(storage.local) ? storage.local : null,
      onChanged: isStorageOnChangedLike(storage.onChanged) ? storage.onChanged : null,
    };
  }
  if ('sync' in candidate || 'local' in candidate || 'onChanged' in candidate) {
    return {
      sync: isStorageAreaLike(candidate.sync) ? candidate.sync : null,
      local: isStorageAreaLike(candidate.local) ? candidate.local : null,
      onChanged: isStorageOnChangedLike(candidate.onChanged) ? candidate.onChanged : null,
    };
  }
  return null;
}

function resolveStorageNamespace(explicitNamespace?: unknown): StorageNamespaceLike {
  if (explicitNamespace !== undefined) {
    return extractStorageNamespace(explicitNamespace) ?? { sync: null, local: null, onChanged: null };
  }

  const candidates = [Reflect.get(globalThis, 'browser'), Reflect.get(globalThis, 'chrome')];
  for (const candidate of candidates) {
    const resolved = extractStorageNamespace(candidate);
    if (resolved) {
      return resolved;
    }
  }

  return { sync: null, local: null, onChanged: null };
}

/**
 * Runtime type guard verifying persisted rating prompt state payloads.
 */
export function isValidRatingPromptState(value: unknown): value is RatingPromptState {
  if (!isObjectRecord(value)) {
    return false;
  }

  return (
    value.version === 1 &&
    typeof value.installedAt === 'number' &&
    Number.isFinite(value.installedAt) &&
    typeof value.usageCount === 'number' &&
    Number.isFinite(value.usageCount) &&
    value.usageCount >= 0 &&
    isRatingPromptStatus(value.status) &&
    typeof value.snoozeCount === 'number' &&
    Number.isFinite(value.snoozeCount) &&
    value.snoozeCount >= 0 &&
    (value.snoozedAt === null || (typeof value.snoozedAt === 'number' && Number.isFinite(value.snoozedAt))) &&
    typeof value.snoozeUsageCount === 'number' &&
    Number.isFinite(value.snoozeUsageCount) &&
    value.snoozeUsageCount >= 0 &&
    typeof value.updatedAt === 'number' &&
    Number.isFinite(value.updatedAt)
  );
}

async function readFromArea(area: StorageAreaLike | null, key: string): Promise<RatingPromptState | null> {
  if (!area) return null;
  try {
    const result = await area.get(key);
    if (!isObjectRecord(result)) return null;
    const raw = result[key];
    return isValidRatingPromptState(raw) ? raw : null;
  } catch {
    return null;
  }
}

async function writeToArea(area: StorageAreaLike | null, key: string, state: RatingPromptState): Promise<boolean> {
  if (!area) return false;
  try {
    await area.set({ [key]: state });
    return true;
  } catch {
    return false;
  }
}

/**
 * Creates a WebExtension storage adapter that prefers `browser.storage.sync`
 * and automatically falls back to `browser.storage.local` if sync is unavailable or fails.
 */
export function createWebExtStorageAdapter(storageNamespace?: unknown): RatingStorageAdapter {
  let memoryFallback: RatingPromptState | null = null;

  return {
    async read(key: string): Promise<RatingPromptState | null> {
      const { sync, local } = resolveStorageNamespace(storageNamespace);
      const [syncState, localState] = await Promise.all([readFromArea(sync, key), readFromArea(local, key)]);

      if (syncState && localState) {
        return localState.updatedAt > syncState.updatedAt ? localState : syncState;
      }

      return syncState ?? localState ?? memoryFallback;
    },

    async write(key: string, state: RatingPromptState): Promise<void> {
      const { sync, local } = resolveStorageNamespace(storageNamespace);
      memoryFallback = state;

      if (await writeToArea(sync, key, state)) {
        return;
      }

      await writeToArea(local, key, state);
    },

    subscribe(key: string, listener: (state: RatingPromptState | null) => void): () => void {
      const { onChanged } = resolveStorageNamespace(storageNamespace);
      if (!onChanged) {
        return () => {};
      }

      const handler = (changes: Record<string, StorageChangeEntry>, areaName: string): void => {
        if (areaName !== 'sync' && areaName !== 'local') {
          return;
        }
        const entry = changes[key];
        if (!entry) {
          return;
        }

        if (entry.newValue === undefined) {
          listener(null);
          return;
        }

        if (isValidRatingPromptState(entry.newValue)) {
          memoryFallback = entry.newValue;
          listener(entry.newValue);
        }
      };

      onChanged.addListener(handler);
      return () => {
        onChanged.removeListener(handler);
      };
    },
  };
}
