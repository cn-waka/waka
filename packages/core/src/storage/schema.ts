import { z } from 'zod';

export const OklchColorSchema = z.object({
  l: z.number(),
  c: z.number(),
  h: z.number(),
});
export type OklchColor = z.infer<typeof OklchColorSchema>;

export const FolderSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(),
});
export type Folder = z.infer<typeof FolderSchema>;

export const HOME_FOLDER: Folder = {
  id: 'home',
  name: 'Home',
  icon: 'home',
};

export const MobileWidgetLayoutSchema = z.object({
  order: z.number(),
  colSpan: z.union([z.literal(1), z.literal(2)]).optional(),
  hiddenOnMobile: z.boolean().optional(),
});

export const WidgetInFolderSchema = z.object({
  pluginId: z.string(),
  widgetId: z.string(),
  instanceId: z.string(),
  configuration: z.record(z.string(), z.unknown()),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  mobile: MobileWidgetLayoutSchema.optional(),
});
export type WidgetInFolder = z.infer<typeof WidgetInFolderSchema>;

export const FolderDetailsSchema = z.object({
  widgets: z.array(WidgetInFolderSchema),
});
export type FolderDetails = z.infer<typeof FolderDetailsSchema>;

export const ColorSchemeSchema = z.enum(['light', 'dark', 'system']);
export type ColorScheme = z.infer<typeof ColorSchemeSchema>;

export const SidebarOrientationSchema = z.enum(['auto', 'vertical', 'horizontal']);
export type SidebarOrientation = z.infer<typeof SidebarOrientationSchema>;

export const CustomThemeSchema = z.object({
  name: z.string().min(1),
  type: z.literal('custom'),
  accent: OklchColorSchema,
  hideDotPattern: z.boolean().optional(),
  backgroundFilePath: z.string().optional(),
});
export type CustomTheme = z.infer<typeof CustomThemeSchema>;

export const CustomIconMetaSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  mimeType: z.string(),
  filePath: z.string(),
  createdAt: z.number(),
});
export type CustomIconMeta = z.infer<typeof CustomIconMetaSchema>;

export const LanguageSchema = z.enum(['zh-CN', 'en']);
export type Language = z.infer<typeof LanguageSchema>;

export const TaskItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  done: z.boolean().default(false),
});
export type TaskItem = z.infer<typeof TaskItemSchema>;

export const TasksWidgetStoreSchema = z.object({
  tasks: z.array(TaskItemSchema),
});
export type TasksWidgetStore = z.infer<typeof TasksWidgetStoreSchema>;

export const NotesWidgetStoreSchema = z.object({
  title: z.string(),
  body: z.string(),
});
export type NotesWidgetStore = z.infer<typeof NotesWidgetStoreSchema>;

export const FocusWidgetStoreSchema = z.object({
  text: z.string(),
  updatedDate: z.string(),
});
export type FocusWidgetStore = z.infer<typeof FocusWidgetStoreSchema>;

export const StashEntrySchema = z.object({
  id: z.string(),
  stashId: z.string(),
  title: z.string(),
  url: z.string(),
  createdAt: z.number(),
});
export type StashEntry = z.infer<typeof StashEntrySchema>;

export type CellDescriptor<T> = {
  readonly kind: 'cell';
  readonly key: string;
  readonly schema: z.ZodType<T>;
  readonly defaultValue: T;
  readonly includedInBackup: boolean;
};

export type CollectionDescriptor<T> = {
  readonly kind: 'collection';
  readonly keyPrefix: string;
  readonly brand: string;
  readonly schema: z.ZodType<T>;
  readonly includedInBackup: boolean;
  byId: (id: string) => CollectionItemQuery<T>;
  all: () => CollectionAllQuery<T>;
};

export type CollectionItemQuery<T> = {
  readonly kind: 'collection-item';
  readonly key: string;
  readonly id: string;
  readonly descriptor: CollectionDescriptor<T>;
};

export type CollectionAllQuery<T> = {
  readonly kind: 'collection-all';
  readonly descriptor: CollectionDescriptor<T>;
};

export function cell<T>(config: Omit<CellDescriptor<T>, 'kind'>): CellDescriptor<T> {
  return { kind: 'cell', ...config };
}

export function collection<T>(
  config: Omit<CollectionDescriptor<T>, 'kind' | 'byId' | 'all'>,
): CollectionDescriptor<T> {
  const descriptor: CollectionDescriptor<T> = {
    kind: 'collection',
    ...config,
    byId(id: string) {
      return {
        kind: 'collection-item',
        key: `${config.keyPrefix}:${id}`,
        id,
        descriptor,
      };
    },
    all() {
      return {
        kind: 'collection-all',
        descriptor,
      };
    },
  };
  return descriptor;
}

export const SCHEMA_VERSION = 1;

export const startpageSchema = {
  folders: cell({
    key: 'folders',
    schema: z.array(FolderSchema),
    defaultValue: [] as Folder[],
    includedInBackup: true,
  }),
  folderDetails: collection({
    keyPrefix: 'Folder',
    brand: 'FolderDetails',
    schema: FolderDetailsSchema,
    includedInBackup: true,
  }),
  newTabTitle: cell({
    key: 'newTabTitle',
    schema: z.string(),
    defaultValue: 'Waka Start',
    includedInBackup: true,
  }),
  theme: cell({
    key: 'theme',
    schema: z.string(),
    defaultValue: 'Greenery',
    includedInBackup: true,
  }),
  customThemes: cell({
    key: 'customThemes',
    schema: z.array(CustomThemeSchema),
    defaultValue: [] as CustomTheme[],
    includedInBackup: true,
  }),
  colorScheme: cell({
    key: 'colorScheme',
    schema: ColorSchemeSchema,
    defaultValue: 'dark' as ColorScheme,
    includedInBackup: true,
  }),
  sidebarOrientation: cell({
    key: 'sidebarOrientation',
    schema: SidebarOrientationSchema,
    defaultValue: 'auto' as SidebarOrientation,
    includedInBackup: true,
  }),
  autoHideSidebar: cell({
    key: 'autoHideSidebar',
    schema: z.boolean(),
    defaultValue: false,
    includedInBackup: true,
  }),
  showBookmarksBar: cell({
    key: 'showBookmarksBar',
    schema: z.boolean(),
    defaultValue: false,
    includedInBackup: true,
  }),
  rememberLastFolder: cell({
    key: 'rememberLastFolder',
    schema: z.boolean(),
    defaultValue: false,
    includedInBackup: true,
  }),
  lastFolder: cell({
    key: 'lastFolder',
    schema: z.string().optional(),
    defaultValue: undefined as string | undefined,
    includedInBackup: false,
  }),
  compactMode: cell({
    key: 'compactMode',
    schema: z.boolean(),
    defaultValue: false,
    includedInBackup: true,
  }),
  automaticCompactMode: cell({
    key: 'automaticCompactMode',
    schema: z.boolean(),
    defaultValue: true,
    includedInBackup: true,
  }),
  automaticCompactModeThreshold: cell({
    key: 'automaticCompactModeThreshold',
    schema: z.number(),
    defaultValue: 1500,
    includedInBackup: true,
  }),
  showLoadAnimation: cell({
    key: 'showLoadAnimation',
    schema: z.boolean(),
    defaultValue: false,
    includedInBackup: true,
  }),
  analyticsEnabled: cell({
    key: 'analyticsEnabled',
    schema: z.boolean(),
    defaultValue: false,
    includedInBackup: true,
  }),
  language: cell({
    key: 'language',
    schema: LanguageSchema,
    defaultValue: 'zh-CN' as Language,
    includedInBackup: true,
  }),
  customIcons: collection({
    keyPrefix: 'CustomIcon',
    brand: 'CustomIcon',
    schema: CustomIconMetaSchema,
    includedInBackup: true,
  }),
  // 业务组件本地数据
  tasksWidgetStore: collection({
    keyPrefix: 'TasksWidgetStore',
    brand: 'TasksWidgetStore',
    schema: TasksWidgetStoreSchema,
    includedInBackup: true,
  }),
  notesWidgetStore: collection({
    keyPrefix: 'NotesWidgetStore',
    brand: 'NotesWidgetStore',
    schema: NotesWidgetStoreSchema,
    includedInBackup: true,
  }),
  focusWidgetStore: collection({
    keyPrefix: 'FocusWidgetStore',
    brand: 'FocusWidgetStore',
    schema: FocusWidgetStoreSchema,
    includedInBackup: true,
  }),
  stashEntries: collection({
    keyPrefix: 'StashEntry',
    brand: 'StashEntry',
    schema: StashEntrySchema,
    includedInBackup: true,
  }),
} as const;

export type StartpageSchema = typeof startpageSchema;
