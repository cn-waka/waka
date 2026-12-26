import type {
  BrowserEngine,
  FileStoreAdapter,
  KvChangeEvent,
  KvStoreAdapter,
  MessageBusAdapter,
  PlatformAdapter,
  PlatformCapability,
  PluginMessageHandler,
  SchedulerAdapter,
} from '@waka/core';
import browser from 'webextension-polyfill';

function detectExtBrowser(): BrowserEngine {
  if (typeof navigator === 'undefined') return 'chrome';
  return navigator.userAgent.toLowerCase().includes('firefox') ? 'firefox' : 'chrome';
}

function createExtensionKvAdapter(): KvStoreAdapter {
  return {
    async getAll() {
      return (await browser.storage.local.get(null)) as Record<string, unknown>;
    },
    async get(keys) {
      return (await browser.storage.local.get(keys)) as Record<string, unknown>;
    },
    async set(items) {
      await browser.storage.local.set(items);
    },
    async remove(keys) {
      await browser.storage.local.remove(keys);
    },
    onChanged(listener) {
      const handler = (changes: Record<string, browser.Storage.StorageChange>, areaName: string) => {
        if (areaName !== 'local') return;
        const events: KvChangeEvent[] = Object.entries(changes).map(([key, change]) => ({
          key,
          oldValue: change.oldValue,
          newValue: change.newValue,
        }));
        listener(events);
      };
      browser.storage.onChanged.addListener(handler);
      return () => browser.storage.onChanged.removeListener(handler);
    },
  };
}

function createOpfsFileStoreAdapter(): FileStoreAdapter {
  return {
    async write(path, blob) {
      const root = await navigator.storage.getDirectory();
      const handle = await root.getFileHandle(path, { create: true });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    },
    async read(path) {
      try {
        const root = await navigator.storage.getDirectory();
        const handle = await root.getFileHandle(path);
        return await handle.getFile();
      } catch {
        return null;
      }
    },
    async remove(path) {
      try {
        const root = await navigator.storage.getDirectory();
        await root.removeEntry(path);
        return true;
      } catch {
        return false;
      }
    },
    async exists(path) {
      return (await this.read(path)) !== null;
    },
    async list() {
      const root = await navigator.storage.getDirectory();
      const names: string[] = [];
      const entries = (root as unknown as { keys: () => AsyncIterable<string> }).keys();
      for await (const name of entries) names.push(name);
      return names;
    },
  };
}

function createExtensionMessageBus(): MessageBusAdapter {
  const localHandlers = new Map<string, PluginMessageHandler>();
  const keyOf = (pluginId: string, command: string) => `${pluginId}:${command}`;

  return {
    registerHandler(pluginId, command, handler) {
      localHandlers.set(keyOf(pluginId, command), handler);
    },
    async send<Args, Result>(pluginId: string, command: string, args: Args): Promise<Result> {
      const local = localHandlers.get(keyOf(pluginId, command));
      if (local) {
        return (await local(args)) as Result;
      }
      return (await browser.runtime.sendMessage({
        type: 'plugin-command',
        pluginId,
        command,
        args,
      })) as Result;
    },
  };
}

function createExtensionScheduler(): SchedulerAdapter {
  return {
    schedule(name, intervalMinutes, callback) {
      const alarmName = `waka:${name}`;
      browser.alarms.create(alarmName, { periodInMinutes: Math.max(1, intervalMinutes) });
      const listener = (alarm: browser.Alarms.Alarm) => {
        if (alarm.name === alarmName) void callback();
      };
      browser.alarms.onAlarm.addListener(listener);
      return () => {
        browser.alarms.onAlarm.removeListener(listener);
        void browser.alarms.clear(alarmName);
      };
    },
  };
}

export function createExtensionPlatformAdapter(): PlatformAdapter {
  const extBrowser = detectExtBrowser();
  const capabilities = new Set<PlatformCapability>([
    'extension:tabs',
    'extension:tabGroups',
    'extension:sessions',
    'extension:bookmarks',
    'extension:topSites',
    'extension:contextMenus',
    'extension:dnr',
  ]);
  if (extBrowser === 'chrome') {
    capabilities.add('extension:systemStatus');
  }

  return {
    kind: 'extension',
    browser: extBrowser,
    capabilities,
    kv: createExtensionKvAdapter(),
    files: createOpfsFileStoreAdapter(),
    messaging: createExtensionMessageBus(),
    scheduler: createExtensionScheduler(),

    hasCapability(cap) {
      return capabilities.has(cap);
    },

    getAssetUrl(path) {
      return browser.runtime.getURL(path.replace(/^\//, ''));
    },

    getFaviconUrl(pageUrl, size = 64) {
      try {
        const host = new URL(pageUrl).host;
        return `https://favicon.vemetric.com/${encodeURIComponent(host)}?size=${size}`;
      } catch {
        return '';
      }
    },

    async openUrl(url, openOptions) {
      if (openOptions?.newTab === false) {
        window.location.href = url;
        return;
      }
      await browser.tabs.create({ url, active: openOptions?.active ?? true });
    },

    async fetchCors(url, init) {
      // 插件具备宿主权限，可直接 fetch 跨域地址
      return fetch(url, init);
    },
  };
}
