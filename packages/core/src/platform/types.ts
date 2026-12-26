export type PlatformKind = 'extension' | 'web' | 'h5';

export type BrowserEngine = 'chrome' | 'firefox' | 'safari' | 'other';

export type PlatformCapability =
  | 'extension:tabs'
  | 'extension:tabGroups'
  | 'extension:sessions'
  | 'extension:bookmarks'
  | 'extension:topSites'
  | 'extension:systemStatus'
  | 'extension:dnr'
  | 'extension:contextMenus'
  | 'web:shareTarget'
  | 'web:pwa'
  | 'bff:rssProxy'
  | 'bff:faviconProxy'
  | 'bff:statusProbe';

export type KvChangeEvent = {
  key: string;
  oldValue?: unknown;
  newValue?: unknown;
};

export interface KvStoreAdapter {
  getAll(): Promise<Record<string, unknown>>;
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string[]): Promise<void>;
  onChanged(listener: (changes: KvChangeEvent[]) => void): () => void;
}

export interface FileStoreAdapter {
  write(path: string, blob: Blob): Promise<void>;
  read(path: string): Promise<Blob | null>;
  remove(path: string): Promise<boolean>;
  exists(path: string): Promise<boolean>;
  list(): Promise<string[]>;
}

export type PluginMessageHandler<Args = unknown, Result = unknown> = (
  args: Args,
  context?: { senderTabId?: number },
) => Promise<Result> | Result;

export interface MessageBusAdapter {
  registerHandler(pluginId: string, command: string, handler: PluginMessageHandler): void;
  send<Args = unknown, Result = unknown>(
    pluginId: string,
    command: string,
    args: Args,
  ): Promise<Result>;
}

export interface SchedulerAdapter {
  schedule(name: string, intervalMinutes: number, callback: () => void | Promise<void>): () => void;
}

export interface PlatformAdapter {
  readonly kind: PlatformKind;
  readonly browser: BrowserEngine;
  readonly capabilities: ReadonlySet<PlatformCapability>;
  readonly kv: KvStoreAdapter;
  readonly files: FileStoreAdapter;
  readonly messaging: MessageBusAdapter;
  readonly scheduler: SchedulerAdapter;

  hasCapability(capability: PlatformCapability): boolean;
  getAssetUrl(path: string): string;
  getFaviconUrl(pageUrl: string, size?: number): string;
  openUrl(url: string, options?: { newTab?: boolean; active?: boolean }): Promise<void>;
  fetchCors(url: string, init?: RequestInit): Promise<Response>;
}
