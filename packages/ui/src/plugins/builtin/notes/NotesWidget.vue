<script setup lang="ts">
import { startpageSchema } from '@waka/core';
import { computed } from 'vue';
import { useStorageItem } from '../../../composables/useStorage';
import type { NotesWidgetConfig } from './NotesWidgetConfig.vue';

const props = defineProps<{
  instanceId: string;
  config: NotesWidgetConfig;
}>();

const store = useStorageItem(startpageSchema.notesWidgetStore.byId(props.instanceId));

const title = computed({
  get: () => store.value.value?.title ?? '',
  set: (val: string) => {
    void store.set({ title: val, body: store.value.value?.body ?? '' });
  },
});

const body = computed({
  get: () => store.value.value?.body ?? '',
  set: (val: string) => {
    void store.set({ title: store.value.value?.title ?? '', body: val });
  },
});

const bodySizeClass = computed(() => {
  if (props.config.fontSize === 'lg') return 'text-base';
  if (props.config.fontSize === 'base') return 'text-sm';
  return 'text-xs';
});
</script>

<template>
  <div class="flex h-full w-full flex-col gap-1.5 p-4">
    <input
      v-model="title"
      type="text"
      :placeholder="config.placeholderTitle || '便签标题'"
      class="w-full bg-transparent text-sm font-medium text-text-primary placeholder:text-text-placeholder focus:outline-none"
    />
    <textarea
      v-model="body"
      placeholder="随手记录灵感、清单或 Markdown 草稿..."
      class="w-full flex-1 resize-none bg-transparent leading-relaxed text-text-subtle placeholder:text-text-placeholder focus:outline-none"
      :class="bodySizeClass"
    />
  </div>
</template>
