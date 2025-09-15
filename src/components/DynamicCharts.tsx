import React, { useState, useRef, ReactElement, cloneElement } from 'react';
import Chart from './Chart';
import ChartSettingsModal from './ChartSettingsModal';
import { Box, IconButton, Menu, MenuItem, Typography, Tooltip } from '@mui/material';
import { ChartConfig, ChartType } from '../types';
import MoreIcon from '@mui/icons-material/MoreHoriz';

interface DynamicChartsProps {
  children: ReactElement;
  chartTypes?: ChartType[];
  onChartCreate?: (config: ChartConfig) => void;
}

const chartOptions: { type: ChartType; label: string }[] = [
  { type: 'bar', label: 'Bar Chart' },
  { type: 'line', label: 'Line Chart' },
  { type: 'pie', label: 'Pie Chart' },
  { type: 'scatter', label: 'Scatter Plot' },
  { type: 'candlestick', label: 'Candlestick' },
  { type: 'radar', label: 'Radar Chart' },
  { type: 'heatmap', label: 'Heatmap' },
  { type: 'treemap', label: 'Treemap' },
];

const DynamicCharts: React.FC<DynamicChartsProps> = ({
  children,
  chartTypes = chartOptions.map(opt => opt.type),
  onChartCreate,
}) => {
  const [chartModalOpen, setChartModalOpen] = useState(false);
  const [selectedChartType, setSelectedChartType] = useState<ChartType | null>(null);
  const [useSelectedRowsOnly, setUseSelectedRowsOnly] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ mouseX: number; mouseY: number } | null>(null);
  const [activeCharts, setActiveCharts] = useState<ChartConfig[]>([]);

  const gridApiRef = useRef<any>(null);
  const columnApiRef = useRef<any>(null); // kept for backward compatibility

  const handleChartTypeSelect = (chartType: ChartType, useSelectedOnly: boolean) => {
    setSelectedChartType(chartType);
    setUseSelectedRowsOnly(useSelectedOnly);
    setChartModalOpen(true);
    setContextMenu(null);
  };

  const handleApplyChartConfig = (config: ChartConfig) => {
    const id = config.id || `chart-${Date.now()}`;
    const titleBase = config.title || `${config.type.charAt(0).toUpperCase() + config.type.slice(1)} Chart`;
    const duplicates = activeCharts.filter(c => c.title?.startsWith(titleBase)).length;
    const finalTitle = duplicates > 0 ? `${titleBase} (${duplicates + 1})` : titleBase;

    const enhanced: ChartConfig = { ...config, id, title: finalTitle } as ChartConfig;
    setActiveCharts(prev => [...prev, enhanced]);
    setChartModalOpen(false);
    onChartCreate?.(enhanced);
  };

  const handleCloseChart = (id: string) => {
    setActiveCharts(prev => prev.filter(c => c.id !== id));
  };

  const handleToolbarMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    setContextMenu(
      contextMenu === null
        ? { mouseX: event.clientX, mouseY: event.clientY }
        : null,
    );
  };
  const handleToolbarMenuClose = () => setContextMenu(null);

  const handleGridReady = (params: any) => {
    gridApiRef.current = params.api;
    columnApiRef.current = params.columnApi; // may be undefined in newer AG Grid versions
    if (children.props.onGridReady) {
      children.props.onGridReady(params);
    }
  };

  const getAllData = () => {
    const api = gridApiRef.current;
    if (!api) return [];

    const rows: any[] = [];
    if (typeof api.forEachNodeAfterFilterAndSort === 'function') {
      api.forEachNodeAfterFilterAndSort((node: any) => {
        if (node && node.data) rows.push(node.data);
      });
      return rows;
    }
    if (typeof api.forEachNode === 'function') {
      api.forEachNode((node: any) => {
        if (node && node.data) rows.push(node.data);
      });
      return rows;
    }
    if (typeof api.getModel === 'function') {
      const model = api.getModel();
      if (model && model.rowsToDisplay) {
        return model.rowsToDisplay.map((row: any) => row.data).filter(Boolean);
      }
    }
    return [];
  };

  const getSelectedRows = () => {
    const api = gridApiRef.current;
    if (!api || typeof api.getSelectedRows !== 'function') return [];
    return api.getSelectedRows();
  };

  const getDataFields = () => {
    const api = gridApiRef.current;
    const colApi = columnApiRef.current;

    if (api && typeof api.getColumnDefs === 'function') {
      const defs = api.getColumnDefs() || [];
      const fields = (defs as any[])
        .map(def => (def && (def.field || def.colId)))
        .filter(Boolean);
      if (fields.length > 0) return fields as string[];
    }

    if (api && typeof api.getColumns === 'function') {
      const cols = api.getColumns() || [];
      const fields = cols
        .map((c: any) => (typeof c.getColDef === 'function' ? (c.getColDef().field || (c.getColId && c.getColId())) : undefined))
        .filter(Boolean);
      if (fields.length > 0) return fields as string[];
    }

    if (colApi && typeof colApi.getAllColumns === 'function') {
      const cols = colApi.getAllColumns() || [];
      const fields = cols
        .map((c: any) => (typeof c.getColDef === 'function' ? (c.getColDef().field || (c.getColId && c.getColId())) : undefined))
        .filter(Boolean);
      if (fields.length > 0) return fields as string[];
    }

    const data = getAllData();
    if (data && data.length > 0) return Object.keys(data[0]);

    return [];
  };

  const chartData = useSelectedRowsOnly && getSelectedRows().length > 0 ? getSelectedRows() : getAllData();
  const dataFields = getDataFields();

  const gridWithInjectedProps = cloneElement(children, {
    onGridReady: handleGridReady,
  });

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', p: 1 }}>
        <Tooltip title="Create chart from data">
          <IconButton onClick={handleToolbarMenu} aria-label="Create chart from data">
            <MoreIcon />
          </IconButton>
        </Tooltip>
        <Menu
          id="chart-options-menu"
          anchorReference="anchorPosition"
          anchorPosition={contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
          open={Boolean(contextMenu)}
          onClose={handleToolbarMenuClose}
        >
          <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 'bold' }}>
            Create Chart
          </Typography>
          {chartTypes.map((type) => (
            <MenuItem key={type} onClick={() => handleChartTypeSelect(type, getSelectedRows().length > 0)}>
              {chartOptions.find(opt => opt.type === type)?.label || type}
            </MenuItem>
          ))}
          {getSelectedRows().length > 0 && (
            <Typography variant="caption" sx={{ display: 'block', px: 2, py: 1, color: 'text.secondary' }}>
              Chart will use {getSelectedRows().length} selected rows
            </Typography>
          )}
        </Menu>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        {gridWithInjectedProps}
      </Box>

      <ChartSettingsModal
        open={chartModalOpen}
        chartType={selectedChartType}
        useSelectedRowsOnly={useSelectedRowsOnly}
        dataFields={dataFields}
        data={chartData}
        onClose={() => setChartModalOpen(false)}
        onApply={handleApplyChartConfig}
      />

      {activeCharts.length > 0 && (
        <Box sx={{ mt: 2, p: 1 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: 2,
            }}
          >
            {activeCharts.map(cfg => (
              <Box key={cfg.id} sx={{ height: 400 }}>
                <Chart
                  config={cfg}
                  data={chartData}
                  onClose={() => handleCloseChart(cfg.id)}
                />
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default DynamicCharts;
