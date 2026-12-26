export type GridPosition = {
  x: number;
  y: number;
};

export type GridItemSize = {
  width: number;
  height: number;
};

export type GridRect = GridPosition & GridItemSize;

export type GridDimensions = {
  boxSize: number;
  columns: number;
  rows: number;
  minColumns: number;
  minRows: number;
};

export type MobileWidgetLayout = {
  order: number;
  colSpan?: 1 | 2;
  hiddenOnMobile?: boolean;
};

export type GridWidgetPlacement = GridRect & {
  instanceId: string;
  mobile?: MobileWidgetLayout;
};
