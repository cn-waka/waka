<script setup lang="ts">
import { ExternalLink, Globe } from 'lucide-vue-next';
import { computed, onMounted, ref, watch } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import { useWidgetMetadata } from '../../../composables/useWidgetMetadata';
import type { BookmarkWidgetConfig } from './BookmarkWidgetConfig.vue';

const props = defineProps<{
  instanceId: string;
  config: BookmarkWidgetConfig;
}>();

const { platform } = useStartpageRuntime();
const meta = useWidgetMetadata();
const imgFailed = ref(false);
const siteStatus = ref<'idle' | 'up' | 'down'>('idle');

const normalizedUrl = computed(() => {
  const raw = (props.config.url || 'https://github.com').trim();
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
});

const hostname = computed(() => {
  try {
    return new URL(normalizedUrl.value).hostname;
  } catch {
    return normalizedUrl.value;
  }
});

const faviconUrl = computed(() => {
  imgFailed.value = false;
  return platform.getFaviconUrl(normalizedUrl.value, 64);
});

const isWide = computed(() => (meta?.value.size.width ?? 1) >= 2);

async function probeStatus() {
  if (!props.config.checkStatus) {
    siteStatus.value = 'idle';
    return;
  }
  try {
    const resp = await platform.fetchCors(normalizedUrl.value, { method: 'HEAD' });
    siteStatus.value = resp.status >= 500 ? 'down' : 'up';
  } catch {
    siteStatus.value = 'down';
  }
}

onMounted(() => {
  void probeStatus();
});

watch(
  () => [props.config.url, props.config.checkStatus],
  () => {
    void probeStatus();
  },
);

function handleOpen() {
  void platform.openUrl(normalizedUrl.value, { newTab: props.config.openInNewTab !== false });
}
</script>

<template>
  <button
    type="button"
    class="group flex h-full w-full p-4 text-left transition hover:bg-ghost-hover"
    :class="isWide ? 'flex-row items-center justify-between gap-4' : 'flex-col justify-between'"
    @click="handleOpen"
  >
    <div v-if="!isWide" class="flex items-start justify-between gap-2">
      <div class="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-frosted">
        <span v-if="config.emoji" class="text-xl">{{ config.emoji }}</span>
        <img
          v-else-if="faviconUrl && !imgFailed"
          :src="faviconUrl"
          alt=""
          class="h-6 w-6 rounded-sm object-contain"
          @error="imgFailed = true"
        />
        <Globe v-else class="h-5 w-5 text-icon" />
      </div>
      <div class="flex items-center gap-1.5">
        <span
          v-if="config.checkStatus && siteStatus !== 'idle'"
          class="h-2 w-2 rounded-full"
          :class="siteStatus === 'up' ? 'bg-status-up' : 'bg-status-down'"
          :title="siteStatus === 'up' ? '站点在线' : '站点不可达'"
        />
        <ExternalLink class="h-3.5 w-3.5 text-text-placeholder opacity-0 transition group-hover:opacity-100" />
      </div>
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-1.5">
        <span class="truncate font-medium text-text-primary" :class="isWide ? 'text-base' : 'text-sm'">
          {{ config.title || hostname }}
        </span>
        <span
          v-if="isWide && config.checkStatus && siteStatus !== 'idle'"
          class="h-2 w-2 shrink-0 rounded-full"
          :class="siteStatus === 'up' ? 'bg-status-up' : 'bg-status-down'"
        />
      </div>
      <div class="truncate text-[11px] text-text-subtle">
        {{ hostname }}
      </div>
    </div>

    <div
      v-if="isWide"
      class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-frosted"
    >
      <span v-if="config.emoji" class="text-2xl">{{ config.emoji }}</span>
      <img
        v-else-if="faviconUrl && !imgFailed"
        :src="faviconUrl"
        alt=""
        class="h-8 w-8 rounded-md object-contain"
        @error="imgFailed = true"
      />
      <Globe v-else class="h-6 w-6 text-icon" />
    </div>
  </button>
</template>
