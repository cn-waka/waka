import { calculateColumnWidth, type GridDimensions, type GridWidgetPlacement } from '@waka/core';
import { useResizeObserver } from '@vueuse/core';
import { type Ref, ref, watch } from 'vue';

export function useGridDimensions(
  containerRef: Ref<HTMLElement | null>,
  blockSize: Ref<number>,
  minBlockSize: Ref<number>,
  widgets: Ref<readonly GridWidgetPlacement[]>,
) {
  const dimensions = ref<GridDimensions>({
    boxSize: blockSize.value,
    columns: 6,
    rows: 4,
    minColumns: 6,
    minRows: 4,
  });

  function recalculate() {
    const el = containerRef.value;
    if (!el) return;
    const style = window.getComputedStyle(el);
    const padX = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight);
    const padY = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
    const contentWidth = el.clientWidth - padX;
    const contentHeight = el.clientHeight - padY;
    if (contentWidth <= 0 || contentHeight <= 0) return;

    const baseBoxSize = calculateColumnWidth(contentWidth, blockSize.value, minBlockSize.value);
    const minColumns = Math.max(2, Math.floor(contentWidth / baseBoxSize));
    const maxCol = widgets.value.reduce((acc, w) => Math.max(acc, w.x + w.width), 0);
    const columns = Math.max(minColumns, maxCol);
    // 向下取整确保 columns * boxSize 严格不超过容器可用内容宽度，避免触发水平滚动条
    const boxSize = Math.floor(contentWidth / columns);

    const minRows = Math.max(2, Math.floor(contentHeight / Math.max(1, boxSize)));
    const maxRow = widgets.value.reduce((acc, w) => Math.max(acc, w.y + w.height), 0);

    dimensions.value = {
      boxSize,
      columns,
      rows: Math.max(minRows, maxRow),
      minColumns,
      minRows,
    };
  }

  useResizeObserver(containerRef, recalculate);
  watch([blockSize, minBlockSize, widgets], recalculate, { deep: false });

  return dimensions;
}
