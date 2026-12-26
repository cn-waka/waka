import type { KvStoreAdapter } from '../platform/types';
import { compareHlc, createHlc, generateNodeId, type HlcClock, type HlcState, type HlcTimestamp } from './hlc';
import {
  type CellDescriptor,
  type CollectionAllQuery,
  type CollectionDescriptor,
  type CollectionItemQuery,
  SCHEMA_VERSION,
  startpageSchema,
} from './schema';

const HLC_STATE_KEY = '__hlc_state';
const SCHEMA_VERSION_KEY = '__schema_version';

export type StorageRecord<T = unknown> = {
  hlc: HlcTimestamp;
  value: T | null;
  deleted?: boolean;
  brand?: string;
  writerId?: string;
};

export type ChangeSource = 'local' | 'external';
export type ChangeInfo = {
  source: ChangeSource;
  writerId?: string;
};

export type StorageQuery<T> = CellDescriptor<T> | CollectionItemQuery<T> | CollectionAllQuery<T>;

type ListenerEntry = {
  query: StorageQuery<unknown>;
  callback: (newValue: unknown, info: ChangeInfo) => void;
  forkId?: string;
};

function isStorageRecord(val: unknown): val is StorageRecord<unknown> {
  return (
    typeof val === 'object' &&
    val !== null &&
    'hlc' in val &&
    typeof (val as StorageRecord).hlc === 'object' &&
    (val as StorageRecord).hlc !== null
  );
}

function isKeyBackupEligible(key: string): boolean {
  for (const descriptor of Object.values(startpageSchema)) {
    if (descriptor.kind === 'cell' && descriptor.key === key) {
      return descriptor.includedInBackup;
    }
    if (descriptor.kind === 'collection' && key.startsWith(`${descriptor.keyPrefix}:`)) {
      return descriptor.includedInBackup;
    }
  }
  return false;
}

export interface StorageFork {
  readonly forkId: string;
  get<T>(query: CellDescriptor<T>): T;
  get<T>(query: CollectionItemQuery<T>): T | undefined;
  get<T>(query: CollectionAllQuery<T>): Record<string, T>;
  set<T>(query: CellDescriptor<T>, value: T): Promise<void>;
  set<T>(query: CollectionItemQuery<T>, value: T): Promise<void>;
  delete<T>(query: CollectionItemQuery<T>): Promise<void>;
  subscribe<T>(query: CellDescriptor<T>, callback: (value: T, info: ChangeInfo) => void): () => void;
  subscribe<T>(query: CollectionItemQuery<T>, callback: (value: T | undefined, info: ChangeInfo) => void): () => void;
  subscribe<T>(
    query: CollectionAllQuery<T>,
    callback: (value: Record<string, T>, info: ChangeInfo) => void,
  ): () => void;
}

export interface StorageEngine extends StorageFork {
  init(): Promise<void>;
  fork(): StorageFork;
  destroy(): void;
  backup: {
    exportJson(): { schemaVersion: number; exportedAt: string; records: Record<string, StorageRecord<unknown>> };
    importJson(payload: { records: Record<string, StorageRecord<unknown>> }): Promise<void>;
  };
}

export function createStorageEngine(kv: KvStoreAdapter): StorageEngine {
  let cache: Record<string, unknown> = {};
  let hlc: HlcClock | null = null;
  let initialized = false;
  let unsubExternal: (() => void) | null = null;

  const listeners = new Set<ListenerEntry>();
  const pendingPersistKeys = new Set<string>();
  let persistPromise: Promise<void> | null = null;
  let resolvePersist: (() => void) | null = null;

  function ensureClock(): HlcClock {
    if (!hlc) {
      const saved = cache[HLC_STATE_KEY] as HlcState | undefined;
      if (saved?.nodeId && saved.last) {
        hlc = createHlc(saved.nodeId, saved.last);
      } else {
        hlc = createHlc(generateNodeId());
      }
    }
    return hlc;
  }

  function schedulePersist(key: string): void {
    pendingPersistKeys.add(key);
    if (!persistPromise) {
      persistPromise = new Promise<void>((resolve) => {
        resolvePersist = resolve;
      });
      queueMicrotask(flushPersist);
    }
  }

  async function flushPersist(): Promise<void> {
    const resolve = resolvePersist;
    persistPromise = null;
    resolvePersist = null;
    if (pendingPersistKeys.size === 0) {
      resolve?.();
      return;
    }
    const batch: Record<string, unknown> = {};
    for (const key of pendingPersistKeys) {
      batch[key] = cache[key];
    }
    pendingPersistKeys.clear();
    try {
      await kv.set(batch);
    } finally {
      resolve?.();
    }
  }

  function readCell<T>(descriptor: CellDescriptor<T>): T {
    const raw = cache[descriptor.key];
    if (!isStorageRecord(raw) || raw.deleted || raw.value === null || raw.value === undefined) {
      return descriptor.defaultValue;
    }
    const parsed = descriptor.schema.safeParse(raw.value);
    return parsed.success ? parsed.data : descriptor.defaultValue;
  }

  function readCollectionItem<T>(query: CollectionItemQuery<T>): T | undefined {
    const raw = cache[query.key];
    if (!isStorageRecord(raw) || raw.deleted || raw.value === null || raw.value === undefined) {
      return undefined;
    }
    const parsed = query.descriptor.schema.safeParse(raw.value);
    return parsed.success ? parsed.data : undefined;
  }

  function readCollectionAll<T>(descriptor: CollectionDescriptor<T>): Record<string, T> {
    const prefix = `${descriptor.keyPrefix}:`;
    const result: Record<string, T> = {};
    for (const [key, raw] of Object.entries(cache)) {
      if (!key.startsWith(prefix)) continue;
      if (!isStorageRecord(raw) || raw.deleted || raw.value === null || raw.value === undefined) continue;
      const id = key.slice(prefix.length);
      const parsed = descriptor.schema.safeParse(raw.value);
      if (parsed.success) {
        result[id] = parsed.data;
      }
    }
    return result;
  }

  function readQuery(query: StorageQuery<unknown>): unknown {
    if (query.kind === 'cell') return readCell(query);
    if (query.kind === 'collection-item') return readCollectionItem(query);
    return readCollectionAll(query.descriptor);
  }

  function matchesKey(query: StorageQuery<unknown>, changedKey: string): boolean {
    if (query.kind === 'cell') return query.key === changedKey;
    if (query.kind === 'collection-item') return query.key === changedKey;
    return changedKey.startsWith(`${query.descriptor.keyPrefix}:`);
  }

  function notifyKey(changedKey: string, info: ChangeInfo): void {
    for (const entry of listeners) {
      if (!matchesKey(entry.query, changedKey)) continue;
      // 抗回声：同一 fork 发起的本地写入不回推给自身订阅器
      if (info.source === 'local' && entry.forkId && info.writerId === entry.forkId) {
        continue;
      }
      entry.callback(readQuery(entry.query), info);
    }
  }

  async function writeKey(
    key: string,
    value: unknown,
    options: { deleted?: boolean; brand?: string; writerId?: string },
  ): Promise<void> {
    const clock = ensureClock();
    const ts = clock.tick();
    const record: StorageRecord<unknown> = {
      hlc: ts,
      value: options.deleted ? null : value,
      deleted: options.deleted ?? false,
      brand: options.brand,
      writerId: options.writerId,
    };
    cache[key] = record;
    cache[HLC_STATE_KEY] = clock.getState();
    schedulePersist(key);
    schedulePersist(HLC_STATE_KEY);

    notifyKey(key, { source: 'local', writerId: options.writerId });
    await persistPromise;
  }

  function createForkApi(forkId: string): StorageFork {
    return {
      forkId,
      get(query: StorageQuery<unknown>) {
        return readQuery(query) as never;
      },
      async set(query: CellDescriptor<unknown> | CollectionItemQuery<unknown>, value: unknown) {
        if (query.kind === 'cell') {
          const validated = query.schema.parse(value);
          await writeKey(query.key, validated, { writerId: forkId });
        } else {
          const validated = query.descriptor.schema.parse(value);
          await writeKey(query.key, validated, {
            brand: query.descriptor.brand,
            writerId: forkId,
          });
        }
      },
      async delete(query: CollectionItemQuery<unknown>) {
        await writeKey(query.key, null, {
          deleted: true,
          brand: query.descriptor.brand,
          writerId: forkId,
        });
      },
      subscribe: ((query: StorageQuery<unknown>, callback: (value: unknown, info: ChangeInfo) => void) => {
        const entry: ListenerEntry = { query, callback, forkId };
        listeners.add(entry);
        return () => {
          listeners.delete(entry);
        };
      }) as StorageFork['subscribe'],
    };
  }

  const rootFork = createForkApi(`root-${generateNodeId()}`);

  const engine: StorageEngine = {
    ...rootFork,

    async init() {
      if (initialized) return;
      cache = await kv.getAll();
      if (!cache[SCHEMA_VERSION_KEY]) {
        cache[SCHEMA_VERSION_KEY] = SCHEMA_VERSION;
        await kv.set({ [SCHEMA_VERSION_KEY]: SCHEMA_VERSION });
      }
      ensureClock();

      unsubExternal = kv.onChanged((changes) => {
        const clock = ensureClock();
        for (const change of changes) {
          if (change.key === HLC_STATE_KEY || change.key === SCHEMA_VERSION_KEY) {
            if (change.newValue !== undefined) {
              cache[change.key] = change.newValue;
            }
            continue;
          }
          if (isStorageRecord(change.newValue)) {
            const current = cache[change.key];
            // 仅当同浏览器其他标签页的时间戳严格更新时覆盖本地缓存
            if (isStorageRecord(current) && compareHlc(change.newValue.hlc, current.hlc) <= 0) {
              continue;
            }
            clock.receive(change.newValue.hlc);
            cache[change.key] = change.newValue;
            notifyKey(change.key, { source: 'external', writerId: change.newValue.writerId });
          }
        }
      });

      initialized = true;
    },

    fork() {
      return createForkApi(`fork-${generateNodeId()}`);
    },

    destroy() {
      unsubExternal?.();
      unsubExternal = null;
      listeners.clear();
      initialized = false;
    },

    backup: {
      exportJson() {
        const records: Record<string, StorageRecord<unknown>> = {};
        for (const [key, raw] of Object.entries(cache)) {
          if (isStorageRecord(raw) && isKeyBackupEligible(key)) {
            records[key] = raw;
          }
        }
        return {
          schemaVersion: SCHEMA_VERSION,
          exportedAt: new Date().toISOString(),
          records,
        };
      },

      async importJson(payload) {
        const clock = ensureClock();
        const changedKeys: string[] = [];
        for (const [key, record] of Object.entries(payload.records)) {
          if (!isStorageRecord(record) || !isKeyBackupEligible(key)) continue;
          const ts = clock.tick();
          cache[key] = { ...record, hlc: ts };
          schedulePersist(key);
          changedKeys.push(key);
        }
        cache[HLC_STATE_KEY] = clock.getState();
        schedulePersist(HLC_STATE_KEY);
        await persistPromise;
        for (const key of changedKeys) {
          notifyKey(key, { source: 'external' });
        }
      },
    },
  };

  return engine;
}
