import type { GridItemSize, PlatformAdapter, PlatformCapability } from '@waka/core';
import { type Component, markRaw } from 'vue';
import type { z } from 'zod';

export type WidgetResizable =
  | boolean
  | {
      min?: Partial<GridItemSize>;
      max?: Partial<GridItemSize>;
    };

export type WidgetAppearance = {
  size: GridItemSize;
  resizable: WidgetResizable;
  mobileColSpan?: 1 | 2;
};

export type WidgetConfigScreenProps<Config extends Record<string, unknown> = Record<string, unknown>> = {
  instanceId?: string;
  widgetId: string;
  currentConfig?: Config;
  saveConfiguration: (config: Config) => void | Promise<void>;
};

export type WidgetDefinitionInput<
  Id extends string = string,
  Config extends Record<string, unknown> = Record<string, unknown>,
> = {
  id: Id;
  nameKey: string;
  description?: string;
  schema?: z.ZodType<Config>;
  defaultConfig: Config;
  /** 声明此 Widget 依赖的平台能力（为空则三端全部可用） */
  requiredCapabilities?: PlatformCapability[];
  appearance: WidgetAppearance;
  component: Component;
  /** 可选专属属性配置页组件（在编辑小部件 & 两步式添加向导中复用） */
  configurationScreen?: Component | null;
};

export type WidgetDefinition<
  Id extends string = string,
  Config extends Record<string, unknown> = Record<string, unknown>,
> = WidgetDefinitionInput<Id, Config> & {
  decode: (raw: unknown) => Config;
  encode: (config: unknown) => Record<string, unknown>;
};

export type PluginDefinition<Id extends string = string> = {
  id: Id;
  name: string;
  icon: string;
  requiredCapabilities?: PlatformCapability[];
  widgets: readonly WidgetDefinition<string, Record<string, unknown>>[];
};

export function resolveResizeBounds(resizable: WidgetResizable): {
  enabled: boolean;
  minWidth: number;
  minHeight: number;
  maxWidth: number;
  maxHeight: number;
} {
  if (!resizable) {
    return { enabled: false, minWidth: 1, minHeight: 1, maxWidth: 1, maxHeight: 1 };
  }
  if (resizable === true) {
    return { enabled: true, minWidth: 1, minHeight: 1, maxWidth: 12, maxHeight: 12 };
  }
  return {
    enabled: true,
    minWidth: resizable.min?.width ?? 1,
    minHeight: resizable.min?.height ?? 1,
    maxWidth: resizable.max?.width ?? 12,
    maxHeight: resizable.max?.height ?? 12,
  };
}

export function defineWidget<
  Id extends string,
  Config extends Record<string, unknown> = Record<string, unknown>,
>(def: WidgetDefinitionInput<Id, Config>): WidgetDefinition<Id, Config> {
  const decode = (raw: unknown): Config => {
    const merged =
      raw && typeof raw === 'object' ? { ...def.defaultConfig, ...(raw as Record<string, unknown>) } : def.defaultConfig;
    if (!def.schema) return merged as Config;
    return def.schema.parse(merged);
  };

  const encode = (config: unknown): Record<string, unknown> => {
    if (!def.schema) return (config ?? {}) as Record<string, unknown>;
    return def.schema.parse(config) as Record<string, unknown>;
  };

  return {
    ...def,
    // 防止 Vue 响应式系统递归代理组件对象
    component: markRaw(def.component),
    configurationScreen: def.configurationScreen ? markRaw(def.configurationScreen) : null,
    decode,
    encode,
  };
}

export function definePlugin<Id extends string>(def: PluginDefinition<Id>): PluginDefinition<Id> {
  return {
    ...def,
    widgets: def.widgets.map((w) => ({
      ...w,
      component: markRaw(w.component),
      configurationScreen: w.configurationScreen ? markRaw(w.configurationScreen) : null,
    })),
  };
}

export function isSupportedOnPlatform(
  required: PlatformCapability[] | undefined,
  platform: PlatformAdapter,
): boolean {
  if (!required || required.length === 0) return true;
  return required.every((cap) => platform.hasCapability(cap));
}
