<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core';
import { computed, shallowRef } from 'vue';
import { useWidgetMetadata } from '../../../composables/useWidgetMetadata';
import type { ClockWidgetConfig } from './ClockWidgetConfig.vue';

const props = defineProps<{
  instanceId: string;
  config: ClockWidgetConfig;
}>();

const meta = useWidgetMetadata();
const now = shallowRef(new Date());
useIntervalFn(() => {
  now.value = new Date();
}, 1000);

const isSmall = computed(() => (meta?.value.size.width ?? 2) === 1 && (meta?.value.size.height ?? 2) === 1);

const timeText = computed(() => {
  const fmt = props.config.timeFormat ?? '24h';
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    second: fmt === '24h-sec' ? '2-digit' : undefined,
    hour12: fmt === '12h',
    timeZone: props.config.timeZone || undefined,
  };
  try {
    return new Intl.DateTimeFormat(fmt === '12h' ? 'en-US' : 'zh-CN', options).format(now.value);
  } catch {
    return now.value.toTimeString().slice(0, fmt === '24h-sec' ? 8 : 5);
  }
});

const dateText = computed(() => {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'long',
      day: 'numeric',
      weekday: 'short',
      timeZone: props.config.timeZone || undefined,
    }).format(now.value);
  } catch {
    return now.value.toLocaleDateString();
  }
});
</script>

<template>
  <div
    class="flex h-full w-full flex-col p-4 select-none"
    :class="isSmall ? 'justify-between text-left' : 'items-center justify-center gap-1.5 text-center'"
  >
    <div
      class="font-light tracking-wider tabular-nums text-text-primary"
      :class="isSmall ? 'text-2xl' : config.timeFormat === '24h-sec' ? 'text-3xl' : 'text-4xl'"
    >
      {{ timeText }}
    </div>
    <div v-if="config.showDate !== false && !isSmall" class="text-xs text-text-subtle">
      {{ dateText }}
    </div>
    <div
      v-if="config.city"
      class="truncate text-xs font-medium tracking-wide text-text-subtle"
      :class="isSmall ? '' : 'mt-1'"
    >
      {{ config.city }}
    </div>
  </div>
</template>
