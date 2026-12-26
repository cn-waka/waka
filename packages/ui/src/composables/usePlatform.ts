import type { PlatformAdapter, StorageEngine } from '@waka/core';
import { type InjectionKey, inject, provide } from 'vue';

export type StartpageRuntime = {
  platform: PlatformAdapter;
  storage: StorageEngine;
};

export const STARTPAGE_RUNTIME_KEY: InjectionKey<StartpageRuntime> = Symbol('waka-startpage-runtime');

export function provideStartpageRuntime(runtime: StartpageRuntime): void {
  provide(STARTPAGE_RUNTIME_KEY, runtime);
}

export function useStartpageRuntime(): StartpageRuntime {
  const runtime = inject(STARTPAGE_RUNTIME_KEY);
  if (!runtime) {
    throw new Error('useStartpageRuntime() must be called inside a mounted Startpage runtime');
  }
  return runtime;
}
