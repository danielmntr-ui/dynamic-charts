// Grid related types
export interface GridOptions {
  enableMultiRowSelection: boolean;
  suppressRowClickSelection?: boolean;
  rowSelection: 'single' | 'multiple';
  rowMultiSelectWithClick?: boolean;
  pagination?: boolean;
  paginationPageSize?: number;
}

// Chart related types
export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  xAxis: {
    type: 'category' | 'value' | 'time' | 'log';
    name: string;
    field: string;
  };
  yAxis: {
    type: 'value' | 'category' | 'time' | 'log';
    name: string;
    field: string;
  };
  series: {
    name: string;
    field: string;
    type: ChartSeriesType;
    color?: string;
    stack?: string;
  }[];
  legend?: {
    show: boolean;
    position: 'top' | 'bottom' | 'left' | 'right';
  };
  dataZoom?: boolean;
  tooltip?: {
    show: boolean;
    trigger: 'axis' | 'item' | 'none';
  };
  grid?: {
    top?: string | number;
    right?: string | number;
    bottom?: string | number;
    left?: string | number;
  };
}

export type ChartType = 
  | 'bar' 
  | 'line' 
  | 'pie' 
  | 'scatter' 
  | 'candlestick'
  | 'heatmap'
  | 'tree'
  | 'treemap'
  | 'sunburst'
  | 'boxplot'
  | 'radar'
  | 'gauge'
  | 'funnel'
  | 'sankey'
  | 'graph'
  | 'parallel'
  | 'custom'
  | 'report';

export type ChartSeriesType = 
  | 'line'
  | 'bar'
  | 'scatter'
  | 'pie'
  | 'radar'
  | 'gauge'
  | 'candlestick'
  | 'boxplot'
  | 'heatmap'
  | 'graph'
  | 'tree'
  | 'treemap'
  | 'sunburst'
  | 'parallel'
  | 'sankey'
  | 'funnel';

// Layout related types
export interface LayoutState {
  showGrid: boolean;
  showChart: boolean;
  activeCharts: ChartConfig[];
  gridHeight: string;
  selectedRowIds: string[];
}

// ContextMenu related types
export interface ContextMenuState {
  mouseX: number;
  mouseY: number;
  isOpen: boolean;
}

// Chart Settings Modal types
export interface ChartSettingsModalState {
  isOpen: boolean;
  chartType: ChartType | null;
  useSelectedRowsOnly: boolean;
} 