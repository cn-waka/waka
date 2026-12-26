<script setup lang="ts">
import {
  computeDisplacedMoves,
  GRID_DRAG_EXTEND_SLOTS,
  type GridDimensions,
  type GridItemSize,
  type GridPosition,
  resizePushDirection,
  type WidgetInFolder,
  type WidgetMove,
} from '@waka/core';
import { Check, Plus } from 'lucide-vue-next';
import { computed, onBeforeUnmount, ref } from 'vue';
import { resolveResizeBounds } from '../../plugins/define';
import { resolveWidgetDefinition } from '../../plugins/registry';
import WidgetCard from './WidgetCard.vue';

const props = defineProps<{
  widgets: WidgetInFolder[];
  dimensions: GridDimensions;
  gapSize: number;
  isEditing: boolean;
}>();

const emit = defineEmits<{
  updateWidgets: [next: WidgetInFolder[]];
  removeWidget: [instanceId: string];
  editWidget: [widget: WidgetInFolder];
  openAddWidget: [];
  doneEditing: [];
}>();

type DragState = {
  instanceId: string;
  startClientX: number;
  startClientY: number;
  deltaX: number;
  deltaY: number;
  targetPosition: GridPosition;
  displaced: WidgetMove[];
};

type ResizeState = {
  instanceId: string;
  startClientX: number;
  startClientY: number;
  pointerX: number;
  pointerY: number;
  scrollStartTop: number;
  pixelWidth: number;
  pixelHeight: number;
  widthUnits: number;
  heightUnits: number;
  displaced: WidgetMove[] | null;
};

const AUTOSCROLL_ZONE_PX = 80;
const AUTOSCROLL_MAX_SPEED = 12;

const scrollContainerRef = ref<HTMLElement | null>(null);
const drag = ref<DragState | null>(null);
const resize = ref<ResizeState | null>(null);
let autoscrollRaf: number | null = null;

function stopAutoscroll() {
  if (autoscrollRaf !== null) {
    cancelAnimationFrame(autoscrollRaf);
    autoscrollRaf = null;
  }
}

onBeforeUnmount(stopAutoscroll);

const activeGestureInstanceId = computed(() => drag.value?.instanceId ?? resize.value?.instanceId ?? null);

const displacedMap = computed(() => {
  const map = new Map<string, GridPosition>();
  const moves = drag.value?.displaced ?? resize.value?.displaced ?? [];
  for (const move of moves) {
    map.set(move.instanceId, move.position);
  }
  return map;
});

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function unitToPx(unit: number): number {
  return Math.max(48, unit * props.dimensions.boxSize - props.gapSize * 2);
}

function pxToUnit(px: number): number {
  return Math.round((px + props.gapSize * 2) / props.dimensions.boxSize);
}

function posToPx(pos: GridPosition): { x: number; y: number } {
  return {
    x: pos.x * props.dimensions.boxSize + props.gapSize,
    y: pos.y * props.dimensions.boxSize + props.gapSize,
  };
}

function cardStyle(w: WidgetInFolder) {
  const activeDrag = drag.value;
  if (activeDrag && activeDrag.instanceId === w.instanceId) {
    const origin = posToPx({ x: w.x, y: w.y });
    return {
      transform: `translate3d(${origin.x + activeDrag.deltaX}px, ${origin.y + activeDrag.deltaY}px, 0) scale(1.02)`,
      width: `${unitToPx(w.width)}px`,
      height: `${unitToPx(w.height)}px`,
      zIndex: 40,
      transition: 'none',
    };
  }

  const activeResize = resize.value;
  if (activeResize && activeResize.instanceId === w.instanceId) {
    const origin = posToPx({ x: w.x, y: w.y });
    return {
      transform: `translate3d(${origin.x}px, ${origin.y}px, 0)`,
      width: `${activeResize.pixelWidth}px`,
      height: `${activeResize.pixelHeight}px`,
      zIndex: 40,
      transition: 'none',
    };
  }

  const effectivePos = displacedMap.value.get(w.instanceId) ?? { x: w.x, y: w.y };
  const px = posToPx(effectivePos);
  return {
    transform: `translate3d(${px.x}px, ${px.y}px, 0)`,
    width: `${unitToPx(w.width)}px`,
    height: `${unitToPx(w.height)}px`,
    zIndex: 10,
    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), width 180ms ease, height 180ms ease',
  };
}

function liveSizeFor(w: WidgetInFolder): GridItemSize | undefined {
  if (resize.value && resize.value.instanceId === w.instanceId) {
    return { width: resize.value.widthUnits, height: resize.value.heightUnits };
  }
  return undefined;
}

const ghostStyle = computed(() => {
  if (drag.value) {
    const item = props.widgets.find((w) => w.instanceId === drag.value?.instanceId);
    if (!item) return null;
    const px = posToPx(drag.value.targetPosition);
    return {
      transform: `translate3d(${px.x}px, ${px.y}px, 0)`,
      width: `${unitToPx(item.width)}px`,
      height: `${unitToPx(item.height)}px`,
    };
  }
  if (resize.value) {
    const item = props.widgets.find((w) => w.instanceId === resize.value?.instanceId);
    if (!item) return null;
    const px = posToPx({ x: item.x, y: item.y });
    return {
      transform: `translate3d(${px.x}px, ${px.y}px, 0)`,
      width: `${unitToPx(resize.value.widthUnits)}px`,
      height: `${unitToPx(resize.value.heightUnits)}px`,
    };
  }
  return null;
});

const canvasStyle = computed(() => {
  const maxY = Math.max(
    props.dimensions.rows,
    ...props.widgets.map((w) => {
      const effectivePos = displacedMap.value.get(w.instanceId) ?? w;
      const effectiveH = resize.value?.instanceId === w.instanceId ? resize.value.heightUnits : w.height;
      return effectivePos.y + effectiveH;
    }),
  );
  return {
    width: '100%',
    height: `${maxY * props.dimensions.boxSize + 24}px`,
  };
});

function startDrag(item: WidgetInFolder, event: PointerEvent) {
  event.preventDefault();
  drag.value = {
    instanceId: item.instanceId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    deltaX: 0,
    deltaY: 0,
    targetPosition: { x: item.x, y: item.y },
    displaced: [],
  };

  const onMove = (e: PointerEvent) => {
    if (!drag.value) return;
    const dx = e.clientX - drag.value.startClientX;
    const dy = e.clientY - drag.value.startClientY;
    const maxX = Math.max(0, props.dimensions.columns - item.width);
    const nextX = clamp(Math.round(item.x + dx / props.dimensions.boxSize), 0, maxX);
    const nextY = Math.max(0, Math.round(item.y + dy / props.dimensions.boxSize));

    let targetPos = drag.value.targetPosition;
    let displaced = drag.value.displaced;
    if (nextX !== targetPos.x || nextY !== targetPos.y) {
      const moves = computeDisplacedMoves(props.dimensions, props.widgets, item, { x: nextX, y: nextY });
      if (moves !== null) {
        targetPos = { x: nextX, y: nextY };
        displaced = moves;
      }
    }

    drag.value = {
      ...drag.value,
      deltaX: dx,
      deltaY: dy,
      targetPosition: targetPos,
      displaced,
    };
  };

  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);

    const finished = drag.value;
    drag.value = null;
    if (!finished) return;

    const moveLookup = new Map<string, GridPosition>();
    moveLookup.set(finished.instanceId, finished.targetPosition);
    for (const m of finished.displaced) {
      moveLookup.set(m.instanceId, m.position);
    }

    const updated = props.widgets.map((w) => {
      const pos = moveLookup.get(w.instanceId);
      return pos ? { ...w, x: pos.x, y: pos.y } : w;
    });
    emit('updateWidgets', updated);
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}

function startResize(item: WidgetInFolder, event: PointerEvent) {
  const resolved = resolveWidgetDefinition(item.pluginId, item.widgetId);
  if (!resolved) return;
  const bounds = resolveResizeBounds(resolved.widget.appearance.resizable);
  if (!bounds.enabled) return;

  event.preventDefault();
  const handleEl = event.currentTarget as HTMLElement | null;
  try {
    handleEl?.setPointerCapture?.(event.pointerId);
  } catch {
    // ignore pointer capture issues on synthetic events
  }

  const maxAllowedWidth = Math.min(bounds.maxWidth, Math.max(item.width, props.dimensions.columns - item.x));
  const maxAllowedHeight = Math.min(bounds.maxHeight, props.dimensions.rows + GRID_DRAG_EXTEND_SLOTS - item.y);

  resize.value = {
    instanceId: item.instanceId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    pointerX: event.clientX,
    pointerY: event.clientY,
    scrollStartTop: scrollContainerRef.value?.scrollTop ?? 0,
    pixelWidth: unitToPx(item.width),
    pixelHeight: unitToPx(item.height),
    widthUnits: item.width,
    heightUnits: item.height,
    displaced: [],
  };

  const applyResizeFrame = () => {
    const state = resize.value;
    if (!state) return;

    const scrollDriftY = (scrollContainerRef.value?.scrollTop ?? 0) - state.scrollStartTop;
    const offsetX = state.pointerX - state.startClientX;
    const offsetY = state.pointerY - state.startClientY + scrollDriftY;

    const pixelWidth = clamp(
      unitToPx(item.width) + offsetX,
      unitToPx(bounds.minWidth),
      unitToPx(maxAllowedWidth),
    );
    const pixelHeight = clamp(
      unitToPx(item.height) + offsetY,
      unitToPx(bounds.minHeight),
      unitToPx(maxAllowedHeight),
    );

    const widthUnits = clamp(pxToUnit(pixelWidth), bounds.minWidth, maxAllowedWidth);
    const heightUnits = clamp(pxToUnit(pixelHeight), bounds.minHeight, maxAllowedHeight);

    let displaced = state.displaced;
    if (widthUnits !== state.widthUnits || heightUnits !== state.heightUnits) {
      const extendedGrid: GridDimensions = {
        ...props.dimensions,
        rows: Math.max(props.dimensions.rows, item.y + heightUnits + GRID_DRAG_EXTEND_SLOTS),
      };
      displaced = computeDisplacedMoves(
        extendedGrid,
        props.widgets,
        { ...item, width: widthUnits, height: heightUnits },
        { x: item.x, y: item.y },
        resizePushDirection(item, { width: widthUnits, height: heightUnits }),
      );
    }

    resize.value = {
      ...state,
      pixelWidth,
      pixelHeight,
      widthUnits,
      heightUnits,
      displaced,
    };
  };

  const stepAutoscroll = () => {
    if (!resize.value) {
      autoscrollRaf = null;
      return;
    }
    const container = scrollContainerRef.value;
    if (container) {
      const rect = container.getBoundingClientRect();
      const y = resize.value.pointerY;
      let vy = 0;
      if (y < rect.top + AUTOSCROLL_ZONE_PX) {
        vy = -AUTOSCROLL_MAX_SPEED * clamp((rect.top + AUTOSCROLL_ZONE_PX - y) / AUTOSCROLL_ZONE_PX, 0, 1);
      } else if (y > rect.bottom - AUTOSCROLL_ZONE_PX) {
        vy = AUTOSCROLL_MAX_SPEED * clamp((y - (rect.bottom - AUTOSCROLL_ZONE_PX)) / AUTOSCROLL_ZONE_PX, 0, 1);
      }
      if (vy !== 0) {
        container.scrollTop += vy;
        applyResizeFrame();
      }
    }
    autoscrollRaf = requestAnimationFrame(stepAutoscroll);
  };
  autoscrollRaf = requestAnimationFrame(stepAutoscroll);

  const onMove = (e: PointerEvent) => {
    if (!resize.value) return;
    resize.value.pointerX = e.clientX;
    resize.value.pointerY = e.clientY;
    applyResizeFrame();
  };

  const onUp = (e: PointerEvent) => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    stopAutoscroll();
    try {
      handleEl?.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }

    const finished = resize.value;
    resize.value = null;
    if (!finished || finished.displaced === null) return;
    if (finished.widthUnits === item.width && finished.heightUnits === item.height) return;

    const moveLookup = new Map<string, GridPosition>();
    for (const m of finished.displaced) {
      moveLookup.set(m.instanceId, m.position);
    }

    const updated = props.widgets.map((w) => {
      if (w.instanceId === item.instanceId) {
        return {
          ...w,
          width: finished.widthUnits,
          height: finished.heightUnits,
        };
      }
      const pos = moveLookup.get(w.instanceId);
      return pos ? { ...w, x: pos.x, y: pos.y } : w;
    });
    emit('updateWidgets', updated);
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}
</script>

<template>
  <div class="relative flex h-full w-full flex-1 flex-col overflow-hidden">
    <div ref="scrollContainerRef" class="relative flex-1 overflow-x-hidden overflow-y-auto">
      <div class="relative" :style="canvasStyle">
        <!-- 拖拽 / 缩放落点 Ghost 网格槽位预览 -->
        <div
          v-if="ghostStyle"
          class="pointer-events-none absolute top-0 left-0 z-0 rounded-2xl bg-frosted-strong transition-all duration-150"
          :style="ghostStyle"
        />

        <div
          v-for="item in widgets"
          :key="item.instanceId"
          class="absolute top-0 left-0"
          :style="cardStyle(item)"
        >
          <WidgetCard
            :item="item"
            :is-editing="isEditing"
            :is-dragging="drag?.instanceId === item.instanceId"
            :is-resizing="resize?.instanceId === item.instanceId"
            :other-gesture-active="Boolean(activeGestureInstanceId && activeGestureInstanceId !== item.instanceId)"
            :live-size="liveSizeFor(item)"
            @drag-start="startDrag(item, $event)"
            @resize-start="startResize(item, $event)"
            @edit="emit('editWidget', item)"
            @remove="emit('removeWidget', item.instanceId)"
          />
        </div>
      </div>
    </div>

    <!-- 编辑模式悬浮操作栏 -->
    <div
      v-if="isEditing"
      class="pointer-events-auto fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-surface-solid/95 p-2 shadow-2xl ring-1 ring-surface-edge backdrop-blur-xl"
    >
      <button
        type="button"
        class="flex items-center gap-1.5 rounded-xl bg-control px-4 py-2 text-xs font-medium text-text-primary transition hover:bg-control-hover"
        @click="emit('openAddWidget')"
      >
        <Plus class="h-4 w-4" />
        <span>添加小部件</span>
      </button>
      <button
        type="button"
        class="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-on-accent transition hover:bg-accent-hover"
        @click="emit('doneEditing')"
      >
        <Check class="h-4 w-4" />
        <span>完成编辑</span>
      </button>
    </div>
  </div>
</template>
