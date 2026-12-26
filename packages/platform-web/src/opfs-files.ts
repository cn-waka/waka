import type { FileStoreAdapter } from '@waka/core';

const BLOB_DB_NAME = 'waka_startpage_blobs';
const BLOB_STORE = 'files';

function openBlobDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(BLOB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(BLOB_STORE)) {
        req.result.createObjectStore(BLOB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function createIdbBlobStore(): FileStoreAdapter {
  const dbPromise = openBlobDb();
  return {
    async write(path, blob) {
      const db = await dbPromise;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(BLOB_STORE, 'readwrite');
        tx.objectStore(BLOB_STORE).put(blob, path);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },
    async read(path) {
      const db = await dbPromise;
      return new Promise<Blob | null>((resolve, reject) => {
        const tx = db.transaction(BLOB_STORE, 'readonly');
        const req = tx.objectStore(BLOB_STORE).get(path);
        req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
        req.onerror = () => reject(req.error);
      });
    },
    async remove(path) {
      const db = await dbPromise;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(BLOB_STORE, 'readwrite');
        tx.objectStore(BLOB_STORE).delete(path);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    },
    async exists(path) {
      const blob = await this.read(path);
      return blob !== null;
    },
    async list() {
      const db = await dbPromise;
      return new Promise<string[]>((resolve, reject) => {
        const tx = db.transaction(BLOB_STORE, 'readonly');
        const req = tx.objectStore(BLOB_STORE).getAllKeys();
        req.onsuccess = () => resolve(req.result.map(String));
        req.onerror = () => reject(req.error);
      });
    },
  };
}

/**
 * Web / H5 文件存储适配器：
 * 优先使用 OPFS（性能与配额最优），在无痕模式或受限移动端 WebView 中自动回退到 IndexedDB Blob。
 */
export function createWebFileStoreAdapter(): FileStoreAdapter {
  const fallback = createIdbBlobStore();

  async function getOpfsRoot(): Promise<FileSystemDirectoryHandle | null> {
    try {
      if (typeof navigator === 'undefined' || !navigator.storage?.getDirectory) return null;
      return await navigator.storage.getDirectory();
    } catch {
      return null;
    }
  }

  return {
    async write(path, blob) {
      const root = await getOpfsRoot();
      if (!root) return fallback.write(path, blob);
      try {
        const handle = await root.getFileHandle(path, { create: true });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
      } catch {
        await fallback.write(path, blob);
      }
    },

    async read(path) {
      const root = await getOpfsRoot();
      if (!root) return fallback.read(path);
      try {
        const handle = await root.getFileHandle(path);
        return await handle.getFile();
      } catch {
        return fallback.read(path);
      }
    },

    async remove(path) {
      const root = await getOpfsRoot();
      if (!root) return fallback.remove(path);
      try {
        await root.removeEntry(path);
        return true;
      } catch {
        return fallback.remove(path);
      }
    },

    async exists(path) {
      return (await this.read(path)) !== null;
    },

    async list() {
      const root = await getOpfsRoot();
      if (!root) return fallback.list();
      const names: string[] = [];
      try {
        const entries = (root as unknown as { keys: () => AsyncIterable<string> }).keys();
        for await (const name of entries) names.push(name);
        return names;
      } catch {
        return fallback.list();
      }
    },
  };
}
