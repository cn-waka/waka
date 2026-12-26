<script setup lang="ts">
import { type StashEntry, startpageSchema } from '@waka/core';
import { BookmarkPlus, ExternalLink, Trash2 } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import { useStorageCollection } from '../../../composables/useStorage';
import type { StashWidgetConfig } from './StashWidgetConfig.vue';

defineProps<{
  instanceId: string;
  config: StashWidgetConfig;
}>();

const { platform, storage } = useStartpageRuntime();
const { records } = useStorageCollection(startpageSchema.stashEntries.all());
const urlDraft = ref('');

const entries = computed<StashEntry[]>(() =>
  Object.values(records.value).sort((a, b) => b.createdAt - a.createdAt),
);

async function addStash() {
  const raw = urlDraft.value.trim();
  if (!raw) return;
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let title = normalized;
  try {
    title = new URL(normalized).hostname;
  } catch {
    // keep raw string
  }
  const id = crypto.randomUUID();
  await storage.set(startpageSchema.stashEntries.byId(id), {
    id,
    stashId: 'default',
    title,
    url: normalized,
    createdAt: Date.now(),
  });
  urlDraft.value = '';
}

async function removeEntry(id: string) {
  await storage.delete(startpageSchema.stashEntries.byId(id));
}

function openEntry(url: string) {
  void platform.openUrl(url, { newTab: true });
}
</script>

<template>
  <div class="flex h-full w-full flex-col gap-2.5 p-4">
    <div class="flex items-center justify-between">
      <h3 class="truncate text-sm font-medium text-text-primary">
        {{ config.title || 'Tab Stash' }}
      </h3>
      <span class="rounded-full bg-frosted px-2 py-0.5 text-[10px] text-text-subtle">
        暂存 · {{ entries.length }}
      </span>
    </div>

    <form class="flex items-center gap-1.5" @submit.prevent="addStash">
      <input
        v-model="urlDraft"
        type="text"
        placeholder="粘贴网址暂存..."
        class="min-w-0 flex-1 rounded-lg bg-frosted px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-placeholder focus:outline-none focus:ring-1 focus:ring-accent"
      />
      <button
        type="submit"
        aria-label="暂存网址"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent transition hover:bg-accent-hover"
      >
        <BookmarkPlus class="h-3.5 w-3.5" />
      </button>
    </form>

    <ul class="flex flex-1 flex-col overflow-y-auto pr-0.5" :class="config.compactView ? 'gap-0.5' : 'gap-1'">
      <li
        v-for="item in entries"
        :key="item.id"
        class="group flex items-center gap-2 rounded-lg px-2 text-xs transition hover:bg-ghost-hover"
        :class="config.compactView ? 'py-1' : 'py-1.5'"
      >
        <button
          type="button"
          class="flex min-w-0 flex-1 items-center gap-2 text-left"
          @click="openEntry(item.url)"
        >
          <ExternalLink class="h-3.5 w-3.5 shrink-0 text-icon" />
          <span class="truncate text-text-primary">{{ item.title }}</span>
        </button>
        <button
          type="button"
          aria-label="移除暂存"
          class="opacity-60 transition hover:text-status-down md:opacity-0 md:group-hover:opacity-100"
          @click="removeEntry(item.id)"
        >
          <Trash2 class="h-3.5 w-3.5" />
        </button>
      </li>
      <li v-if="entries.length === 0" class="py-4 text-center text-xs text-text-placeholder">
        扩展右键 / 手机 PWA 分享 / 此处粘贴均可统一收集
      </li>
    </ul>
  </div>
</template>
