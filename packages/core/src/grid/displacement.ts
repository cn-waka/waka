import type { GridDimensions, GridItemSize, GridPosition, GridRect, GridWidgetPlacement } from './types';
import { rectsOverlap } from './utils';

export type WidgetMove = {
  instanceId: string;
  position: GridPosition;
};

/**
 * 三阶段 2D 网格碰撞挤让算法（源自 Anori 设计）：
 * 1. Block Trade（整块互换）：重叠组作为刚体反向平移至原空位；
 * 2. Corridor Rotation（走廊轮转）：单轴拖动时，沿路径顺移一格实现列表重排观感；
 * 3. Push Sweep（级联推挤）：按阅读序沿推挤方向逐个推开，保持相对顺序。
 */
export function computeDisplacedMoves<T extends GridWidgetPlacement>(
  gridDimensions: GridDimensions,
  layout: readonly T[],
  item: T,
  position: GridPosition,
  pushDirection: 'down' | 'right' = 'down',
): WidgetMove[] | null {
  if (position.x < 0 || position.y < 0) return null;

  const rects = new Map<string, GridRect>();
  for (const w of layout) {
    rects.set(w.instanceId, { x: w.x, y: w.y, width: w.width, height: w.height });
  }
  rects.set(item.instanceId, { x: position.x, y: position.y, width: item.width, height: item.height });

  const delta = { x: position.x - item.x, y: position.y - item.y };

  // 阶段 1：Block Trade（整块互换）
  if (delta.x !== 0 || delta.y !== 0) {
    const target: GridRect = { x: position.x, y: position.y, width: item.width, height: item.height };
    const group = layout.filter((w) => w.instanceId !== item.instanceId && rectsOverlap(w, target));
    if (group.length > 0) {
      const groupIds = new Set(group.map((w) => w.instanceId));
      const shiftValid = group.every((w) => {
        const nx = w.x - delta.x;
        const ny = w.y - delta.y;
        if (nx < 0 || ny < 0) return false;
        if (nx + w.width > gridDimensions.columns || ny + w.height > gridDimensions.rows) return false;
        const finalRect: GridRect = { x: nx, y: ny, width: w.width, height: w.height };
        if (rectsOverlap(finalRect, target)) return false;
        const sweep: GridRect = {
          x: Math.min(w.x, nx),
          y: Math.min(w.y, ny),
          width: w.width + Math.abs(delta.x),
          height: w.height + Math.abs(delta.y),
        };
        for (const other of layout) {
          if (other.instanceId === item.instanceId || groupIds.has(other.instanceId)) continue;
          if (rectsOverlap(finalRect, other) || rectsOverlap(sweep, other)) return false;
        }
        return true;
      });
      if (shiftValid) {
        return group.map((w) => ({
          instanceId: w.instanceId,
          position: { x: w.x - delta.x, y: w.y - delta.y },
        }));
      }
    }
  }

  // 阶段 2：Corridor Rotation（单轴走廊轮转）
  if ((delta.x === 0) !== (delta.y === 0)) {
    const shift =
      delta.x === 0
        ? { x: 0, y: -Math.sign(delta.y) * item.height }
        : { x: -Math.sign(delta.x) * item.width, y: 0 };
    const corridor: GridRect = {
      x: Math.min(item.x, position.x),
      y: Math.min(item.y, position.y),
      width: item.width + Math.abs(delta.x),
      height: item.height + Math.abs(delta.y),
    };
    const target: GridRect = { x: position.x, y: position.y, width: item.width, height: item.height };
    const members = layout.filter((w) => w.instanceId !== item.instanceId && rectsOverlap(w, corridor));
    if (members.length > 0) {
      const memberIds = new Set(members.map((w) => w.instanceId));
      const rotationValid = members.every((w) => {
        const nx = w.x + shift.x;
        const ny = w.y + shift.y;
        if (nx < 0 || ny < 0) return false;
        if (nx + w.width > gridDimensions.columns || ny + w.height > gridDimensions.rows) return false;
        const finalRect: GridRect = { x: nx, y: ny, width: w.width, height: w.height };
        if (rectsOverlap(finalRect, target)) return false;
        const sweep: GridRect = {
          x: Math.min(w.x, nx),
          y: Math.min(w.y, ny),
          width: w.width + Math.abs(shift.x),
          height: w.height + Math.abs(shift.y),
        };
        for (const other of layout) {
          if (other.instanceId === item.instanceId || memberIds.has(other.instanceId)) continue;
          if (rectsOverlap(finalRect, other) || rectsOverlap(sweep, other)) return false;
        }
        return true;
      });
      if (rotationValid) {
        return members.map((w) => ({
          instanceId: w.instanceId,
          position: { x: w.x + shift.x, y: w.y + shift.y },
        }));
      }
    }
  }

  // 阶段 3：Push Sweep（级联推挤）
  const targetRect: GridRect = { x: position.x, y: position.y, width: item.width, height: item.height };
  const placed: GridRect[] = [targetRect];
  const sorted = layout
    .filter((w) => w.instanceId !== item.instanceId)
    .sort((a, b) => (pushDirection === 'right' ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x));

  for (const w of sorted) {
    const rect = rects.get(w.instanceId);
    if (!rect) continue;
    let guard = 0;
    let overlapping = true;
    while (overlapping) {
      if (++guard > 200) return null;
      overlapping = false;
      for (const p of placed) {
        if (rectsOverlap(rect, p)) {
          if (pushDirection === 'right') rect.x = p.x + p.width;
          else rect.y = p.y + p.height;
          overlapping = true;
        }
      }
    }
    placed.push(rect);
  }

  const moves: WidgetMove[] = [];
  for (const w of layout) {
    if (w.instanceId === item.instanceId) continue;
    const rect = rects.get(w.instanceId);
    if (rect && (rect.x !== w.x || rect.y !== w.y)) {
      moves.push({ instanceId: w.instanceId, position: { x: rect.x, y: rect.y } });
    }
  }
  return moves;
}

export function resizePushDirection(oldSize: GridItemSize, newSize: GridItemSize): 'down' | 'right' {
  return newSize.width > oldSize.width && newSize.height <= oldSize.height ? 'right' : 'down';
}
