<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core';
import { computed, shallowRef } from 'vue';

defineProps<{
  instanceId: string;
  config: Record<string, unknown>;
}>();

const now = shallowRef(new Date());
useIntervalFn(() => {
  now.value = new Date();
}, 60_000);

const progress = computed(() => {
  const d = now.value;
  const start = new Date(d.getFullYear(), 0, 1).getTime();
  const end = new Date(d.getFullYear() + 1, 0, 1).getTime();
  return Math.min(1, Math.max(0, (d.getTime() - start) / (end - start)));
});

const percent = computed(() => Math.round(progress.value * 100));
const radius = 34;
const circumference = 2 * Math.PI * radius;
const dashOffset = computed(() => circumference * (1 - progress.value));
</script>

<template>
  <div class="flex h-full w-full flex-col items-center justify-center p-3 select-none">
    <div class="relative flex h-24 w-24 items-center justify-center">
      <svg class="h-full w-full -rotate-90" viewBox="0 0 84 84">
        <circle
          cx="42"
          cy="42"
          :r="radius"
          fill="none"
          stroke="var(--ds-frosted-strong)"
          stroke-width="7"
        />
        <circle
          cx="42"
          cy="42"
          :r="radius"
          fill="none"
          stroke="var(--ds-accent)"
          stroke-width="7"
          stroke-linecap="round"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="dashOffset"
          class="transition-all duration-500"
        />
      </svg>
      <div class="absolute flex flex-col items-center">
        <span class="text-sm font-semibold text-text-primary">{{ percent }}%</span>
        <span class="text-[10px] text-text-subtle">Year</span>
      </div>
    </div>
  </div>
</template>
