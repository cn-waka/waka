<script setup lang="ts">
import {
  findFirstFreeSlot,
  type Folder,
  HOME_FOLDER,
  startpageSchema,
  type WidgetInFolder,
} from '@waka/core';
import { onKeyStroke } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useGridDimensions } from '../../composables/useGridDimensions';
import { useStartpageRuntime } from '../../composables/usePlatform';
import { useStorageCell } from '../../composables/useStorage';
import { useStartpageTheme } from '../../composables/useTheme';
import { useViewportMode } from '../../composables/useViewportMode';
import type { WidgetDefinition } from '../../plugins/define';
import { createStarterWidgets } from '../../plugins/registry';
import AddWidgetSheet from '../modals/AddWidgetSheet.vue';
import EditWidgetSheet from '../modals/EditWidgetSheet.vue';
import SettingsSheet, { type SettingSectionId } from '../modals/SettingsSheet.vue';
import DesktopGrid from './DesktopGrid.vue';
import DesktopSidebar from './DesktopSidebar.vue';
import MobileWorkspace from './MobileWorkspace.vue';

const { t } = useI18n();
const { platform, storage } = useStartpageRuntime();

// 激活运行时 OKLCH 主题、自定义壁纸与明暗监听
useStartpageTheme();

const { isMobile, sizeSettings, resolvedSidebarOrientation } = useViewportMode();
const { value: customFolders, set: setCustomFolders } = useStorageCell(startpageSchema.folders);
const { value: autoHideSidebar } = useStorageCell(startpageSchema.autoHideSidebar);
const { value: rememberLastFolder } = useStorageCell(startpageSchema.rememberLastFolder);
const { value: lastFolder, set: setLastFolder } = useStorageCell(startpageSchema.lastFolder);
const { value: newTabTitle } = useStorageCell(startpageSchema.newTabTitle);

watch(
  newTabTitle,
  (title) => {
    if (typeof document !== 'undefined' && title) {
      document.title = title;
    }
  },
  { immediate: true },
);

const allFolders = computed<Folder[]>(() => [HOME_FOLDER, ...customFolders.value]);

const initialFolderId =
  rememberLastFolder.value && lastFolder.value && allFolders.value.some((f) => f.id === lastFolder.value)
    ? lastFolder.value
    : HOME_FOLDER.id;

const activeFolderId = ref<string>(initialFolderId);
const isEditing = ref(false);
const addWidgetOpen = ref(false);
const editingWidget = ref<WidgetInFolder | null>(null);
const settingsOpen = ref(false);
const settingsInitialScreen = ref<SettingSectionId>('general');

function selectFolder(folderId: string) {
  activeFolderId.value = folderId;
  if (rememberLastFolder.value) {
    void setLastFolder(folderId);
  }
}

function openSettings(screen: SettingSectionId = 'general') {
  settingsInitialScreen.value = screen;
  settingsOpen.value = true;
}

watch(allFolders, (list) => {
  if (!list.some((f) => f.id === activeFolderId.value)) {
    activeFolderId.value = HOME_FOLDER.id;
  }
});

const widgets = ref<WidgetInFolder[]>([]);

function loadFolderWidgets(folderId: string) {
  const details = storage.get(startpageSchema.folderDetails.byId(folderId));
  widgets.value = details?.widgets ?? [];
}

let unsubFolder: (() => void) | null = null;
watch(
  activeFolderId,
  (folderId) => {
    unsubFolder?.();
    loadFolderWidgets(folderId);
    unsubFolder = storage.subscribe(startpageSchema.folderDetails.byId(folderId), (details) => {
      widgets.value = details?.widgets ?? [];
    });
  },
  { immediate: true },
);

onMounted(async () => {
  const home = storage.get(startpageSchema.folderDetails.byId(HOME_FOLDER.id));
  if (!home || home.widgets.length === 0) {
    await storage.set(startpageSchema.folderDetails.byId(HOME_FOLDER.id), {
      widgets: createStarterWidgets(),
    });
  }
});

const desktopGridAreaRef = ref<HTMLElement | null>(null);
const blockSize = computed(() => sizeSettings.value.blockSize);
const minBlockSize = computed(() => sizeSettings.value.minBlockSize);
const gridDimensions = useGridDimensions(desktopGridAreaRef, blockSize, minBlockSize, widgets);

async function persistWidgets(next: WidgetInFolder[]) {
  widgets.value = next;
  await storage.set(startpageSchema.folderDetails.byId(activeFolderId.value), { widgets: next });
}

async function handleAddWidget(payload: {
  pluginId: string;
  widget: WidgetDefinition;
  configuration: Record<string, unknown>;
}) {
  const slot = findFirstFreeSlot(gridDimensions.value, widgets.value, payload.widget.appearance.size);
  const nextWidget: WidgetInFolder = {
    pluginId: payload.pluginId,
    widgetId: payload.widget.id,
    instanceId: crypto.randomUUID(),
    configuration: payload.configuration,
    x: slot.x,
    y: slot.y,
    width: payload.widget.appearance.size.width,
    height: payload.widget.appearance.size.height,
    mobile: {
      order: widgets.value.length,
      colSpan: payload.widget.appearance.mobileColSpan ?? (payload.widget.appearance.size.width >= 2 ? 2 : 1),
    },
  };
  await persistWidgets([...widgets.value, nextWidget]);
}

async function handleUpdateWidgetConfig(payload: {
  instanceId: string;
  configuration: Record<string, unknown>;
}) {
  const next = widgets.value.map((w) =>
    w.instanceId === payload.instanceId ? { ...w, configuration: payload.configuration } : w,
  );
  await persistWidgets(next);
}

async function handleRemoveWidget(instanceId: string) {
  await persistWidgets(widgets.value.filter((w) => w.instanceId !== instanceId));
}

async function handleCreateFolder() {
  const index = customFolders.value.length + 1;
  const folder: Folder = {
    id: crypto.randomUUID(),
    name: `空间 ${index}`,
    icon: 'folder',
  };
  await setCustomFolders([...customFolders.value, folder]);
  selectFolder(folder.id);
}

const platformLabel = computed(() => {
  if (platform.kind === 'extension') return t('platform.extension');
  return isMobile.value ? t('platform.h5') : t('platform.web');
});

onKeyStroke('Escape', () => {
  if (addWidgetOpen.value || editingWidget.value || settingsOpen.value) return;
  if (isEditing.value) isEditing.value = false;
});

onKeyStroke(['e', 'E'], (e) => {
  if (e.altKey) {
    e.preventDefault();
    isEditing.value = !isEditing.value;
  }
});

onKeyStroke(['a', 'A'], (e) => {
  if (e.altKey) {
    e.preventDefault();
    addWidgetOpen.value = true;
  }
});

onKeyStroke(['s', 'S'], (e) => {
  if (e.altKey) {
    e.preventDefault();
    if (settingsOpen.value) settingsOpen.value = false;
    else openSettings('general');
  }
});

onKeyStroke(['1', '2', '3', '4', '5', '6', '7', '8', '9'], (e) => {
  if (!e.altKey) return;
  const idx = Number.parseInt(e.key, 10) - 1;
  const target = allFolders.value[idx];
  if (target) {
    e.preventDefault();
    selectFolder(target.id);
  }
});
</script>

<template>
  <div class="startpage-backdrop relative flex h-dvh w-full overflow-hidden">
    <!-- 移动端 H5 外壳 -->
    <MobileWorkspace
      v-if="isMobile"
      :folders="allFolders"
      :active-folder-id="activeFolderId"
      :widgets="widgets"
      :is-editing="isEditing"
      @select-folder="selectFolder"
      @update-widgets="persistWidgets"
      @edit-widget="editingWidget = $event"
      @remove-widget="handleRemoveWidget"
      @toggle-edit="isEditing = !isEditing"
      @open-add-widget="addWidgetOpen = true"
      @open-settings="openSettings('general')"
    />

    <!-- 桌面端（插件 & Web 共享）外壳 -->
    <div
      v-else
      class="flex h-full w-full overflow-hidden"
      :class="resolvedSidebarOrientation === 'horizontal' ? 'flex-col-reverse' : 'flex-row'"
    >
      <DesktopSidebar
        :folders="allFolders"
        :active-folder-id="activeFolderId"
        :orientation="resolvedSidebarOrientation"
        :auto-hide="autoHideSidebar"
        :is-editing="isEditing"
        :platform-label="platformLabel"
        @select-folder="selectFolder"
        @create-folder="handleCreateFolder"
        @toggle-edit="isEditing = !isEditing"
        @open-settings="openSettings('general')"
      />

      <main
        ref="desktopGridAreaRef"
        class="flex min-h-0 min-w-0 flex-1 overflow-hidden"
        :class="resolvedSidebarOrientation === 'horizontal' ? 'px-5 pt-5 pb-1' : 'py-5 pr-5'"
      >
        <DesktopGrid
          :widgets="widgets"
          :dimensions="gridDimensions"
          :gap-size="sizeSettings.gapSize"
          :is-editing="isEditing"
          @update-widgets="persistWidgets"
          @edit-widget="editingWidget = $event"
          @remove-widget="handleRemoveWidget"
          @open-add-widget="addWidgetOpen = true"
          @done-editing="isEditing = false"
        />
      </main>
    </div>

    <AddWidgetSheet
      :open="addWidgetOpen"
      :is-mobile="isMobile"
      @update:open="addWidgetOpen = $event"
      @select="handleAddWidget"
    />

    <EditWidgetSheet
      :widget="editingWidget"
      :is-mobile="isMobile"
      @close="editingWidget = null"
      @save="handleUpdateWidgetConfig"
    />

    <SettingsSheet
      :open="settingsOpen"
      :is-mobile="isMobile"
      :initial-screen="settingsInitialScreen"
      @update:open="settingsOpen = $event"
    />
  </div>
</template>
