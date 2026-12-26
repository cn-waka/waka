<script setup lang="ts">
import { ref } from 'vue';

export type TasksWidgetConfig = {
  title: string;
  compactView: boolean;
};

const props = defineProps<{
  instanceId?: string;
  widgetId: string;
  currentConfig?: TasksWidgetConfig;
  saveConfiguration: (config: TasksWidgetConfig) => void | Promise<void>;
}>();

const title = ref(props.currentConfig?.title ?? '今日待办');
const compactView = ref(props.currentConfig?.compactView ?? false);

function handleSubmit() {
  void props.saveConfiguration({
    title: title.value.trim() || '今日待办',
    compactView: compactView.value,
  });
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">清单标题</span>
      <input
        v-model="title"
        type="text"
        placeholder="例如：要做的 / 今日待办"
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
