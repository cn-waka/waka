<script setup lang="ts">
import { X } from 'lucide-vue-next';
import { ref } from 'vue';

export type RssWidgetConfig = {
  title: string;
  feedUrls: string[];
  compactView: boolean;
};

const props = defineProps<{
  instanceId?: string;
  widgetId: string;
  currentConfig?: RssWidgetConfig;
  saveConfiguration: (config: RssWidgetConfig) => void | Promise<void>;
}>();

const PRESETS: Record<string, { title: string; urls: string[] }> = {
  dev: {
    title: '开发技术',
    urls: ['https://hnrss.org/frontpage', 'https://vuejs.org/feed.rss', 'https://web.dev/feed.xml'],
  },
  design: {
    title: '设计灵感',
    urls: ['https://www.smashingmagazine.com/feed/', 'https://maggieappleton.com/rss.xml'],
  },
  interesting: {
    title: '有趣的东西',
    urls: ['https://nesslabs.com/feed', 'https://ciechanow.ski/atom.xml', 'https://maggieappleton.com/rss.xml'],
  },
};

const title = ref(props.currentConfig?.title ?? 'RSS 订阅');
const feedUrls = ref<string[]>(
  props.currentConfig?.feedUrls?.length ? [...props.currentConfig.feedUrls] : ['https://hnrss.org/frontpage'],
);
const compactView = ref(props.currentConfig?.compactView ?? false);

function applyPreset(key: keyof typeof PRESETS) {
  const preset = PRESETS[key];
  if (!preset) return;
  title.value = preset.title;
  feedUrls.value = [...preset.urls];
}

function addFeedRow() {
  feedUrls.value.push('');
}

function removeFeedRow(idx: number) {
  feedUrls.value.splice(idx, 1);
  if (feedUrls.value.length === 0) feedUrls.value.push('');
}

function handleSubmit() {
  const cleaned = feedUrls.value.map((u) => u.trim()).filter(Boolean);
  if (cleaned.length === 0) return;
  void props.saveConfiguration({
    title: title.value.trim() || 'RSS 订阅',
    feedUrls: cleaned,
    compactView: compactView.value,
  });
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">标题</span>
      <input
        v-model="title"
        type="text"
        placeholder="有趣的东西"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
      />
    </label>

    <div class="flex flex-col gap-2">
      <span class="text-xs text-text-subtle">RSS 订阅 URLs</span>
      <p class="text-xs leading-relaxed text-text-subtle">
        还没添加订阅？快速填入预设：
        <button type="button" class="underline hover:text-text-primary" @click="applyPreset('dev')">开发人员</button>
        、
        <button type="button" class="underline hover:text-text-primary" @click="applyPreset('design')">设计师</button>
        、
        <button type="button" class="underline hover:text-text-primary" @click="applyPreset('interesting')">
          有趣的东西
        </button>
      </p>

      <div class="flex flex-col gap-2">
        <div v-for="(_url, index) in feedUrls" :key="index" class="flex items-center gap-2">
          <input
            v-model="feedUrls[index]"
            type="url"
            placeholder="https://example.com/feed.xml"
            class="min-w-0 flex-1 rounded-xl bg-control px-3 py-2 text-xs text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
          />
          <button
            type="button"
            aria-label="移除该订阅"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-control text-icon ring-1 ring-control-edge transition hover:bg-control-hover hover:text-status-down"
            @click="removeFeedRow(index)"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div>
        <button
          type="button"
          class="rounded-full bg-control px-4 py-1.5 text-xs font-medium text-text-primary ring-1 ring-control-edge transition hover:bg-control-hover"
          @click="addFeedRow"
        >
          添加订阅
        </button>
      </div>
    </div>

    <label class="flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
      <input v-model="compactView" type="checkbox" class="h-4 w-4 accent-[var(--ds-accent)]" />
      <span>紧凑视图</span>
    </label>

    <div class="mt-2 flex justify-center">
      <button
        type="submit"
        class="rounded-full bg-accent px-8 py-2 text-sm font-medium text-on-accent transition hover:bg-accent-hover"
      >
        保存
      </button>
    </div>
  </form>
</template>
