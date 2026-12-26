<script setup lang="ts">
import { type Folder, HOME_FOLDER, startpageSchema } from '@waka/core';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Code2,
  Compass,
  Folder as FolderIcon,
  Gamepad2,
  Home,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-vue-next';
import { useStorageCell } from '../../../composables/useStorage';

const FOLDER_ICONS = [
  { id: 'folder', label: '文件夹', icon: FolderIcon },
  { id: 'briefcase', label: '工作', icon: Briefcase },
  { id: 'code', label: '开发', icon: Code2 },
  { id: 'compass', label: '探索', icon: Compass },
  { id: 'sparkles', label: '灵感', icon: Sparkles },
  { id: 'gamepad', label: '娱乐', icon: Gamepad2 },
] as const;

const { value: folders, set: setFolders } = useStorageCell(startpageSchema.folders);

async function createFolder() {
  const idx = folders.value.length + 1;
  const next: Folder = {
    id: crypto.randomUUID(),
    name: `空间 ${idx}`,
    icon: 'folder',
  };
  await setFolders([...folders.value, next]);
}

async function renameFolder(id: string, name: string) {
  await setFolders(folders.value.map((f) => (f.id === id ? { ...f, name } : f)));
}

async function cycleIcon(folder: Folder) {
  const curIdx = FOLDER_ICONS.findIndex((i) => i.id === folder.icon);
  const nextIcon = FOLDER_ICONS[(curIdx + 1) % FOLDER_ICONS.length]?.id ?? 'folder';
  await setFolders(folders.value.map((f) => (f.id === folder.id ? { ...f, icon: nextIcon } : f)));
}

async function moveFolder(idx: number, delta: -1 | 1) {
  const swapIdx = idx + delta;
  const list = folders.value.slice();
  const a = list[idx];
  const b = list[swapIdx];
  if (!a || !b) return;
  list[idx] = b;
  list[swapIdx] = a;
  await setFolders(list);
}

async function removeFolder(id: string) {
  await setFolders(folders.value.filter((f) => f.id !== id));
}

function resolveIconComponent(iconId: string) {
  return FOLDER_ICONS.find((i) => i.id === iconId)?.icon ?? FolderIcon;
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-center justify-between gap-4">
      <h2 class="text-2xl font-light tracking-wide text-text-primary">文件夹</h2>
      <button
        type="button"
        class="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-on-accent transition hover:bg-accent-hover"
        @click="createFolder"
      >
        <Plus class="h-4 w-4" />
        <span>新建文件夹</span>
      </button>
    </div>

    <div class="flex flex-col gap-2">
      <!-- 固定主页项 -->
      <div class="flex items-center gap-3 rounded-xl bg-surface-elevated/80 px-3.5 py-2.5 ring-1 ring-surface-edge">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-frosted text-icon">
          <Home class="h-4 w-4" />
        </div>
        <span class="flex-1 text-sm font-medium text-text-primary">{{ HOME_FOLDER.name }}（主页）</span>
        <span class="rounded-full bg-frosted px-2 py-0.5 text-[10px] text-text-placeholder">默认</span>
      </div>

      <!-- 自定义文件夹列表 -->
      <div
        v-for="(folder, index) in folders"
        :key="folder.id"
        class="flex items-center gap-2.5 rounded-xl bg-surface-elevated px-3 py-2 ring-1 ring-surface-edge"
      >
        <button
          type="button"
          title="点击切换图标"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-control text-icon ring-1 ring-control-edge transition hover:bg-control-hover"
          @click="cycleIcon(folder)"
        >
          <component :is="resolveIconComponent(folder.icon)" class="h-4 w-4" />
        </button>

        <input
          :value="folder.name"
          type="text"
          class="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1 text-sm text-text-primary focus:bg-frosted focus:outline-none"
          @input="renameFolder(folder.id, ($event.target as HTMLInputElement).value)"
        />

        <div class="flex items-center gap-1">
          <button
            type="button"
            aria-label="上移"
            :disabled="index === 0"
            class="flex h-7 w-7 items-center justify-center rounded-lg text-icon transition hover:bg-frosted disabled:opacity-30"
            @click="moveFolder(index, -1)"
          >
            <ArrowUp class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="下移"
            :disabled="index === folders.length - 1"
            class="flex h-7 w-7 items-center justify-center rounded-lg text-icon transition hover:bg-frosted disabled:opacity-30"
            @click="moveFolder(index, 1)"
          >
            <ArrowDown class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="删除文件夹"
            class="flex h-7 w-7 items-center justify-center rounded-lg text-icon transition hover:bg-frosted hover:text-status-down"
            @click="removeFolder(folder.id)"
          >
            <Trash2 class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p v-if="folders.length === 0" class="pt-3 text-center text-xs text-text-placeholder">
        可以按工作、开发、阅读等场景拆分多个文件夹空间，支持快捷键 Alt+1..9 切换
      </p>
    </div>
  </div>
</template>
