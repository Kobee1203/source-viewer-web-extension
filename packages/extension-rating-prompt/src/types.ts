export type StoreTarget = 'chrome' | 'firefox' | 'edge' | (string & {});

export interface RatingStoreConfig {
  chrome?: string;
  firefox?: string;
  edge?: string;
  [browser: string]: string | undefined;
}

export type RatingPromptStatus = 'pending' | 'snoozed' | 'rated' | 'dismissed';

export interface RatingPromptState {
  version: 1;
  installedAt: number;
  usageCount: number;
  status: RatingPromptStatus;
  snoozeCount: number;
  snoozedAt: number | null;
  snoozeUsageCount: number;
  updatedAt: number;
}

export interface RatingStorageAdapter {
  read(key: string): Promise<RatingPromptState | null>;
  write(key: string, state: RatingPromptState): Promise<void>;
  subscribe?(key: string, listener: (state: RatingPromptState | null) => void): () => void;
}

export interface RatingPromptLabels {
  title: string;
  message: string;
  rateButton: string;
  laterButton: string;
  dismissAriaLabel: string;
  regionAriaLabel: string;
}

export type RatingPromptLayout = 'floating' | 'banner';

export type RatingPromptPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface RatingPromptSnapshot {
  state: RatingPromptState;
  shouldShow: boolean;
  canSnooze: boolean;
  storeReviewUrl: string | null;
}

export interface RatingPromptConfig {
  /** Target browser/store identifier (e.g. 'chrome', 'firefox', 'edge'). */
  browser: StoreTarget;
  /** Per-browser store identifiers (IDs/slugs) or full review URLs. */
  stores: RatingStoreConfig;
  /** Storage key used to persist prompt state. */
  storageKey?: string;
  /** Optional custom storage adapter. Defaults to browser.storage.sync with local fallback. */
  storage?: RatingStorageAdapter;
  /** Minimum days since first recorded activity before prompting (default: 7). */
  minDaysSinceInstall?: number;
  /** Minimum effective usages before prompting (default: 10). */
  minUsageCount?: number;
  /** Days before reminding again after "Later" (default: 7). */
  snoozeDays?: number;
  /** Additional usages before reminding again after "Later" (default: 10). */
  snoozeUsageCount?: number;
  /** Maximum number of "Later" snoozes allowed (default: 2). */
  maxSnoozes?: number;
  /** Clock provider for deterministic testing. */
  now?: () => number;
  /** Optional URL opener override (useful in content scripts or custom hosts). */
  openUrl?: (url: string) => void | Promise<void>;
}

export interface RatingPromptController {
  readonly storeReviewUrl: string | null;
  readonly isAvailable: boolean;
  getSnapshot(): Promise<RatingPromptSnapshot>;
  recordUsage(): Promise<RatingPromptSnapshot>;
  snooze(): Promise<RatingPromptSnapshot>;
  dismiss(): Promise<RatingPromptSnapshot>;
  markRated(): Promise<RatingPromptSnapshot>;
  openStoreAndMarkRated(): Promise<boolean>;
  subscribe(listener: (snapshot: RatingPromptSnapshot) => void): () => void;
  destroy(): void;
}

export interface MountRatingPromptOptions {
  controller: RatingPromptController;
  /** Mount container element. Defaults to `document.body`. */
  target?: HTMLElement;
  /** Delay in milliseconds before showing the prompt after becoming eligible (default: 1500). */
  delayMs?: number;
  /** Display mode: `'floating'` for dedicated pages/content scripts, `'banner'` for popups. */
  layout?: RatingPromptLayout;
  /** Screen corner when `layout` is `'floating'` (default: `'bottom-right'`). */
  position?: RatingPromptPosition;
  /** UI copy overrides (defaults to English). */
  labels?: Partial<RatingPromptLabels>;
  /** Optional guard evaluated right before displaying (e.g. skip while a modal is open). */
  canDisplay?: () => boolean;
  /** Called whenever the prompt UI becomes visible. */
  onShown?: () => void;
  /** Called when the prompt UI is hidden or removed. */
  onHidden?: (reason: 'rated' | 'snoozed' | 'dismissed' | 'sync' | 'destroy') => void;
}

export interface MountedRatingPrompt {
  /** Evaluates current eligibility and shows the prompt (after `delayMs`) if eligible. */
  evaluateAndSchedule(): Promise<void>;
  /** Records one effective usage and schedules the prompt if newly eligible. */
  recordUsageAndSchedule(): Promise<RatingPromptSnapshot>;
  /** Updates labels dynamically (e.g. after runtime locale changes). */
  updateLabels(labels: Partial<RatingPromptLabels>): void;
  /** Updates layout or position dynamically. */
  updatePresentation(options: { layout?: RatingPromptLayout; position?: RatingPromptPosition }): void;
  /** Cancels any pending show timer and hides the currently mounted element. */
  hide(): void;
  /** Tears down DOM element, timers, and subscriptions. */
  destroy(): void;
}
