import { describe, expect, it, vi } from 'vitest';
import type { KvChangeEvent, KvStoreAdapter } from '../platform/types';
import { createStorageEngine } from '../storage/engine';
import { startpageSchema } from '../storage/schema';

function createMemoryKv(): KvStoreAdapter {
  const data: Record<string, unknown> = {};
  const listeners = new Set<(changes: KvChangeEvent[]) => void>();
  return {
    async getAll() {
      return { ...data };
    },
    async get(keys) {
      const out: Record<string, unknown> = {};
      for (const k of keys) if (k in data) out[k] = data[k];
      return out;
    },
    async set(items) {
      const changes: KvChangeEvent[] = [];
      for (const [k, v] of Object.entries(items)) {
        changes.push({ key: k, oldValue: data[k], newValue: v });
        data[k] = v;
      }
      for (const l of listeners) l(changes);
    },
    async remove(keys) {
      for (const k of keys) delete data[k];
    },
    onChanged(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

describe('StorageEngine', () => {
  it('supports fork anti-echo, local persistence, and JSON backup import/export', async () => {
    const kv = createMemoryKv();
    const engine = createStorageEngine(kv);
    await engine.init();

    const forkA = engine.fork();
    const forkB = engine.fork();
    const spyA = vi.fn();
    const spyB = vi.fn();

    forkA.subscribe(startpageSchema.theme, spyA);
    forkB.subscribe(startpageSchema.theme, spyB);

    await forkA.set(startpageSchema.theme, 'Sakura');
    expect(spyA).not.toHaveBeenCalled();
    expect(spyB).toHaveBeenCalledWith('Sakura', expect.objectContaining({ source: 'local' }));

    await forkA.set(startpageSchema.stashEntries.byId('s1'), {
      id: 's1',
      stashId: 'default',
      title: 'Waka Startpage',
      url: 'https://example.com',
      createdAt: 1000,
    });

    const exported = engine.backup.exportJson();
    expect(exported.records.theme).toBeDefined();
    expect(exported.records['StashEntry:s1']).toBeDefined();

    // 在全新存储实例中恢复备份
    const engine2 = createStorageEngine(createMemoryKv());
    await engine2.init();
    await engine2.backup.importJson(exported);
    expect(engine2.get(startpageSchema.theme)).toBe('Sakura');
    expect(engine2.get(startpageSchema.stashEntries.byId('s1'))?.title).toBe('Waka Startpage');
  });
});
