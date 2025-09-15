import React, { useMemo, useState } from 'react';
import { Box, Button, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent, Typography } from '@mui/material';
import Chart from './Chart';
import ChartSettingsModal from './ChartSettingsModal';
import { ChartConfig, ChartType } from '../types';

interface DynamicChartsProps {
  data: any[];
  columns?: string[];
  onChartCreate?: (config: ChartConfig) => void;
}

const availableChartTypes: ChartType[] = [
  'bar',
  'line',
  'pie',
  'scatter',
  'candlestick',
  'radar',
  'heatmap',
  'treemap'
];

const DynamicCharts: React.FC<DynamicChartsProps> = ({ data, columns, onChartCreate }) => {
  const [chartModalOpen, setChartModalOpen] = useState(false);
  const [selectedChartType, setSelectedChartType] = useState<ChartType>('bar');
  const [activeCharts, setActiveCharts] = useState<ChartConfig[]>([]);

  // Derive data fields from props or first row
  const dataFields = useMemo<string[]>(() => {
    if (columns && columns.length > 0) return columns;
    if (Array.isArray(data) && data.length > 0) return Object.keys(data[0]);
    return [];
  }, [columns, data]);

  const openChartModal = () => {
    setChartModalOpen(true);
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

  const handleTypeChange = (e: SelectChangeEvent<string>) => {
    setSelectedChartType(e.target.value as ChartType);
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header actions */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1 }}>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Chart Type</InputLabel>
          <Select label="Chart Type" value={selectedChartType} onChange={handleTypeChange}>
            {availableChartTypes.map(t => (
              <MenuItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="contained" onClick={openChartModal}>Create Chart</Button>
      </Box>

      {/* Chart Settings Modal */}
      <ChartSettingsModal
        open={chartModalOpen}
        chartType={selectedChartType}
        useSelectedRowsOnly={false}
        dataFields={dataFields}
        data={data}
        onClose={() => setChartModalOpen(false)}
        onApply={handleApplyChartConfig}
      />

      {/* Render Charts */}
      {activeCharts.length > 0 ? (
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
                  data={data}
                  onClose={() => handleCloseChart(cfg.id)}
                />
              </Box>
            ))}
          </Box>
        </Box>
      ) : (
        <Box sx={{ p: 3 }}>
          <Typography variant="body2" color="text.secondary">
            No charts yet. Click "Create Chart" to get started.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default DynamicCharts;
