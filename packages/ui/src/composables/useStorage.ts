import type { CellDescriptor, CollectionAllQuery, CollectionItemQuery } from '@waka/core';
import { onScopeDispose, type ShallowRef, shallowRef } from 'vue';
import { useStartpageRuntime } from './usePlatform';

/**
 * Vue 3 版 useStorageValue：
 * - 内部使用 `storage.fork()` 防止自身写入触发订阅回声
 * - 基于 `shallowRef` 精确响应更新，在 `onScopeDispose` 自动清理订阅
 */
export function useStorageCell<T>(descriptor: CellDescriptor<T>): {
  value: ShallowRef<T>;
  set: (next: T) => Promise<void>;
} {
  const { storage } = useStartpageRuntime();
  const fork = storage.fork();
  const state = shallowRef<T>(fork.get(descriptor));

  const unsub = fork.subscribe(descriptor, (nextValue) => {
    state.value = nextValue;
  });
  onScopeDispose(unsub);

  const set = async (next: T) => {
    state.value = next;
    await fork.set(descriptor, next);
  };

  return { value: state, set };
}

export function useStorageItem<T>(query: CollectionItemQuery<T>): {
  value: ShallowRef<T | undefined>;
  set: (next: T) => Promise<void>;
  remove: () => Promise<void>;
} {
  const { storage } = useStartpageRuntime();
  const fork = storage.fork();
  const state = shallowRef<T | undefined>(fork.get(query));

  const unsub = fork.subscribe(query, (nextValue) => {
    state.value = nextValue;
  });
  onScopeDispose(unsub);

  const set = async (next: T) => {
    state.value = next;
    await fork.set(query, next);
  };

  const remove = async () => {
    state.value = undefined;
    await fork.delete(query);
  };

  return { value: state, set, remove };
}

export function useStorageCollection<T>(query: CollectionAllQuery<T>): {
  records: ShallowRef<Record<string, T>>;
} {
  const { storage } = useStartpageRuntime();
  const fork = storage.fork();
  const records = shallowRef<Record<string, T>>(fork.get(query));

  const unsub = fork.subscribe(query, (next) => {
    records.value = next;
  });
  onScopeDispose(unsub);

  return { records };
}
