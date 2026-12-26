import type { GridDimensions, GridItemSize, GridPosition, GridRect, GridWidgetPlacement } from './types';

export const GRID_DRAG_EXTEND_SLOTS = 2;

export function rectsOverlap(a: GridRect, b: GridRect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

export function calculateColumnWidth(containerWidth: number, desiredSize: number, minSize: number): number {
  if (containerWidth <= 0) return desiredSize;
  const maxCols = Math.max(1, Math.floor(containerWidth / minSize));
  const desiredCols = Math.max(1, Math.floor(containerWidth / desiredSize));
  if (desiredCols === maxCols) {
    return containerWidth / desiredCols;
  }
  const candidate = containerWidth / maxCols;
  return candidate >= minSize ? candidate : desiredSize;
}

export function canPlaceItemInGrid(params: {
  grid: GridDimensions;
  item: GridItemSize;
  layout: GridRect[];
  position: GridPosition;
  allowOutOfBounds?: boolean;
}): boolean {
  const { grid, item, layout, position, allowOutOfBounds = false } = params;
  if (position.x < 0 || position.y < 0) return false;
  if (!allowOutOfBounds) {
    if (position.x + item.width > grid.columns || position.y + item.height > grid.rows) {
      return false;
    }
  }
  const target: GridRect = { ...position, ...item };
  return !layout.some((other) => rectsOverlap(target, other));
}

export function findFirstFreeSlot(
  grid: GridDimensions,
  layout: GridRect[],
  size: GridItemSize,
): GridPosition {
  const cols = Math.max(grid.columns, size.width, 4);
  const maxRows = Math.max(grid.rows + 10, 20);
  for (let y = 0; y < maxRows; y++) {
    for (let x = 0; x <= cols - size.width; x++) {
      if (canPlaceItemInGrid({ grid: { ...grid, columns: cols, rows: maxRows }, item: size, layout, position: { x, y } })) {
        return { x, y };
      }
    }
  }
  const maxY = layout.reduce((acc, item) => Math.max(acc, item.y + item.height), 0);
  return { x: 0, y: maxY };
}

/**
 * 移动端 H5 流式排序推导：
 * 优先使用独立的 `mobile.order`（手机端手动调整不破坏桌面端 2D 坐标），
 * 未设置时按桌面阅读序（先 y 后 x）自动推导，同时推导默认 colSpan（1×1 占半宽，宽组件占全宽）。
 */
export function sortWidgetsForMobile<T extends GridWidgetPlacement>(widgets: readonly T[]): T[] {
  return widgets
    .filter((w) => !w.mobile?.hiddenOnMobile)
    .slice()
    .sort((a, b) => {
      const aOrder = a.mobile?.order;
      const bOrder = b.mobile?.order;
      if (aOrder !== undefined && bOrder !== undefined) return aOrder - bOrder;
      if (aOrder !== undefined) return -1;
      if (bOrder !== undefined) return 1;
      return a.y - b.y || a.x - b.x;
    });
}

export function resolveMobileColSpan(widget: GridWidgetPlacement): 1 | 2 {
  if (widget.mobile?.colSpan) return widget.mobile.colSpan;
  return widget.width >= 2 ? 2 : 1;
}
