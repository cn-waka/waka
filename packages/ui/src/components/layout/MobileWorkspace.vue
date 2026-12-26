<script setup lang="ts">
import {
  type Folder,
  HOME_FOLDER,
  resolveMobileColSpan,
  sortWidgetsForMobile,
  type WidgetInFolder,
} from '@waka/core';
import { useSwipe } from '@vueuse/core';
import { Check, Folder as FolderIcon, Home, Pencil, Plus, Settings } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import WidgetCard from './WidgetCard.vue';

const props = defineProps<{
  folders: Folder[];
  activeFolderId: string;
  widgets: WidgetInFolder[];
  isEditing: boolean;
}>();

const emit = defineEmits<{
  selectFolder: [id: string];
  updateWidgets: [next: WidgetInFolder[]];
  removeWidget: [instanceId: string];
  editWidget: [widget: WidgetInFolder];
  toggleEdit: [];
  openAddWidget: [];
  openSettings: [];
}>();

const swipeTargetRef = ref<HTMLElement | null>(null);
const customFolders = computed(() => props.folders.filter((f) => f.id !== HOME_FOLDER.id));

useSwipe(swipeTargetRef, {
  threshold: 60,
  onSwipeEnd(_e, direction) {
    if (props.isEditing) return;
    const idx = props.folders.findIndex((f) => f.id === props.activeFolderId);
    if (idx < 0) return;
    if (direction === 'left') {
      const next = props.folders[idx + 1];
      if (next) emit('selectFolder', next.id);
    } else if (direction === 'right') {
      const prev = props.folders[idx - 1];
      if (prev) emit('selectFolder', prev.id);
    }
  },
});

const orderedWidgets = computed(() => sortWidgetsForMobile(props.widgets));

function moveMobileOrder(instanceId: string, direction: 'up' | 'down') {
  const list = orderedWidgets.value.slice();
  const idx = list.findIndex((w) => w.instanceId === instanceId);
  if (idx < 0) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  const current = list[idx];
  const target = list[swapIdx];
  if (!current || !target) return;

  list[idx] = target;
  list[swapIdx] = current;
  const orderMap = new Map(list.map((w, i) => [w.instanceId, i]));

  const next = props.widgets.map((w) => ({
    ...w,
    mobile: {
      ...w.mobile,
      order: orderMap.get(w.instanceId) ?? w.mobile?.order ?? 999,
    },
  }));
  emit('updateWidgets', next);
}

function toggleSpan(instanceId: string) {
  const next = props.widgets.map((w) => {
    if (w.instanceId !== instanceId) return w;
    const current = resolveMobileColSpan(w);
    return {
      ...w,
      mobile: {
        order: w.mobile?.order ?? orderedWidgets.value.findIndex((o) => o.instanceId === w.instanceId),
        ...w.mobile,
        colSpan: (current === 2 ? 1 : 2) as 1 | 2,
      },
    };
  });
  emit('updateWidgets', next);
}
</script>

<template>
  <div class="flex h-full w-full flex-col overflow-hidden">
    <!-- H5 顶部文件夹胶囊栏 -->
    <header class="flex shrink-0 items-center justify-between gap-2 px-4 pt-3 pb-2">
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          class="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition"
          :class="
            activeFolderId === HOME_FOLDER.id
              ? 'bg-accent text-on-accent'
              : 'bg-frosted text-text-subtle hover:bg-frosted-strong'
          "
          @click="emit('selectFolder', HOME_FOLDER.id)"
        >
          <Home class="h-3.5 w-3.5" />
          <span>主页</span>
        </button>

        <button
          v-for="folder in customFolders"
          :key="folder.id"
          type="button"
          class="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition"
          :class="
            folder.id === activeFolderId
              ? 'bg-accent text-on-accent'
              : 'bg-frosted text-text-subtle hover:bg-frosted-strong'
          "
          @click="emit('selectFolder', folder.id)"
        >
          <FolderIcon class="h-3.5 w-3.5" />
          <span>{{ folder.name }}</span>
        </button>
      </div>

      <span class="shrink-0 rounded-full bg-frosted px-2 py-0.5 text-[10px] text-text-subtle">
        H5
      </span>
    </header>

    <!-- H5 类 iOS 主屏 2 列等宽流式网格 -->
    <main ref="swipeTargetRef" class="flex-1 overflow-y-auto px-3.5 pt-1 pb-24">
      <div class="grid grid-cols-2 gap-3">
        <div
          v-for="item in orderedWidgets"
          :key="item.instanceId"
          :class="[
            resolveMobileColSpan(item) === 2 ? 'col-span-2 min-h-44' : 'col-span-1 aspect-square',
          ]"
        >
          <WidgetCard
            :item="item"
            :is-editing="isEditing"
            :is-mobile="true"
            :mobile-col-span="resolveMobileColSpan(item)"
            @edit="emit('editWidget', item)"
            @remove="emit('removeWidget', item.instanceId)"
            @move-mobile="moveMobileOrder(item.instanceId, $event)"
            @toggle-mobile-span="toggleSpan(item.instanceId)"
          />
        </div>
      </div>
    </main>

    <!-- H5 底部悬浮操作栏（安全区适配） -->
    <nav
      class="pb-safe fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-divider bg-surface-solid/90 px-4 pt-2.5 backdrop-blur-xl"
    >
      <button
        type="button"
        class="flex flex-col items-center gap-0.5 text-[11px] text-icon"
        @click="emit('openAddWidget')"
      >
        <Plus class="h-5 w-5" />
        <span>添加</span>
      </button>

      <button
        type="button"
        class="flex flex-col items-center gap-0.5 text-[11px]"
        :class="isEditing ? 'text-accent' : 'text-icon'"
        @click="emit('toggleEdit')"
      >
        <Check v-if="isEditing" class="h-5 w-5" />
        <Pencil v-else class="h-5 w-5" />
        <span>{{ isEditing ? '完成' : '整理' }}</span>
      </button>

      <button
        type="button"
        class="flex flex-col items-center gap-0.5 text-[11px] text-icon"
        @click="emit('openSettings')"
      >
        <Settings class="h-5 w-5" />
        <span>设置</span>
      </button>
    </nav>
  </div>
</template>
