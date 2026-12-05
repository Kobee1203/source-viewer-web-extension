import { type Ref, onBeforeUnmount, onMounted, watch } from 'vue';
import { type MountedRatingPrompt, type RatingPromptController, mountRatingPrompt } from 'extension-rating-prompt';
import { createExtensionRatingController, getExtensionRatingLabels } from '@/utils/rating';

export const RATING_PROMPT_DELAY_MS = 1500;

export interface UseRatingPromptOptions {
  /** True only when source code or font content is rendered without errors. */
  isContentRendered: Ref<boolean>;
  /** Optional mount target element (defaults to `document.body`). */
  target?: Ref<HTMLElement | null>;
  /** Optional reveal delay override in milliseconds (defaults to 1500). */
  delayMs?: number;
  /** Optional controller override for testing. */
  controller?: RatingPromptController;
}

/**
 * Integrates the standalone Shadow DOM rating prompt into the Vue viewer lifecycle.
 * Records at most one effective usage per viewer tab/session and only schedules the
 * prompt after content has rendered cleanly.
 */
export function useRatingPrompt(options: UseRatingPromptOptions): void {
  const controller = options.controller ?? createExtensionRatingController();
  if (!controller.isAvailable) {
    controller.destroy();
    return;
  }

  let mountedPrompt: MountedRatingPrompt | null = null;
  let hasRecordedSessionUsage = false;
  let stopWatch: (() => void) | null = null;

  onMounted(() => {
    mountedPrompt = mountRatingPrompt({
      controller,
      target: options.target?.value ?? document.body,
      delayMs: options.delayMs ?? RATING_PROMPT_DELAY_MS,
      layout: 'floating',
      position: 'bottom-right',
      labels: getExtensionRatingLabels(),
    });

    stopWatch = watch(
      options.isContentRendered,
      (rendered) => {
        if (!mountedPrompt) return;

        if (!rendered) {
          mountedPrompt.hide();
          return;
        }

        if (!hasRecordedSessionUsage) {
          hasRecordedSessionUsage = true;
          void mountedPrompt.recordUsageAndSchedule();
        } else {
          void mountedPrompt.evaluateAndSchedule();
        }
      },
      { immediate: true, flush: 'post' },
    );
  });

  onBeforeUnmount(() => {
    stopWatch?.();
    stopWatch = null;
    mountedPrompt?.destroy();
    mountedPrompt = null;
    controller.destroy();
  });
}
