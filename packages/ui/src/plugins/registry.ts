import type { PlatformAdapter, WidgetInFolder } from '@waka/core';
import { z } from 'zod';
import BookmarkWidget from './builtin/bookmark/BookmarkWidget.vue';
import BookmarkWidgetConfig from './builtin/bookmark/BookmarkWidgetConfig.vue';
import ClockWidget from './builtin/datetime/ClockWidget.vue';
import ClockWidgetConfig from './builtin/datetime/ClockWidgetConfig.vue';
import FocusWidget from './builtin/motivation/FocusWidget.vue';
import YearProgressWidget from './builtin/motivation/YearProgressWidget.vue';
import NotesWidget from './builtin/notes/NotesWidget.vue';
import NotesWidgetConfig from './builtin/notes/NotesWidgetConfig.vue';
import RssWidget from './builtin/rss/RssWidget.vue';
import RssWidgetConfig from './builtin/rss/RssWidgetConfig.vue';
import StashWidget from './builtin/stash/StashWidget.vue';
import StashWidgetConfig from './builtin/stash/StashWidgetConfig.vue';
import TasksWidget from './builtin/tasks/TasksWidget.vue';
import TasksWidgetConfig from './builtin/tasks/TasksWidgetConfig.vue';
import {
  definePlugin,
  defineWidget,
  isSupportedOnPlatform,
  type PluginDefinition,
  type WidgetDefinition,
} from './define';

const clockConfigSchema = z.object({
  city: z.string().default('Shanghai'),
  timeZone: z.string().default('Asia/Shanghai'),
  timeFormat: z.enum(['24h', '24h-sec', '12h']).default('24h'),
  showDate: z.boolean().default(true),
});

const tasksConfigSchema = z.object({
  title: z.string().default('今日待办'),
  compactView: z.boolean().default(false),
});

const notesConfigSchema = z.object({
  placeholderTitle: z.string().default('随手笔记'),
  fontSize: z.enum(['sm', 'base', 'lg']).default('sm'),
});

const bookmarkConfigSchema = z.object({
  title: z.string().min(1),
  url: z.string().min(1),
  emoji: z.string().optional(),
  checkStatus: z.boolean().default(false),
  openInNewTab: z.boolean().default(true),
});

const stashConfigSchema = z.object({
  title: z.string().default('Tab Stash'),
  compactView: z.boolean().default(false),
});

const rssConfigSchema = z.object({
  title: z.string().default('RSS 订阅'),
  feedUrls: z.array(z.string().min(1)).min(1),
  compactView: z.boolean().default(false),
});

export const datetimePlugin = definePlugin({
  id: 'datetime-plugin',
  name: '时钟',
  icon: 'clock',
  widgets: [
    defineWidget({
      id: 'clock-m',
      nameKey: 'widgets.clock',
      description: '世界时钟与日期（可自定义时区、格式及 1×1 ~ 3×2 网格尺寸）',
      schema: clockConfigSchema,
      defaultConfig: { city: 'Shanghai', timeZone: 'Asia/Shanghai', timeFormat: '24h', showDate: true },
      appearance: {
        size: { width: 2, height: 2 },
        resizable: { min: { width: 1, height: 1 }, max: { width: 3, height: 2 } },
        mobileColSpan: 2,
      },
      component: ClockWidget,
      configurationScreen: ClockWidgetConfig,
    }),
  ],
});

export const tasksPlugin = definePlugin({
  id: 'tasks-plugin',
  name: '待办清单',
  icon: 'check-square',
  widgets: [
    defineWidget({
      id: 'tasks-widget',
      nameKey: 'widgets.tasks',
      description: '轻量待办任务卡片，支持自定义标题、紧凑视图与自由拉伸尺寸',
      schema: tasksConfigSchema,
      defaultConfig: { title: '今日待办', compactView: false },
      appearance: {
        size: { width: 2, height: 2 },
        resizable: { min: { width: 2, height: 2 }, max: { width: 4, height: 5 } },
        mobileColSpan: 2,
      },
      component: TasksWidget,
      configurationScreen: TasksWidgetConfig,
    }),
  ],
});

export const notesPlugin = definePlugin({
  id: 'notes-plugin',
  name: '笔记',
  icon: 'sticky-note',
  widgets: [
    defineWidget({
      id: 'notes-widget',
      nameKey: 'widgets.notes',
      description: '自由记录随手便签，可配置标题与字号',
      schema: notesConfigSchema,
      defaultConfig: { placeholderTitle: '随手笔记', fontSize: 'sm' },
      appearance: {
        size: { width: 2, height: 2 },
        resizable: { min: { width: 2, height: 1 }, max: { width: 5, height: 5 } },
        mobileColSpan: 2,
      },
      component: NotesWidget,
      configurationScreen: NotesWidgetConfig,
    }),
  ],
});

export const bookmarkPlugin = definePlugin({
  id: 'bookmark-plugin',
  name: '书签',
  icon: 'bookmark',
  widgets: [
    defineWidget({
      id: 'bookmark-tile',
      nameKey: 'widgets.bookmark',
      description: '自定义网址、图标、在线探活与打开方式，支持 1×1 / 2×1 切换',
      schema: bookmarkConfigSchema,
      defaultConfig: {
        title: 'GitHub',
        url: 'https://github.com',
        checkStatus: false,
        openInNewTab: true,
      },
      appearance: {
        size: { width: 1, height: 1 },
        resizable: { min: { width: 1, height: 1 }, max: { width: 2, height: 1 } },
        mobileColSpan: 1,
      },
      component: BookmarkWidget,
      configurationScreen: BookmarkWidgetConfig,
    }),
  ],
});

export const rssPlugin = definePlugin({
  id: 'rss-plugin',
  name: 'RSS 订阅',
  icon: 'rss',
  widgets: [
    defineWidget({
      id: 'rss-feed',
      nameKey: 'widgets.rss',
      description: '多源 RSS 聚合阅读器，内置预设订阅源与紧凑视图',
      schema: rssConfigSchema,
      defaultConfig: {
        title: '有趣的东西',
        feedUrls: ['https://nesslabs.com/feed', 'https://maggieappleton.com/rss.xml'],
        compactView: false,
      },
      appearance: {
        size: { width: 3, height: 3 },
        resizable: { min: { width: 2, height: 2 }, max: { width: 5, height: 5 } },
        mobileColSpan: 2,
      },
      component: RssWidget,
      configurationScreen: RssWidgetConfig,
    }),
  ],
});

export const motivationPlugin = definePlugin({
  id: 'motivation-plugin',
  name: '目标与进度',
  icon: 'target',
  widgets: [
    defineWidget({
      id: 'year-progress',
      nameKey: 'widgets.yearProgress',
      description: '年度时间流逝环形进度（固定 1×1）',
      defaultConfig: {},
      appearance: {
        size: { width: 1, height: 1 },
        resizable: false,
        mobileColSpan: 1,
      },
      component: YearProgressWidget,
      configurationScreen: null,
    }),
    defineWidget({
      id: 'daily-focus',
      nameKey: 'widgets.focus',
      description: '每日核心聚焦目标',
      defaultConfig: {},
      appearance: {
        size: { width: 2, height: 1 },
        resizable: { min: { width: 2, height: 1 }, max: { width: 4, height: 1 } },
        mobileColSpan: 2,
      },
      component: FocusWidget,
      configurationScreen: null,
    }),
  ],
});

export const stashPlugin = definePlugin({
  id: 'stash-plugin',
  name: 'Tab Stash',
  icon: 'inbox',
  widgets: [
    defineWidget({
      id: 'stash-widget',
      nameKey: 'widgets.stash',
      description: '账号级跨端暂存箱（插件右键/Popup ↔ Web ↔ 手机 H5 分享）',
      schema: stashConfigSchema,
      defaultConfig: { title: 'Tab Stash', compactView: false },
      appearance: {
        size: { width: 2, height: 2 },
        resizable: { min: { width: 2, height: 2 }, max: { width: 4, height: 5 } },
        mobileColSpan: 2,
      },
      component: StashWidget,
      configurationScreen: StashWidgetConfig,
    }),
  ],
});

export const ALL_PLUGINS: readonly PluginDefinition[] = [
  datetimePlugin,
  tasksPlugin,
  notesPlugin,
  bookmarkPlugin,
  rssPlugin,
  motivationPlugin,
  stashPlugin,
];

export function getAvailablePlugins(platform: PlatformAdapter): PluginDefinition[] {
  return ALL_PLUGINS.filter((plugin) => isSupportedOnPlatform(plugin.requiredCapabilities, platform)).map(
    (plugin) => ({
      ...plugin,
      widgets: plugin.widgets.filter((w) => isSupportedOnPlatform(w.requiredCapabilities, platform)),
    }),
  );
}

export function resolveWidgetDefinition(
  pluginId: string,
  widgetId: string,
): { plugin: PluginDefinition; widget: WidgetDefinition } | null {
  const plugin = ALL_PLUGINS.find((p) => p.id === pluginId);
  if (!plugin) return null;
  const widget = plugin.widgets.find((w) => w.id === widgetId);
  if (!widget) return null;
  return { plugin, widget };
}

export function createStarterWidgets(): WidgetInFolder[] {
  return [
    {
      pluginId: 'datetime-plugin',
      widgetId: 'clock-m',
      instanceId: 'starter-clock',
      configuration: { city: 'Shanghai', timeZone: 'Asia/Shanghai', timeFormat: '24h', showDate: true },
      x: 0,
      y: 0,
      width: 2,
      height: 2,
      mobile: { order: 0, colSpan: 2 },
    },
    {
      pluginId: 'tasks-plugin',
      widgetId: 'tasks-widget',
      instanceId: 'starter-tasks',
      configuration: { title: '今日待办', compactView: false },
      x: 2,
      y: 0,
      width: 2,
      height: 2,
      mobile: { order: 1, colSpan: 2 },
    },
    {
      pluginId: 'bookmark-plugin',
      widgetId: 'bookmark-tile',
      instanceId: 'starter-github',
      configuration: { title: 'GitHub', url: 'https://github.com', checkStatus: false, openInNewTab: true },
      x: 4,
      y: 0,
      width: 1,
      height: 1,
      mobile: { order: 2, colSpan: 1 },
    },
    {
      pluginId: 'motivation-plugin',
      widgetId: 'year-progress',
      instanceId: 'starter-year',
      configuration: {},
      x: 5,
      y: 0,
      width: 1,
      height: 1,
      mobile: { order: 3, colSpan: 1 },
    },
    {
      pluginId: 'motivation-plugin',
      widgetId: 'daily-focus',
      instanceId: 'starter-focus',
      configuration: {},
      x: 4,
      y: 1,
      width: 2,
      height: 1,
      mobile: { order: 4, colSpan: 2 },
    },
    {
      pluginId: 'stash-plugin',
      widgetId: 'stash-widget',
      instanceId: 'starter-stash',
      configuration: { title: 'Tab Stash', compactView: false },
      x: 0,
      y: 2,
      width: 2,
      height: 2,
      mobile: { order: 5, colSpan: 2 },
    },
    {
      pluginId: 'notes-plugin',
      widgetId: 'notes-widget',
      instanceId: 'starter-notes',
      configuration: { placeholderTitle: '随手笔记', fontSize: 'sm' },
      x: 2,
      y: 2,
      width: 2,
      height: 2,
      mobile: { order: 6, colSpan: 2 },
    },
  ];
}
