import { beforeEach, vi } from 'vitest';

export const mockBrowser = {
  runtime: {
    sendMessage: vi.fn(),
    getURL: vi.fn((path: string) => `chrome-extension://dummy-id${path}`),
    onMessage: {
      addListener: vi.fn(),
      removeListener: vi.fn(),
    },
    onInstalled: {
      addListener: vi.fn(),
    },
  },
  action: {
    onClicked: {
      addListener: vi.fn(),
    },
  },
  commands: {
    onCommand: {
      addListener: vi.fn(),
    },
  },
  extension: {
    isAllowedFileSchemeAccess: vi.fn().mockResolvedValue(true),
  },
  storage: {
    sync: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
    },
    local: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
    },
    session: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
      remove: vi.fn().mockResolvedValue(undefined),
    },
    onChanged: {
      addListener: vi.fn(),
      removeListener: vi.fn(),
    },
  },
  contextMenus: {
    create: vi.fn(),
    remove: vi.fn().mockResolvedValue(undefined),
    removeAll: vi.fn().mockResolvedValue(undefined),
    onClicked: {
      addListener: vi.fn(),
    },
  },
  scripting: {
    executeScript: vi.fn().mockResolvedValue([]),
  },
  tabs: {
    query: vi.fn().mockResolvedValue([]),
    create: vi.fn().mockResolvedValue({ id: 1 }),
    update: vi.fn().mockResolvedValue({ id: 1 }),
    get: vi.fn().mockResolvedValue({ id: 1 }),
    onRemoved: {
      addListener: vi.fn(),
    },
    onUpdated: {
      addListener: vi.fn(),
    },
  },
};

vi.mock('wxt/browser', () => ({
  browser: mockBrowser,
}));

vi.mock('#imports', () => ({
  defineBackground: (fn: unknown) => fn,
}));

vi.mock('#i18n', () => ({
  i18n: {
    t: (key: string, substitutions?: unknown[]) =>
      substitutions && substitutions.length > 0 ? `${key}:${substitutions.join(',')}` : key,
  },
}));

beforeEach(() => {
  mockBrowser.extension.isAllowedFileSchemeAccess.mockResolvedValue(true);
  mockBrowser.storage.sync.get.mockResolvedValue({});
  mockBrowser.storage.local.get.mockResolvedValue({});
  mockBrowser.storage.session.get.mockResolvedValue({});
});
