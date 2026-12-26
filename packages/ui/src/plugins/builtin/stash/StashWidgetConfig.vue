<script setup lang="ts">
import { ref } from 'vue';

export type StashWidgetConfig = {
  title: string;
  compactView: boolean;
};

const props = defineProps<{
  instanceId?: string;
  widgetId: string;
  currentConfig?: StashWidgetConfig;
  saveConfiguration: (config: StashWidgetConfig) => void | Promise<void>;
}>();

const title = ref(props.currentConfig?.title ?? 'Tab Stash');
const compactView = ref(props.currentConfig?.compactView ?? false);

function handleSubmit() {
  void props.saveConfiguration({
    title: title.value.trim() || 'Tab Stash',
    compactView: compactView.value,
  });
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">暂存箱标题</span>
      <input
        v-model="title"
        type="text"
        placeholder="Tab Stash"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
      />
    </label>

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
