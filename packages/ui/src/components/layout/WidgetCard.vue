<script setup lang="ts">
import type { GridItemSize, WidgetInFolder } from '@waka/core';
import {
  ArrowDown,
  ArrowUp,
  Columns2,
  GripVertical,
  MoveDiagonal2,
  Pencil,
  ShieldAlert,
  X,
} from 'lucide-vue-next';
import { computed } from 'vue';
import { useStartpageRuntime } from '../../composables/usePlatform';
import { provideWidgetMetadata } from '../../composables/useWidgetMetadata';
import { isSupportedOnPlatform, resolveResizeBounds } from '../../plugins/define';
import { resolveWidgetDefinition } from '../../plugins/registry';

const props = defineProps<{
  item: WidgetInFolder;
  isEditing: boolean;
  isMobile?: boolean;
  mobileColSpan?: 1 | 2;
  isDragging?: boolean;
  isResizing?: boolean;
  otherGestureActive?: boolean;
  liveSize?: GridItemSize;
}>();

const emit = defineEmits<{
  remove: [];
  edit: [];
  dragStart: [event: PointerEvent];
  resizeStart: [event: PointerEvent];
  moveMobile: [direction: 'up' | 'down'];
  toggleMobileSpan: [];
}>();

const { platform } = useStartpageRuntime();

const resolved = computed(() => resolveWidgetDefinition(props.item.pluginId, props.item.widgetId));
const isSupported = computed(() =>
  resolved.value ? isSupportedOnPlatform(resolved.value.widget.requiredCapabilities, platform) : false,
);
const canConfigure = computed(() => Boolean(resolved.value?.widget.configurationScreen));
const canResize = computed(() =>
  resolved.value ? resolveResizeBounds(resolved.value.widget.appearance.resizable).enabled : false,
);

const parsedConfig = computed<Record<string, unknown>>(() => {
  if (!resolved.value) return props.item.configuration;
  try {
    return resolved.value.widget.decode(props.item.configuration);
  } catch {
    return resolved.value.widget.defaultConfig;
  }
});

const effectiveSize = computed<GridItemSize>(() => props.liveSize ?? {
  width: props.item.width,
  height: props.item.height,
});

provideWidgetMetadata(
  computed(() => ({
    pluginId: props.item.pluginId,
    widgetId: props.item.widgetId,
    instanceId: props.item.instanceId,
    size: effectiveSize.value,
    isEditing: props.isEditing,
  })),
);

const isBusy = computed(() => Boolean(props.isDragging || props.isResizing));
</script>

<template>
  <div class="group/card relative h-full w-full">
    <!-- 内容卡片容器（独立 overflow-hidden，不裁切四角悬浮按钮） -->
    <div
      class="widget-surface relative flex h-full w-full flex-col overflow-hidden rounded-2xl transition-shadow duration-200"
      :class="[
        isEditing ? 'ring-1 ring-accent-border/55' : '',
        isBusy ? 'shadow-2xl ring-2 ring-accent' : '',
      ]"
    >
      <template v-if="resolved && isSupported">
        <component
          :is="resolved.widget.component"
          :instance-id="item.instanceId"
          :config="parsedConfig"
          :class="isEditing ? 'pointer-events-none select-none' : ''"
        />
      </template>

      <div
        v-else
        class="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-text-subtle"
      >
        <ShieldAlert class="h-5 w-5 text-icon" />
        <span>当前终端不支持此组件</span>
        <span class="text-[11px] text-text-placeholder">{{ item.pluginId }} / {{ item.widgetId }}</span>
      </div>

      <!-- 拖拽/缩放时的交互遮罩，避免误触内部表单 -->
      <div v-if="isEditing" class="absolute inset-0 z-10" />

      <!-- 实时缩放网格尺寸徽标 -->
      <div
        v-if="isResizing"
        class="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full bg-surface-solid/90 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-text-primary shadow ring-1 ring-surface-edge"
      >
        {{ effectiveSize.width }} × {{ effectiveSize.height }}
      </div>
    </div>

    <!-- 桌面端：Anori 风格四角悬浮圆形控制按钮 -->
    <template v-if="isEditing && !isMobile && !otherGestureActive">
      <!-- 左上角：拖拽移动 -->
      <button
        v-if="!isResizing"
        type="button"
        aria-label="移动小部件"
        title="按住拖动移动"
        class="absolute -top-3 -left-3 z-30 flex h-8 w-8 cursor-grab items-center justify-center rounded-full bg-accent text-on-accent shadow-lg transition duration-150 hover:scale-105 hover:bg-accent-hover active:cursor-grabbing"
        :class="
          isDragging
            ? 'pointer-events-none opacity-100'
            : 'opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100'
        "
        @pointerdown.stop="emit('dragStart', $event)"
      >
        <GripVertical class="h-4 w-4" />
      </button>

      <!-- 右上角：删除组件 -->
      <button
        v-if="!isDragging && !isResizing"
        type="button"
        aria-label="移除小部件"
        title="移除小部件"
        class="absolute -top-3 -right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-on-accent opacity-0 shadow-lg transition duration-150 group-hover/card:opacity-100 group-focus-within/card:opacity-100 hover:scale-105 hover:bg-status-down hover:text-white"
        @click.stop="emit('remove')"
      >
        <X class="h-4 w-4" />
      </button>

      <!-- 右上角下方：编辑小部件属性 -->
      <button
        v-if="canConfigure && !isDragging && !isResizing"
        type="button"
        aria-label="编辑小部件"
        title="编辑小部件属性"
        class="absolute top-7 -right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-on-accent opacity-0 shadow-lg transition duration-150 group-hover/card:opacity-100 group-focus-within/card:opacity-100 hover:scale-105 hover:bg-accent-hover"
        @click.stop="emit('edit')"
      >
        <Pencil class="h-3.5 w-3.5" />
      </button>

      <!-- 右下角：拖拽缩放网格宽高 -->
      <button
        v-if="canResize && !isDragging"
        type="button"
        aria-label="调整小部件尺寸"
        title="按住拖动调整网格宽高"
        class="absolute -right-3 -bottom-3 z-30 flex h-8 w-8 cursor-nwse-resize touch-none items-center justify-center rounded-full bg-accent text-on-accent shadow-lg transition duration-150 hover:scale-105 hover:bg-accent-hover"
        :class="
          isResizing
            ? 'opacity-100'
            : 'opacity-0 group-hover/card:opacity-100 group-focus-within/card:opacity-100'
        "
        @pointerdown.stop="emit('resizeStart', $event)"
      >
        <MoveDiagonal2 class="h-4 w-4 rotate-90" />
      </button>
    </template>

    <!-- 移动端 H5：紧凑编辑工具条（含排序、列宽切换、属性编辑、删除） -->
    <div
      v-if="isEditing && isMobile"
      class="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-1 rounded-t-2xl bg-surface-solid/90 px-2 py-1.5 backdrop-blur-md"
    >
      <div class="flex items-center gap-1">
        <button
          type="button"
          aria-label="上移"
          class="flex h-6 w-6 items-center justify-center rounded-md bg-frosted text-icon"
          @click.stop="emit('moveMobile', 'up')"
        >
          <ArrowUp class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="下移"
          class="flex h-6 w-6 items-center justify-center rounded-md bg-frosted text-icon"
          @click.stop="emit('moveMobile', 'down')"
        >
          <ArrowDown class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="切换半宽/全宽"
          class="flex h-6 items-center gap-1 rounded-md bg-frosted px-1.5 text-[10px] text-icon"
          @click.stop="emit('toggleMobileSpan')"
        >
          <Columns2 class="h-3 w-3" />
          <span>{{ mobileColSpan === 2 ? '全宽' : '半宽' }}</span>
        </button>
      </div>

      <div class="flex items-center gap-1">
        <button
          v-if="canConfigure"
          type="button"
          aria-label="编辑小部件"
          class="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-on-accent"
          @click.stop="emit('edit')"
        >
          <Pencil class="h-3 w-3" />
        </button>
        <button
          type="button"
          aria-label="移除小部件"
          class="flex h-6 w-6 items-center justify-center rounded-md bg-frosted text-icon transition hover:bg-status-down hover:text-white"
          @click.stop="emit('remove')"
        >
          <X class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
