<script setup lang="ts">
import { startpageSchema, type TaskItem } from '@waka/core';
import { Check, Plus, Trash2 } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useStorageItem } from '../../../composables/useStorage';
import type { TasksWidgetConfig } from './TasksWidgetConfig.vue';

const props = defineProps<{
  instanceId: string;
  config: TasksWidgetConfig;
}>();

const store = useStorageItem(startpageSchema.tasksWidgetStore.byId(props.instanceId));
const draft = ref('');

const tasks = computed<TaskItem[]>(() => store.value.value?.tasks ?? []);

async function addTask() {
  const text = draft.value.trim();
  if (!text) return;
  draft.value = '';
  const next: TaskItem[] = [...tasks.value, { id: crypto.randomUUID(), text, done: false }];
  await store.set({ tasks: next });
}

async function toggleTask(id: string) {
  const next = tasks.value.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  await store.set({ tasks: next });
}

async function removeTask(id: string) {
  const next = tasks.value.filter((t) => t.id !== id);
  await store.set({ tasks: next });
}
</script>

<template>
  <div class="flex h-full w-full flex-col gap-2.5 p-4">
    <div class="flex items-center justify-between gap-2">
      <h3 class="truncate text-sm font-medium tracking-wide text-text-primary">
        {{ config.title || '今日待办' }}
      </h3>
      <span class="rounded-full bg-frosted px-2 py-0.5 text-[11px] text-text-subtle">
        {{ tasks.filter((t) => !t.done).length }}
      </span>
    </div>

    <form class="flex items-center gap-1.5" @submit.prevent="addTask">
      <input
        v-model="draft"
        type="text"
        placeholder="添加新待办..."
        class="min-w-0 flex-1 rounded-lg bg-frosted px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-placeholder focus:outline-none focus:ring-1 focus:ring-accent"
      />
      <button
        type="submit"
        aria-label="添加待办"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent transition hover:bg-accent-hover"
      >
        <Plus class="h-3.5 w-3.5" />
      </button>
    </form>

    <ul class="flex flex-1 flex-col overflow-y-auto pr-0.5" :class="config.compactView ? 'gap-0.5' : 'gap-1.5'">
      <li
        v-for="task in tasks"
        :key="task.id"
        class="group flex items-center gap-2 rounded-lg px-1.5 text-xs transition hover:bg-ghost-hover"
        :class="config.compactView ? 'py-0.5' : 'py-1'"
      >
        <button
          type="button"
          class="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition"
          :class="task.done ? 'border-accent bg-accent text-on-accent' : 'border-control-edge bg-frosted'"
          @click="toggleTask(task.id)"
        >
          <Check v-if="task.done" class="h-3 w-3" />
        </button>
        <span
          class="min-w-0 flex-1 truncate transition"
          :class="task.done ? 'text-text-placeholder line-through' : 'text-text-primary'"
        >
          {{ task.text }}
        </span>
        <button
          type="button"
          aria-label="删除待办"
          class="opacity-60 transition hover:text-status-down md:opacity-0 md:group-hover:opacity-100"
          @click="removeTask(task.id)"
        >
          <Trash2 class="h-3.5 w-3.5" />
        </button>
      </li>
      <li v-if="tasks.length === 0" class="py-4 text-center text-xs text-text-placeholder">
        这里没有任务
      </li>
    </ul>
  </div>
</template>
