import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import DataGrid from './components/DataGrid';
import ChartSettingsModal from './components/ChartSettingsModal';
import Chart from './components/Chart';
import generateSampleData from './data/sampleData';
import theme from './styles/theme';
import './styles/grid-theme-override.css';
import './styles/lumino.css';
import { ChartConfig, ChartType } from './types';
import ReportGenerator from './components/ReportGenerator/ReportGenerator';
import { WidgetContainer, Widget } from './components/DraggableWidget/WidgetContainer';
import { PDFExporter } from './components/PDFExporter/PDFExporter';
import DynamicCharts from './components/DynamicCharts';
import { AgGridReact } from 'ag-grid-react';

// Main application - will contain both the app and report pages
const App: React.FC = () => {
  // State for storing data between routes
  const [data, setData] = useState<any[]>([]);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [useSelectedRowsOnly, setUseSelectedRowsOnly] = useState<boolean>(false);
  
  // Load sample data when the component mounts
  useEffect(() => {
    const loadData = async () => {
      try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        const sampleData = generateSampleData(20000); // Generate 20k records
        setData(sampleData);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    
    loadData();
  }, []);
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={
            <MainApp 
              data={data}
              onSelectedRowsChange={setSelectedRows}
              onUseSelectedRowsOnlyChange={setUseSelectedRowsOnly}
            />
          } />
          <Route path="/report" element={
            <ReportGenerator
              data={useSelectedRowsOnly ? selectedRows : data}
              onClose={() => window.location.href = '/'}
              onChartCreate={(config) => console.log('Chart created in report:', config)}
            />
          } />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

// Main application component (original App functionality)
const MainApp: React.FC<{
  data: any[],
  onSelectedRowsChange: (rows: any[]) => void,
  onUseSelectedRowsOnlyChange: (useSelected: boolean) => void
}> = ({ data, onSelectedRowsChange, onUseSelectedRowsOnlyChange }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  
  // Chart creation related state
  const [chartSettingsModalOpen, setChartSettingsModalOpen] = useState<boolean>(false);
  const [selectedChartType, setSelectedChartType] = useState<ChartType | null>(null);
  const [useSelectedRowsOnly, setUseSelectedRowsOnly] = useState<boolean>(false);
  const [activeCharts, setActiveCharts] = useState<ChartConfig[]>([]);
  const [activeFilters, setActiveFilters] = useState<{ field: string; value: any }[]>([]);
  
  useEffect(() => {
    if (data.length > 0) {
      setIsLoading(false);
    }
  }, [data]);
  
  // Get data fields for chart configuration
  const dataFields = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data]);

  const columnDefs = React.useMemo(() => {
    if (!data || data.length === 0) return [];
    const firstItem = data[0];
    return Object.keys(firstItem).map(key => ({ field: key }));
  }, [data]);
  
  // Handle chart type selection from the DataGrid context menu
  const handleChartTypeSelect = (chartType: ChartType, useSelectedOnly: boolean) => {
    if (chartType === 'report') {
      onUseSelectedRowsOnlyChange(useSelectedOnly);
      navigate('/report');
      return;
    }

    setSelectedChartType(chartType);
    setUseSelectedRowsOnly(useSelectedOnly);
    setChartSettingsModalOpen(true);
  };
  
  // Handle chart configuration from the modal
  const handleChartConfigApply = (config: ChartConfig) => {
    const enhancedConfig = {
      ...config,
      id: config.id || `chart-${Date.now()}`,
      title: config.title || `${config.type.charAt(0).toUpperCase() + config.type.slice(1)} Chart`
    };
    
    const chartsOfSameType = activeCharts.filter(c => 
      c.type === enhancedConfig.type && c.title.startsWith(enhancedConfig.title)
    ).length;
    
    if (chartsOfSameType > 0) {
      enhancedConfig.title = `${enhancedConfig.title} (${chartsOfSameType + 1})`;
    }
    
    setActiveCharts(prevCharts => [...prevCharts, enhancedConfig]);
    setChartSettingsModalOpen(false);
  };
  
  // Handle selected rows update
  const handleSelectedRowsChange = (rows: any[]) => {
    setSelectedRows(rows);
    onSelectedRowsChange(rows);
  };

  // Create widgets array with grid and charts
  const widgets: Widget[] = [
    {
      id: 'grid',
      type: 'grid' as const,
      title: 'Financial Data Analytics',
      component: (
        <AgGridReact
          rowData={data}
          columnDefs={columnDefs}
          rowSelection="multiple"
          pagination={true}
          paginationPageSize={100}
          domLayout="autoHeight"
          suppressRowClickSelection={false}
          rowMultiSelectWithClick={true}
          // Add any other ag-Grid props you want here
        />
      )
    } as const,
    ...activeCharts.map(chartConfig => ({
      id: chartConfig.id,
      type: 'chart' as const,
      title: chartConfig.title,
      component: (
        <Chart 
          key={chartConfig.id}
          config={chartConfig} 
          data={data} 
          isLoading={isLoading}
          onFilterRequest={criteria => setActiveFilters(criteria)}
          onClose={() => handleRemoveWidget(chartConfig.id)}
        />
      )
    } as const))
  ];

  const handleRemoveWidget = (id: string) => {
    if (id === 'grid') return; // Prevent removing the grid
    setActiveCharts(prevCharts => prevCharts.filter(chart => chart.id !== id));
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {/* Use DynamicCharts as a wrapper around AgGridReact */}
        <DynamicCharts>
          <AgGridReact
            rowData={data}
            columnDefs={columnDefs}
            rowSelection="multiple"
            pagination={true}
            paginationPageSize={100}
            domLayout="autoHeight"
            suppressRowClickSelection={false}
            rowMultiSelectWithClick={true}
            // Add any other ag-Grid props you want here
          />
        </DynamicCharts>
      </Box>
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'flex-end' }}>
        <PDFExporter widgets={[]} />
      </Box>
    </Box>
  );
};

export default App;
