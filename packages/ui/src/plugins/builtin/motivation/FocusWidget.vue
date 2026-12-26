<script setup lang="ts">
import { startpageSchema } from '@waka/core';
import { computed } from 'vue';
import { useStorageItem } from '../../../composables/useStorage';

const props = defineProps<{
  instanceId: string;
  config: Record<string, unknown>;
}>();

const store = useStorageItem(startpageSchema.focusWidgetStore.byId(props.instanceId));
const today = new Date().toISOString().slice(0, 10);

const focusText = computed({
  get: () => store.value.value?.text ?? '',
  set: (val: string) => {
    void store.set({ text: val, updatedDate: today });
  },
});
</script>

<template>
  <div class="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center">
    <span class="text-[11px] tracking-wider text-text-subtle">TODAY'S FOCUS</span>
    <input
      v-model="focusText"
      type="text"
      placeholder="写下今天最重要的一件事..."
      class="w-full bg-transparent text-center text-base font-medium text-text-primary placeholder:text-text-placeholder focus:outline-none"
    />
  </div>
</template>
