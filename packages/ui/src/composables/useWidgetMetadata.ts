import type { GridItemSize } from '@waka/core';
import { type ComputedRef, type InjectionKey, inject, provide } from 'vue';

export type WidgetMetadata = {
  pluginId: string;
  widgetId: string;
  instanceId: string;
  /** 实时占据的网格宽高（缩放预览期间也会同步更新） */
  size: GridItemSize;
  isEditing: boolean;
};

const WIDGET_METADATA_KEY: InjectionKey<ComputedRef<WidgetMetadata>> = Symbol('waka-widget-metadata');

export function provideWidgetMetadata(meta: ComputedRef<WidgetMetadata>): void {
  provide(WIDGET_METADATA_KEY, meta);
}

export function useWidgetMetadata(): ComputedRef<WidgetMetadata> | null {
  return inject(WIDGET_METADATA_KEY, null);
}
