<script setup lang="ts">
import {
  applyThemeToDocument,
  createStorageEngine,
  type StashEntry,
  startpageSchema,
} from '@waka/core';
import { createExtensionPlatformAdapter } from '@waka/platform-extension';
import { BookmarkPlus, ExternalLink, LayoutGrid } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import browser from 'webextension-polyfill';

const platform = createExtensionPlatformAdapter();
const storage = createStorageEngine(platform.kv);

const entries = ref<StashEntry[]>([]);
const feedback = ref('');

const recent = computed(() => entries.value.slice(0, 6));

function refreshEntries() {
  const all = storage.get(startpageSchema.stashEntries.all());
  entries.value = Object.values(all).sort((a, b) => b.createdAt - a.createdAt);
}

onMounted(async () => {
  await storage.init();
  applyThemeToDocument(storage.get(startpageSchema.theme), storage.get(startpageSchema.colorScheme));
  refreshEntries();
  storage.subscribe(startpageSchema.stashEntries.all(), refreshEntries);
});

async function stashActiveTab() {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || !/^https?:\/\//i.test(tab.url)) {
    feedback.value = '当前页面不支持暂存';
    return;
  }
  const id = crypto.randomUUID();
  await storage.set(startpageSchema.stashEntries.byId(id), {
    id,
    stashId: 'default',
    title: tab.title || tab.url,
    url: tab.url,
    createdAt: Date.now(),
  });
  feedback.value = '已加入 Tab Stash';
}

async function openStartpage() {
  await browser.tabs.create({ url: browser.runtime.getURL('newtab.html') });
  window.close();
}

async function openUrl(url: string) {
  await browser.tabs.create({ url });
}
</script>

<template>
  <div class="startpage-backdrop flex flex-col gap-3 p-4 text-text-primary">
    <div class="flex items-center justify-between">
      <h1 class="text-sm font-medium">Waka 快捷暂存</h1>
      <button
        type="button"
        class="flex items-center gap-1 rounded-lg bg-frosted px-2 py-1 text-[11px] text-text-subtle hover:bg-frosted-strong hover:text-text-primary"
        @click="openStartpage"
      >
        <LayoutGrid class="h-3.5 w-3.5" />
        <span>打开起始页</span>
      </button>
    </div>

    <button
      type="button"
      class="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-xs font-medium text-on-accent transition hover:bg-accent-hover"
      @click="stashActiveTab"
    >
      <BookmarkPlus class="h-4 w-4" />
      <span>一键暂存当前标签页</span>
    </button>

    <p v-if="feedback" class="text-center text-[11px] text-status-up">{{ feedback }}</p>

    <div class="widget-surface flex flex-col gap-1 rounded-2xl p-2.5">
      <div class="px-1.5 pb-1 text-[11px] text-text-subtle">最近暂存</div>
      <button
        v-for="item in recent"
        :key="item.id"
        type="button"
        class="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-ghost-hover"
        @click="openUrl(item.url)"
      >
        <ExternalLink class="h-3.5 w-3.5 shrink-0 text-icon" />
        <span class="truncate">{{ item.title }}</span>
      </button>
      <div v-if="recent.length === 0" class="py-3 text-center text-xs text-text-placeholder">
        暂无暂存链接
      </div>
    </div>
  </div>
</template>
