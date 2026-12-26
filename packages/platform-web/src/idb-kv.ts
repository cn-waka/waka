import type { KvChangeEvent, KvStoreAdapter } from '@waka/core';

const DB_NAME = 'waka_startpage_kv';
const STORE_NAME = 'kv';
const CHANNEL_NAME = 'waka_startpage_kv_sync';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function cloneForIdb<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      return JSON.parse(JSON.stringify(value)) as T;
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Web / H5 端 KV 适配器：
 * - 底层使用 IndexedDB（容量远大于 localStorage，异步不阻塞渲染）
 * - 通过 BroadcastChannel 模拟 `browser.storage.onChanged`，实现同一浏览器多标签页秒级同步
 */
export function createWebKvAdapter(): KvStoreAdapter {
  const dbPromise = openDb();
  const listeners = new Set<(changes: KvChangeEvent[]) => void>();
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  if (channel) {
    channel.onmessage = (event: MessageEvent<KvChangeEvent[]>) => {
      if (!Array.isArray(event.data)) return;
      for (const listener of listeners) {
        listener(event.data);
      }
    };
  }

  return {
    async getAll() {
      const db = await dbPromise;
      return new Promise<Record<string, unknown>>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const result: Record<string, unknown> = {};
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            result[String(cursor.key)] = cursor.value;
            cursor.continue();
          } else {
            resolve(result);
          }
        };
        req.onerror = () => reject(req.error);
      });
    },

    async get(keys) {
      const db = await dbPromise;
      return new Promise<Record<string, unknown>>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const result: Record<string, unknown> = {};
        for (const key of keys) {
          const req = store.get(key);
          req.onsuccess = () => {
            if (req.result !== undefined) {
              result[key] = req.result;
            }
          };
        }
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
      });
    },

    async set(items) {
      const db = await dbPromise;
      const safeItems: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(items)) {
        safeItems[k] = cloneForIdb(v);
      }

      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const [key, value] of Object.entries(safeItems)) {
          store.put(value, key);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });

      const changes: KvChangeEvent[] = Object.entries(safeItems).map(([key, newValue]) => ({
        key,
        newValue,
      }));
      channel?.postMessage(changes);
    },

    async remove(keys) {
      const db = await dbPromise;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (const key of keys) {
          store.delete(key);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      const changes: KvChangeEvent[] = keys.map((key) => ({ key, newValue: undefined }));
      channel?.postMessage(changes);
    },

    onChanged(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
