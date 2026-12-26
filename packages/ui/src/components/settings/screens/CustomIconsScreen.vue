<script setup lang="ts">
import { type CustomIconMeta, startpageSchema } from '@waka/core';
import { ImagePlus, Trash2 } from 'lucide-vue-next';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import { useStorageCollection } from '../../../composables/useStorage';

type DraftIcon = {
  id: string;
  name: string;
  file: File;
  previewUrl: string;
};

const { platform, storage } = useStartpageRuntime();
const { records } = useStorageCollection(startpageSchema.customIcons.all());

const drafts = ref<DraftIcon[]>([]);
const previewUrls = ref<Record<string, string>>({});

const savedIcons = computed<CustomIconMeta[]>(() =>
  Object.values(records.value).sort((a, b) => b.createdAt - a.createdAt),
);

watch(
  savedIcons,
  async (icons) => {
    const nextUrls: Record<string, string> = { ...previewUrls.value };
    for (const icon of icons) {
      if (nextUrls[icon.id]) continue;
      const blob = await platform.files.read(icon.filePath);
      if (blob) {
        nextUrls[icon.id] = URL.createObjectURL(blob);
      }
    }
    previewUrls.value = nextUrls;
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  for (const url of Object.values(previewUrls.value)) URL.revokeObjectURL(url);
  for (const d of drafts.value) URL.revokeObjectURL(d.previewUrl);
});

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  for (const file of files) {
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'icon';
    drafts.value.push({
      id: crypto.randomUUID(),
      name: baseName,
      file,
      previewUrl: URL.createObjectURL(file),
    });
  }
  input.value = '';
}

function removeDraft(id: string) {
  const target = drafts.value.find((d) => d.id === id);
  if (target) URL.revokeObjectURL(target.previewUrl);
  drafts.value = drafts.value.filter((d) => d.id !== id);
}

function discardDrafts() {
  for (const d of drafts.value) URL.revokeObjectURL(d.previewUrl);
  drafts.value = [];
}

async function saveDrafts() {
  for (const d of drafts.value) {
    const filePath = `custom-icon-${d.id}`;
    await platform.files.write(filePath, d.file);
    await storage.set(startpageSchema.customIcons.byId(d.id), {
      id: d.id,
      name: d.name.trim() || 'custom-icon',
      mimeType: d.file.type || 'image/png',
      filePath,
      createdAt: Date.now(),
    });
    URL.revokeObjectURL(d.previewUrl);
  }
  drafts.value = [];
}

async function removeSavedIcon(icon: CustomIconMeta) {
  await storage.delete(startpageSchema.customIcons.byId(icon.id));
  await platform.files.remove(icon.filePath);
  const url = previewUrls.value[icon.id];
  if (url) {
    URL.revokeObjectURL(url);
    const next = { ...previewUrls.value };
    delete next[icon.id];
    previewUrls.value = next;
  }
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-center justify-between gap-4">
      <h2 class="text-2xl font-light tracking-wide text-text-primary">自定义图标</h2>
      <label
        class="flex cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-on-accent transition hover:bg-accent-hover"
      >
        <ImagePlus class="h-4 w-4" />
        <span>添加图标</span>
        <input
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.svg,.webp"
          class="hidden"
          @change="handleFileSelect"
        />
      </label>
    </div>

    <!-- 待保存草稿区 -->
    <div v-if="drafts.length > 0" class="flex flex-col gap-3 rounded-2xl bg-control/60 p-4 ring-1 ring-control-edge">
      <h3 class="text-xs font-medium text-text-subtle">待保存的新图标（支持重命名）</h3>
      <div
        v-for="draft in drafts"
        :key="draft.id"
        class="flex items-center gap-3 rounded-xl bg-surface-elevated px-3 py-2"
      >
        <img :src="draft.previewUrl" :alt="draft.name" class="h-9 w-9 shrink-0 rounded-lg object-contain" />
        <input
          v-model="draft.name"
          type="text"
          class="min-w-0 flex-1 bg-transparent text-sm text-text-primary focus:outline-none"
        />
        <button
          type="button"
          aria-label="移除草稿"
          class="text-icon transition hover:text-status-down"
          @click="removeDraft(draft.id)"
        >
          <Trash2 class="h-4 w-4" />
        </button>
      </div>
      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="rounded-full bg-frosted px-4 py-1.5 text-xs text-text-subtle hover:text-text-primary"
          @click="discardDrafts"
        >
          放弃
        </button>
        <button
          type="button"
          class="rounded-full bg-accent px-5 py-1.5 text-xs font-medium text-on-accent hover:bg-accent-hover"
          @click="saveDrafts"
        >
          保存图标
        </button>
      </div>
    </div>

    <!-- 已保存图标列表 -->
    <div v-if="savedIcons.length > 0" class="flex flex-col gap-2">
      <div
        v-for="icon in savedIcons"
        :key="icon.id"
        class="flex items-center gap-3 rounded-xl bg-surface-elevated px-3 py-2.5 ring-1 ring-surface-edge"
      >
        <div class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-frosted">
          <img
            v-if="previewUrls[icon.id]"
            :src="previewUrls[icon.id]"
            :alt="icon.name"
            class="h-8 w-8 object-contain"
          />
        </div>
        <div class="min-w-0 flex-1">
          <div class="truncate text-sm text-text-primary">{{ icon.name }}</div>
          <div class="text-[11px] text-text-placeholder">{{ icon.mimeType }} · 本地 OPFS/IDB 存储</div>
        </div>
        <button
          type="button"
          aria-label="删除图标"
          class="flex h-8 w-8 items-center justify-center rounded-lg text-icon transition hover:bg-frosted hover:text-status-down"
          @click="removeSavedIcon(icon)"
        >
          <Trash2 class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div
      v-else-if="drafts.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-2xl bg-frosted/40 py-12 text-center text-xs text-text-placeholder"
    >
      <ImagePlus class="h-7 w-7 opacity-60" />
      <span>还没有自定义图标，点击右上角上传 PNG / SVG / WebP</span>
    </div>
  </div>
</template>
