import type {
  MountRatingPromptOptions,
  MountedRatingPrompt,
  RatingPromptLabels,
  RatingPromptLayout,
  RatingPromptPosition,
  RatingPromptSnapshot,
} from './types.ts';

export const RATING_PROMPT_TAG_NAME = 'extension-rating-prompt';

export const DEFAULT_RATING_PROMPT_LABELS: RatingPromptLabels = {
  title: 'Enjoying this extension?',
  message: 'Your rating helps others discover it on the store.',
  rateButton: 'Rate extension',
  laterButton: 'Later',
  dismissAriaLabel: 'Do not ask again',
  regionAriaLabel: 'Extension rating prompt',
};

const SVG_NS = 'http://www.w3.org/2000/svg';

const SHADOW_STYLES = `
:host {
  --ext-rating-bg: #1e1e1e;
  --ext-rating-fg: #e5e7eb;
  --ext-rating-muted: #9ca3af;
  --ext-rating-border: #3f3f46;
  --ext-rating-shadow: 0 10px 28px rgb(0 0 0 / 35%);
  --ext-rating-accent: #0e639c;
  --ext-rating-accent-hover: #1177bb;
  --ext-rating-accent-fg: #ffffff;
  --ext-rating-btn-bg: #2d2d30;
  --ext-rating-btn-bg-hover: #3e3e42;
  --ext-rating-btn-fg: #e5e7eb;
  --ext-rating-btn-border: #52525b;
  --ext-rating-star: #f59e0b;
  --ext-rating-offset-bottom: 16px;
  --ext-rating-offset-right: 16px;
  --ext-rating-offset-left: 16px;
  --ext-rating-offset-top: 16px;
  --ext-rating-z-index: 2147483640;
  --ext-rating-font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  display: block;
  font-family: var(--ext-rating-font-family);
  color: var(--ext-rating-fg);
}

:host([data-layout='floating']) {
  position: fixed;
  z-index: var(--ext-rating-z-index);
  max-width: min(340px, calc(100vw - 32px));
}

:host([data-layout='floating'][data-position='bottom-right']) {
  right: var(--ext-rating-offset-right);
  bottom: var(--ext-rating-offset-bottom);
}

:host([data-layout='floating'][data-position='bottom-left']) {
  bottom: var(--ext-rating-offset-bottom);
  left: var(--ext-rating-offset-left);
}

:host([data-layout='floating'][data-position='top-right']) {
  top: var(--ext-rating-offset-top);
  right: var(--ext-rating-offset-right);
}

:host([data-layout='floating'][data-position='top-left']) {
  top: var(--ext-rating-offset-top);
  left: var(--ext-rating-offset-left);
}

:host([data-layout='banner']) {
  width: 100%;
}

.card {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  background: var(--ext-rating-bg);
  border: 1px solid var(--ext-rating-border);
  border-radius: 10px;
  box-shadow: var(--ext-rating-shadow);
  animation: ext-rating-enter 0.2s ease-out;
}

:host([data-layout='banner']) .card {
  border-radius: 8px;
  box-shadow: none;
}

.header {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-top: 1px;
  color: var(--ext-rating-star);
  background: rgb(245 158 11 / 14%);
  border-radius: 7px;
}

.copy {
  flex: 1;
  min-width: 0;
}

.title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--ext-rating-fg);
}

.message {
  margin: 3px 0 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--ext-rating-muted);
}

.close-btn {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  margin: -2px -4px 0 0;
  color: var(--ext-rating-muted);
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 5px;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.close-btn:hover {
  color: var(--ext-rating-fg);
  background: var(--ext-rating-btn-bg-hover);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
  padding-left: 38px;
}

:host([data-layout='banner']) .actions {
  padding-left: 0;
}

.btn {
  padding: 6px 12px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.25;
  cursor: pointer;
  border-radius: 6px;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.btn-primary {
  color: var(--ext-rating-accent-fg);
  background: var(--ext-rating-accent);
  border: 1px solid var(--ext-rating-accent);
}

.btn-primary:hover {
  background: var(--ext-rating-accent-hover);
  border-color: var(--ext-rating-accent-hover);
}

.btn-secondary {
  color: var(--ext-rating-btn-fg);
  background: var(--ext-rating-btn-bg);
  border: 1px solid var(--ext-rating-btn-border);
}

.btn-secondary:hover {
  background: var(--ext-rating-btn-bg-hover);
}

.close-btn:focus-visible,
.btn:focus-visible {
  outline: 2px solid var(--ext-rating-accent);
  outline-offset: 2px;
}

@keyframes ext-rating-enter {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    animation: none;
  }
  .btn,
  .close-btn {
    transition: none;
  }
}
`;

function createStarIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute(
    'd',
    'M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z',
  );
  svg.appendChild(path);
  return svg;
}

function createCloseIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M18 6L6 18M6 6l12 12');
  svg.appendChild(path);
  return svg;
}

function mergeLabels(overrides?: Partial<RatingPromptLabels>): RatingPromptLabels {
  return {
    title: overrides?.title ?? DEFAULT_RATING_PROMPT_LABELS.title,
    message: overrides?.message ?? DEFAULT_RATING_PROMPT_LABELS.message,
    rateButton: overrides?.rateButton ?? DEFAULT_RATING_PROMPT_LABELS.rateButton,
    laterButton: overrides?.laterButton ?? DEFAULT_RATING_PROMPT_LABELS.laterButton,
    dismissAriaLabel: overrides?.dismissAriaLabel ?? DEFAULT_RATING_PROMPT_LABELS.dismissAriaLabel,
    regionAriaLabel: overrides?.regionAriaLabel ?? DEFAULT_RATING_PROMPT_LABELS.regionAriaLabel,
  };
}

interface ElementHandlers {
  onRate: () => void;
  onLater: () => void;
  onDismiss: () => void;
}

class ExtensionRatingPromptElement extends HTMLElement {
  private readonly shadow: ShadowRoot;
  private readonly regionEl: HTMLDivElement;
  private readonly titleEl: HTMLParagraphElement;
  private readonly messageEl: HTMLParagraphElement;
  private readonly closeBtnEl: HTMLButtonElement;
  private readonly rateBtnEl: HTMLButtonElement;
  private readonly laterBtnEl: HTMLButtonElement;
  private handlers: ElementHandlers | null = null;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = SHADOW_STYLES;

    this.regionEl = document.createElement('div');
    this.regionEl.className = 'card';
    this.regionEl.setAttribute('role', 'region');

    const header = document.createElement('div');
    header.className = 'header';

    const iconWrap = document.createElement('span');
    iconWrap.className = 'icon';
    iconWrap.appendChild(createStarIcon());

    const copy = document.createElement('div');
    copy.className = 'copy';

    this.titleEl = document.createElement('p');
    this.titleEl.className = 'title';

    this.messageEl = document.createElement('p');
    this.messageEl.className = 'message';

    copy.append(this.titleEl, this.messageEl);

    this.closeBtnEl = document.createElement('button');
    this.closeBtnEl.type = 'button';
    this.closeBtnEl.className = 'close-btn';
    this.closeBtnEl.appendChild(createCloseIcon());
    this.closeBtnEl.addEventListener('click', () => {
      this.handlers?.onDismiss();
    });

    header.append(iconWrap, copy, this.closeBtnEl);

    const actions = document.createElement('div');
    actions.className = 'actions';

    this.laterBtnEl = document.createElement('button');
    this.laterBtnEl.type = 'button';
    this.laterBtnEl.className = 'btn btn-secondary';
    this.laterBtnEl.addEventListener('click', () => {
      this.handlers?.onLater();
    });

    this.rateBtnEl = document.createElement('button');
    this.rateBtnEl.type = 'button';
    this.rateBtnEl.className = 'btn btn-primary';
    this.rateBtnEl.addEventListener('click', () => {
      this.handlers?.onRate();
    });

    actions.append(this.laterBtnEl, this.rateBtnEl);
    this.regionEl.append(header, actions);
    this.shadow.append(style, this.regionEl);
  }

  configure(options: {
    labels: RatingPromptLabels;
    canSnooze: boolean;
    layout: RatingPromptLayout;
    position: RatingPromptPosition;
    handlers: ElementHandlers;
  }): void {
    this.handlers = options.handlers;
    this.setAttribute('data-layout', options.layout);
    this.setAttribute('data-position', options.position);

    this.regionEl.setAttribute('aria-label', options.labels.regionAriaLabel);
    this.titleEl.textContent = options.labels.title;
    this.messageEl.textContent = options.labels.message;
    this.rateBtnEl.textContent = options.labels.rateButton;
    this.laterBtnEl.textContent = options.labels.laterButton;
    this.laterBtnEl.hidden = !options.canSnooze;
    this.closeBtnEl.setAttribute('aria-label', options.labels.dismissAriaLabel);
    this.closeBtnEl.setAttribute('title', options.labels.dismissAriaLabel);
  }
}

function ensureElementDefined(): void {
  if (typeof customElements === 'undefined') {
    throw new Error('Custom Elements API is not available in this environment.');
  }
  if (!customElements.get(RATING_PROMPT_TAG_NAME)) {
    customElements.define(RATING_PROMPT_TAG_NAME, ExtensionRatingPromptElement);
  }
}

/**
 * Mounts a Shadow DOM rating prompt controller onto the DOM (`document.body` by default),
 * handling delayed reveal, snooze/dismiss/rate actions, and cross-tab synchronization.
 */
export function mountRatingPrompt(options: MountRatingPromptOptions): MountedRatingPrompt {
  const { controller } = options;
  let labels = mergeLabels(options.labels);
  let layout: RatingPromptLayout = options.layout ?? 'floating';
  let position: RatingPromptPosition = options.position ?? 'bottom-right';
  const delayMs = options.delayMs ?? 1500;

  let element: ExtensionRatingPromptElement | null = null;
  let showTimer: ReturnType<typeof setTimeout> | null = null;
  let latestSnapshot: RatingPromptSnapshot | null = null;
  let destroyed = false;

  function clearShowTimer(): void {
    if (showTimer !== null) {
      clearTimeout(showTimer);
      showTimer = null;
    }
  }

  function removeElement(reason: 'rated' | 'snoozed' | 'dismissed' | 'sync' | 'destroy'): void {
    clearShowTimer();
    if (element) {
      element.remove();
      element = null;
      options.onHidden?.(reason);
    }
  }

  function renderSnapshot(snapshot: RatingPromptSnapshot): void {
    if (destroyed || !snapshot.shouldShow) {
      return;
    }
    if (options.canDisplay && !options.canDisplay()) {
      return;
    }

    ensureElementDefined();

    if (!element) {
      const created = document.createElement(RATING_PROMPT_TAG_NAME);
      if (!(created instanceof ExtensionRatingPromptElement)) {
        return;
      }
      element = created;
      const target = options.target ?? document.body;
      target.appendChild(element);
      options.onShown?.();
    }

    element.configure({
      labels,
      canSnooze: snapshot.canSnooze,
      layout,
      position,
      handlers: {
        onRate: () => {
          removeElement('rated');
          void controller.openStoreAndMarkRated();
        },
        onLater: () => {
          removeElement('snoozed');
          void controller.snooze();
        },
        onDismiss: () => {
          removeElement('dismissed');
          void controller.dismiss();
        },
      },
    });
  }

  function scheduleIfEligible(snapshot: RatingPromptSnapshot): void {
    latestSnapshot = snapshot;
    if (destroyed || !snapshot.shouldShow) {
      removeElement('sync');
      return;
    }
    if (element) {
      renderSnapshot(snapshot);
      return;
    }
    if (showTimer !== null) {
      return;
    }

    if (delayMs <= 0) {
      renderSnapshot(snapshot);
      return;
    }

    showTimer = setTimeout(() => {
      showTimer = null;
      if (latestSnapshot) {
        renderSnapshot(latestSnapshot);
      }
    }, delayMs);
  }

  const unsubscribe = controller.subscribe((snapshot) => {
    latestSnapshot = snapshot;
    if (!snapshot.shouldShow) {
      removeElement('sync');
    } else if (element) {
      renderSnapshot(snapshot);
    }
  });

  return {
    async evaluateAndSchedule(): Promise<void> {
      if (destroyed || !controller.isAvailable) {
        return;
      }
      const snapshot = await controller.getSnapshot();
      scheduleIfEligible(snapshot);
    },

    async recordUsageAndSchedule(): Promise<RatingPromptSnapshot> {
      const snapshot = await controller.recordUsage();
      scheduleIfEligible(snapshot);
      return snapshot;
    },

    updateLabels(nextLabels: Partial<RatingPromptLabels>): void {
      labels = mergeLabels({ ...labels, ...nextLabels });
      if (element && latestSnapshot) {
        renderSnapshot(latestSnapshot);
      }
    },

    updatePresentation(next: { layout?: RatingPromptLayout; position?: RatingPromptPosition }): void {
      if (next.layout) {
        layout = next.layout;
      }
      if (next.position) {
        position = next.position;
      }
      if (element && latestSnapshot) {
        renderSnapshot(latestSnapshot);
      }
    },

    hide(): void {
      removeElement('sync');
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      unsubscribe();
      removeElement('destroy');
    },
  };
}
