import { describe, expect, it } from 'vitest';
import { computeDisplacedMoves } from '../grid/displacement';
import type { GridDimensions, GridWidgetPlacement } from '../grid/types';
import { resolveMobileColSpan, sortWidgetsForMobile } from '../grid/utils';

const grid: GridDimensions = {
  boxSize: 180,
  columns: 6,
  rows: 4,
  minColumns: 6,
  minRows: 4,
};

describe('2D Grid Displacement & Mobile Flow', () => {
  it('performs block trade when dragging onto another equal widget', () => {
    const a: GridWidgetPlacement = { instanceId: 'a', x: 0, y: 0, width: 1, height: 1 };
    const b: GridWidgetPlacement = { instanceId: 'b', x: 1, y: 0, width: 1, height: 1 };
    const moves = computeDisplacedMoves(grid, [a, b], a, { x: 1, y: 0 });
    expect(moves).toEqual([{ instanceId: 'b', position: { x: 0, y: 0 } }]);
  });

  it('rotates corridor on single-axis multi-item drag', () => {
    const a: GridWidgetPlacement = { instanceId: 'a', x: 0, y: 0, width: 1, height: 1 };
    const b: GridWidgetPlacement = { instanceId: 'b', x: 1, y: 0, width: 1, height: 1 };
    const c: GridWidgetPlacement = { instanceId: 'c', x: 2, y: 0, width: 1, height: 1 };
    const moves = computeDisplacedMoves(grid, [a, b, c], a, { x: 2, y: 0 });
    expect(moves).toEqual([
      { instanceId: 'b', position: { x: 0, y: 0 } },
      { instanceId: 'c', position: { x: 1, y: 0 } },
    ]);
  });

  it('sorts widgets by mobile.order first, then reading order', () => {
    const items: GridWidgetPlacement[] = [
      { instanceId: 'w1', x: 2, y: 0, width: 2, height: 1 },
      { instanceId: 'w2', x: 0, y: 1, width: 1, height: 1, mobile: { order: 0 } },
      { instanceId: 'w3', x: 0, y: 0, width: 1, height: 1 },
    ];
    const sorted = sortWidgetsForMobile(items);
    expect(sorted.map((i) => i.instanceId)).toEqual(['w2', 'w3', 'w1']);
    expect(resolveMobileColSpan(items[0])).toBe(2);
    expect(resolveMobileColSpan(items[1])).toBe(1);
  });
});
