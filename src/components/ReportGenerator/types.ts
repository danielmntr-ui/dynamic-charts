export interface ReportSection {
  id: string;
  type: 'title' | 'subtitle' | 'body' | 'grid' | 'chart';
  content: any;
}

export interface ChartConfig {
  type: string;
  title: string;
  xAxis?: string;
  yAxis?: string;
  series?: any[];
  options?: any;
} 