<script setup lang="ts">
import { type Folder, HOME_FOLDER } from '@waka/core';
import {
  Briefcase,
  Code2,
  Compass,
  Folder as FolderIcon,
  Gamepad2,
  Home,
  Pencil,
  Plus,
  Settings,
  Sparkles,
} from 'lucide-vue-next';
import { computed } from 'vue';

const props = defineProps<{
  folders: Folder[];
  activeFolderId: string;
  orientation: 'vertical' | 'horizontal';
  autoHide: boolean;
  isEditing: boolean;
  platformLabel: string;
}>();

const emit = defineEmits<{
  selectFolder: [id: string];
  createFolder: [];
  toggleEdit: [];
  openSettings: [];
}>();

const ICON_MAP = {
  home: Home,
  folder: FolderIcon,
  briefcase: Briefcase,
  code: Code2,
  compass: Compass,
  sparkles: Sparkles,
  gamepad: Gamepad2,
} as const;

const customFolders = computed(() => props.folders.filter((f) => f.id !== HOME_FOLDER.id));

function folderIconComponent(folder: Folder) {
  return ICON_MAP[folder.icon as keyof typeof ICON_MAP] ?? FolderIcon;
}
</script>

<template>
  <aside
    aria-label="工作区导航"
    class="group/sidebar shrink-0 select-none transition-opacity duration-200"
    :class="[
      orientation === 'vertical'
        ? 'flex h-full w-18 flex-col items-center justify-between py-6'
        : 'flex w-full items-center justify-between px-6 py-3',
      autoHide ? 'opacity-15 hover:opacity-100 focus-within:opacity-100' : 'opacity-100',
    ]"
  >
    <div
      class="flex items-center gap-3"
      :class="orientation === 'vertical' ? 'flex-col' : 'flex-row'"
    >
      <!-- 第一个按钮：主页 -->
      <button
        type="button"
        title="主页"
        aria-label="主页"
        class="flex h-11 w-11 items-center justify-center rounded-2xl transition"
        :class="
          activeFolderId === HOME_FOLDER.id
            ? 'widget-surface text-text-primary ring-1 ring-accent-border'
            : 'text-icon hover:bg-frosted'
        "
        @click="emit('selectFolder', HOME_FOLDER.id)"
      >
        <Home class="h-5 w-5" />
      </button>

      <!-- 其余自定义文件夹 -->
      <button
        v-for="folder in customFolders"
        :key="folder.id"
        type="button"
        :title="folder.name"
        class="flex h-11 w-11 items-center justify-center rounded-2xl transition"
        :class="
          folder.id === activeFolderId
            ? 'widget-surface text-text-primary ring-1 ring-accent-border'
            : 'text-icon hover:bg-frosted'
        "
        @click="emit('selectFolder', folder.id)"
      >
        <component :is="folderIconComponent(folder)" class="h-5 w-5" />
      </button>

      <button
        type="button"
        title="新建文件夹"
        class="flex h-9 w-9 items-center justify-center rounded-xl text-text-subtle transition hover:bg-frosted hover:text-text-primary"
        @click="emit('createFolder')"
      >
        <Plus class="h-4 w-4" />
      </button>
    </div>

    <div
      class="flex items-center gap-3"
      :class="orientation === 'vertical' ? 'flex-col' : 'flex-row'"
    >
      <span
        class="rounded-full bg-frosted px-2 py-0.5 text-[10px] font-medium text-text-subtle"
        :title="platformLabel"
      >
        {{ platformLabel }}
      </span>

      <button
        type="button"
        :title="isEditing ? '完成编辑 (Esc)' : '编辑布局 (Alt+E)'"
        class="flex h-10 w-10 items-center justify-center rounded-xl transition"
        :class="isEditing ? 'bg-accent text-on-accent' : 'text-icon hover:bg-frosted'"
        @click="emit('toggleEdit')"
      >
        <Pencil class="h-5 w-5" />
      </button>

      <button
        type="button"
        title="设置 (Alt+S)"
        class="flex h-10 w-10 items-center justify-center rounded-xl text-icon transition hover:bg-frosted"
        @click="emit('openSettings')"
      >
        <Settings class="h-5 w-5" />
      </button>
    </div>
  </aside>
</template>
