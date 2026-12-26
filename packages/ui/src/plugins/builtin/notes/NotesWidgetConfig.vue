<script setup lang="ts">
import { ref } from 'vue';

export type NotesWidgetConfig = {
  placeholderTitle: string;
  fontSize: 'sm' | 'base' | 'lg';
};

const props = defineProps<{
  instanceId?: string;
  widgetId: string;
  currentConfig?: NotesWidgetConfig;
  saveConfiguration: (config: NotesWidgetConfig) => void | Promise<void>;
}>();

const placeholderTitle = ref(props.currentConfig?.placeholderTitle ?? '随手笔记');
const fontSize = ref<NotesWidgetConfig['fontSize']>(props.currentConfig?.fontSize ?? 'sm');

function handleSubmit() {
  void props.saveConfiguration({
    placeholderTitle: placeholderTitle.value.trim() || '随手笔记',
    fontSize: fontSize.value,
  });
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">默认占位标题</span>
      <input
        v-model="placeholderTitle"
        type="text"
        placeholder="例如：购物清单 / 会议记录"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
      />
    </label>

    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">正文字号</span>
      <select
        v-model="fontSize"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
      >
        <option value="sm">紧凑（12px）</option>
        <option value="base">标准（14px）</option>
        <option value="lg">大号（16px）</option>
      </select>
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
