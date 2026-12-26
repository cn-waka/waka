<script setup lang="ts">
import { Globe } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';

export type BookmarkWidgetConfig = {
  title: string;
  url: string;
  emoji?: string;
  checkStatus: boolean;
  openInNewTab: boolean;
};

const props = defineProps<{
  instanceId?: string;
  widgetId: string;
  currentConfig?: BookmarkWidgetConfig;
  saveConfiguration: (config: BookmarkWidgetConfig) => void | Promise<void>;
}>();

const { platform } = useStartpageRuntime();

const title = ref(props.currentConfig?.title ?? '');
const url = ref(props.currentConfig?.url ?? '');
const emoji = ref(props.currentConfig?.emoji ?? '');
const checkStatus = ref(props.currentConfig?.checkStatus ?? false);
const openInNewTab = ref(props.currentConfig?.openInNewTab ?? true);
const imgError = ref(false);

const normalizedUrl = computed(() => {
  const raw = url.value.trim();
  if (!raw) return '';
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
});

const previewFavicon = computed(() => {
  imgError.value = false;
  return normalizedUrl.value ? platform.getFaviconUrl(normalizedUrl.value, 64) : '';
});

function handleSubmit() {
  if (!title.value.trim() || !url.value.trim()) return;
  void props.saveConfiguration({
    title: title.value.trim(),
    url: normalizedUrl.value,
    emoji: emoji.value.trim() || undefined,
    checkStatus: checkStatus.value,
    openInNewTab: openInNewTab.value,
  });
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <div class="flex items-start gap-4">
      <div class="flex flex-col gap-1.5">
        <span class="text-xs text-text-subtle">图标</span>
        <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-control ring-1 ring-control-edge">
          <span v-if="emoji.trim()" class="text-2xl">{{ emoji.trim() }}</span>
          <img
            v-else-if="previewFavicon && !imgError"
            :src="previewFavicon"
            alt=""
            class="h-9 w-9 rounded-md object-contain"
            @error="imgError = true"
          />
          <Globe v-else class="h-7 w-7 text-icon" />
        </div>
        <input
          v-model="emoji"
          type="text"
          maxlength="4"
          placeholder="Emoji"
          class="w-16 rounded-lg bg-frosted px-2 py-1 text-center text-xs text-text-primary placeholder:text-text-placeholder focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>

      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-text-subtle">标题</span>
          <input
            v-model="title"
            type="text"
            required
            placeholder="例如：GitHub"
            class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
          />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-text-subtle">URL</span>
          <input
            v-model="url"
            type="text"
            required
            placeholder="https://github.com"
            class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
          />
        </label>
      </div>
    </div>

    <div class="flex flex-col gap-2.5 pt-1">
      <label class="flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
        <input v-model="checkStatus" type="checkbox" class="h-4 w-4 accent-[var(--ds-accent)]" />
        <span>检查页面状态</span>
        <span class="text-xs text-text-placeholder">（显示站点在线状态圆点）</span>
      </label>

      <label class="flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
        <input v-model="openInNewTab" type="checkbox" class="h-4 w-4 accent-[var(--ds-accent)]" />
        <span>在新标签页中打开</span>
      </label>
    </div>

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
