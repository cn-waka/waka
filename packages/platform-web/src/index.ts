import type {
  BrowserEngine,
  MessageBusAdapter,
  PlatformAdapter,
  PlatformCapability,
  PlatformKind,
  PluginMessageHandler,
  SchedulerAdapter,
} from '@waka/core';
import { createWebKvAdapter } from './idb-kv';
import { createWebFileStoreAdapter } from './opfs-files';

export type WebPlatformOptions = {
  /** 可选跨域代理前缀（未配置时直接 fetch） */
  proxyBaseUrl?: string;
  /** 可覆盖判定：移动端 H5 或桌面 Web */
  kind?: PlatformKind;
};

function detectBrowserEngine(): BrowserEngine {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('firefox')) return 'firefox';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'safari';
  if (ua.includes('chrome') || ua.includes('edg')) return 'chrome';
  return 'other';
}

function detectPlatformKind(): PlatformKind {
  if (typeof window === 'undefined') return 'web';
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return window.innerWidth < 768 || isCoarsePointer ? 'h5' : 'web';
}

function createInMemoryMessageBus(): MessageBusAdapter {
  const handlers = new Map<string, PluginMessageHandler>();
  const keyOf = (pluginId: string, command: string) => `${pluginId}:${command}`;

  return {
    registerHandler(pluginId, command, handler) {
      handlers.set(keyOf(pluginId, command), handler);
    },
    async send<Args, Result>(pluginId: string, command: string, args: Args): Promise<Result> {
      const handler = handlers.get(keyOf(pluginId, command));
      if (!handler) {
        throw new Error(`No local handler registered for ${pluginId}:${command}`);
      }
      return (await handler(args)) as Result;
    },
  };
}

function createForegroundScheduler(): SchedulerAdapter {
  return {
    schedule(_name, intervalMinutes, callback) {
      const ms = Math.max(1, intervalMinutes) * 60_000;
      let lastRun = Date.now();
      const timer = setInterval(() => {
        lastRun = Date.now();
        void callback();
      }, ms);

      const onVisible = () => {
        if (document.visibilityState === 'visible' && Date.now() - lastRun >= ms) {
          lastRun = Date.now();
          void callback();
        }
      };
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', onVisible);
      }

      return () => {
        clearInterval(timer);
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', onVisible);
        }
      };
    },
  };
}

export function createWebPlatformAdapter(options: WebPlatformOptions = {}): PlatformAdapter {
  const kind = options.kind ?? detectPlatformKind();
  const proxyBase = options.proxyBaseUrl?.replace(/\/$/, '') ?? '';

  const capabilities = new Set<PlatformCapability>(['web:pwa', 'web:shareTarget']);

  return {
    kind,
    browser: detectBrowserEngine(),
    capabilities,
    kv: createWebKvAdapter(),
    files: createWebFileStoreAdapter(),
    messaging: createInMemoryMessageBus(),
    scheduler: createForegroundScheduler(),

    hasCapability(cap) {
      return capabilities.has(cap);
    },

    getAssetUrl(path) {
      return path.startsWith('/') ? path : `/${path}`;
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
      window.open(url, '_blank', 'noopener,noreferrer');
    },

    async fetchCors(url, init) {
      if (proxyBase) {
        return fetch(`${proxyBase}/proxy/fetch?url=${encodeURIComponent(url)}`, init);
      }
      return fetch(url, init);
    },
  };
}
