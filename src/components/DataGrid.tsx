import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridOptions, GridReadyEvent, RowSelectedEvent } from 'ag-grid-community';
import { Box, Paper, Typography, Menu, MenuItem, ListItemIcon, ListItemText, Button, IconButton } from '@mui/material';
import {
  BarChart as BarChartIcon,
  ShowChart as LineChartIcon,
  PieChart as PieChartIcon,
  ScatterPlot as ScatterPlotIcon,
  TrendingUp as CandlestickIcon,
  BubbleChart as BubbleChartIcon,
  DonutLarge as DonutIcon,
  Timeline as TimelineIcon,
  Map as MapIcon,
  Radar as RadarIcon,
  StackedBarChart as StackedBarChartIcon,
  MoreHoriz as MoreIcon,
  FilterListOff as FilterListOffIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import '../styles/grid-theme-override.css';
import { ChartType } from '../types';

interface DataGridProps {
  data: any[];
  isLoading?: boolean;
  onChartTypeSelect: (chartType: ChartType, useSelectedOnly: boolean) => void;
  activeFilters?: { field: string; value: any }[];
  onClearFilters?: () => void;
  onSelectedRowsChange?: (rows: any[]) => void;
}

const chartOptions: { type: ChartType; label: string; icon: React.ReactNode }[] = [
  { type: 'bar', label: 'Bar Chart', icon: <BarChartIcon /> },
  { type: 'line', label: 'Line Chart', icon: <LineChartIcon /> },
  { type: 'pie', label: 'Pie Chart', icon: <PieChartIcon /> },
  { type: 'scatter', label: 'Scatter Plot', icon: <ScatterPlotIcon /> },
  { type: 'candlestick', label: 'Candlestick', icon: <CandlestickIcon /> },
  { type: 'radar', label: 'Radar Chart', icon: <RadarIcon /> },
  { type: 'heatmap', label: 'Heatmap', icon: <MapIcon /> },
  { type: 'treemap', label: 'Treemap', icon: <StackedBarChartIcon /> },
  { type: 'sunburst', label: 'Sunburst', icon: <DonutIcon /> },
  { type: 'boxplot', label: 'Boxplot', icon: <BubbleChartIcon /> },
  { type: 'sankey', label: 'Sankey Diagram', icon: <TimelineIcon /> }
];

const DataGrid: React.FC<DataGridProps> = ({ 
  data, 
  isLoading = false,
  onChartTypeSelect, 
  activeFilters = [],
  onClearFilters,
  onSelectedRowsChange
}) => {
  const gridRef = useRef<AgGridReact>(null);
  const [contextMenu, setContextMenu] = useState<{ mouseX: number; mouseY: number } | null>(null);
  const [selectedRowCount, setSelectedRowCount] = useState<number>(0);
  const [filteredData, setFilteredData] = useState<any[]>(data);

  // Effect to apply filters when data or activeFilters change
  useEffect(() => {
    if (activeFilters.length === 0) {
      setFilteredData(data);
      console.log('No active filters - showing all data rows:', data.length);
      return;
    }

    console.log('Applying filters to data:', activeFilters);
    console.log('Total data rows before filtering:', data.length);
    console.log('Sample data row:', data.length > 0 ? data[0] : 'No data');

    // Apply all filters to the data
    const filtered = data.filter(item => {
      // Item passes if it satisfies ALL filter criteria
      return activeFilters.every(filter => {
        if (!filter.field) {
          console.warn('Filter missing field:', filter);
          return true; // Skip invalid filter
        }

        // Get the field value from the data item, supporting case insensitive access
        let fieldValue: any = null;
        
        // First try direct access
        if (item[filter.field] !== undefined) {
          fieldValue = item[filter.field];
        } else {
          // Try case-insensitive field matching for string keys
          const matchingKey = Object.keys(item).find(
            key => key.toLowerCase() === filter.field.toLowerCase()
          );
          
          if (matchingKey) {
            fieldValue = item[matchingKey];
            console.log('Found field using case-insensitive match:', { 
              originalField: filter.field, 
              matchedField: matchingKey 
            });
          }
        }
        
        const filterValue = filter.value;
        
        // Debug individual comparison
        console.log('Comparing:', { 
          field: filter.field, 
          fieldValue, 
          filterValue,
          fieldValueType: typeof fieldValue,
          filterValueType: typeof filterValue
        });
        
        // If fieldValue is undefined or null, it doesn't match
        if (fieldValue === undefined || fieldValue === null) {
          console.log('Field value is undefined or null - no match');
          return false;
        }
        
        // Handle different types of values
        if (typeof filterValue === 'number' && typeof fieldValue === 'number') {
          // For numeric values, use approximate equality with small tolerance
          const match = Math.abs(fieldValue - filterValue) < 0.001;
          console.log(`Numeric comparison ${fieldValue} vs ${filterValue}: ${match ? 'MATCH' : 'NO MATCH'}`);
          return match;
        } else if (typeof filterValue === 'string' || typeof fieldValue === 'string') {
          // Always convert both to lowercase strings for comparison when at least one is a string
          const stringFieldValue = String(fieldValue).toLowerCase().trim();
          const stringFilterValue = String(filterValue).toLowerCase().trim();
          
          // Handle names that might have underscores vs spaces
          const normalizedFieldValue = stringFieldValue.replace(/_/g, ' ');
          const normalizedFilterValue = stringFilterValue.replace(/_/g, ' ');
          
          // Check for exact match first
          let match = normalizedFieldValue === normalizedFilterValue;
          
          // If no exact match, check if field value contains filter value
          if (!match) {
            match = normalizedFieldValue.includes(normalizedFilterValue) || 
                   normalizedFilterValue.includes(normalizedFieldValue);
          }
          
          console.log(`String comparison: "${stringFieldValue}" vs "${stringFilterValue}" (normalized: "${normalizedFieldValue}" vs "${normalizedFilterValue}"): ${match ? 'MATCH' : 'NO MATCH'}`);
          return match;
        } else {
          // Convert both to strings for comparison if types don't match
          const stringFieldValue = String(fieldValue).toLowerCase();
          const stringFilterValue = String(filterValue).toLowerCase();
          const match = stringFieldValue === stringFilterValue;
          console.log(`Mixed type comparison ${stringFieldValue} vs ${stringFilterValue}: ${match ? 'MATCH' : 'NO MATCH'}`);
          return match;
        }
      });
    });

    console.log(`Filtered from ${data.length} to ${filtered.length} rows`);
    setFilteredData(filtered);
  }, [data, activeFilters]);

  // Auto-generate column definitions based on first data item
  const columnDefs = useMemo<ColDef[]>(() => {
    if (!data || data.length === 0) return [];
    
    const firstItem = data[0];
    return Object.keys(firstItem).map(key => {
      // Skip the id field from display
      if (key === 'id') {
        return {
          field: key,
          hide: true
        };
      }
      
      const value = firstItem[key];
      let colDef: ColDef = { field: key };
      
      // Configure column based on data type
      if (typeof value === 'number') {
        colDef.filter = 'agNumberColumnFilter';
        colDef.sortable = true;
        
        // For percentage fields
        if (key.toLowerCase().includes('percent')) {
          colDef.valueFormatter = (params) => {
            return params.value !== undefined ? `${params.value.toFixed(2)}%` : '';
          };
        }
        
        // For currency fields
        else if (['price', 'open', 'high', 'low', 'close', 'targetPrice'].includes(key)) {
          colDef.valueFormatter = (params) => {
            return params.value !== undefined ? `$${params.value.toFixed(2)}` : '';
          };
        }
        
        // For large number fields
        else if (['volume', 'marketCap'].includes(key)) {
          colDef.valueFormatter = (params) => {
            if (params.value === undefined) return '';
            
            // Format with K, M, B suffixes
            const num = params.value;
            if (num >= 1000000000) {
              return `${(num / 1000000000).toFixed(2)}B`;
            } else if (num >= 1000000) {
              return `${(num / 1000000).toFixed(2)}M`;
            } else if (num >= 1000) {
              return `${(num / 1000).toFixed(2)}K`;
            }
            return num.toString();
          };
        }
      } 
      // For date columns
      else if (key === 'date' || key.toLowerCase().includes('date')) {
        colDef.filter = 'agDateColumnFilter';
        colDef.sortable = true;
      }
      // For text columns
      else {
        colDef.filter = 'agTextColumnFilter';
        colDef.sortable = true;
      }
      
      return colDef;
    });
  }, [data]);

  // Configure grid options
  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: 1,
      minWidth: 100,
      resizable: true,
      filter: true,
    };
  }, []);

  const gridOptions = useMemo<GridOptions>(() => {
    return {
      rowSelection: 'multiple',
      rowMultiSelectWithClick: true,
      enableCellTextSelection: true,
      ensureDomOrder: true,
      pagination: true,
      paginationPageSize: 100,
      suppressRowClickSelection: false,
    };
  }, []);

  // Handle context menu
  const handleContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    setContextMenu(
      contextMenu === null
        ? { mouseX: event.clientX, mouseY: event.clientY }
        : null,
    );
  }, [contextMenu]);

  const handleContextMenuClose = () => {
    setContextMenu(null);
  };

  const handleChartSelect = (chartType: ChartType, useSelectedOnly: boolean) => {
    handleContextMenuClose();
    onChartTypeSelect(chartType, useSelectedOnly);
  };

  // Track selected rows
  const onSelectionChanged = useCallback(() => {
    const selectedRows = gridRef.current?.api.getSelectedRows() || [];
    setSelectedRowCount(selectedRows.length);
    onSelectedRowsChange?.(selectedRows);
  }, [onSelectedRowsChange]);

  const onGridReady = useCallback((params: GridReadyEvent) => {
    // Set a reasonable page size for large data
    params.api.paginationSetPageSize(100);
  }, []);

  const handleGenerateReport = () => {
    // Close the context menu
    handleContextMenuClose();

    // Trigger the report generator via the chart type selection mechanism
    // This will navigate to the /report route in the App component
    onChartTypeSelect('report', selectedRowCount > 0);
  };

  return (
    <Box 
      sx={{ 
        height: '100%', 
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default'
      }}
      role="region" 
      aria-label="Data Grid"
    >
      <Paper 
        elevation={3} 
        sx={{ 
          p: 1, 
          mb: 1, 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: 'background.paper'
        }}
      >
        <Typography variant="h6" color="text.primary">
          Financial Data Analytics
          {activeFilters.length > 0 && (
            <Typography component="span" color="primary.main" sx={{ ml: 1, fontWeight: 'normal' }}>
              (Filtered: {filteredData.length} of {data.length} rows)
            </Typography>
          )}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {activeFilters.length > 0 && (
            <Button 
              size="small" 
              variant="outlined" 
              onClick={onClearFilters}
              startIcon={<FilterListOffIcon />}
              aria-label="Clear all filters"
            >
              Clear Filters
            </Button>
          )}
          
          <IconButton 
            onClick={handleContextMenu}
            aria-label="Create chart from data"
            aria-haspopup="true"
            aria-controls={contextMenu ? 'chart-options-menu' : undefined}
            aria-expanded={Boolean(contextMenu)}
          >
            <MoreIcon />
          </IconButton>
        </Box>
      </Paper>
      
      <Box 
        sx={{ 
          flexGrow: 1, 
          height: 'calc(100% - 60px)',
          '& .ag-theme-alpine-dark .ag-cell-focus': {
            outline: 'none !important',
            border: '1px solid #1976d2 !important'
          }
        }}
        className="ag-theme-alpine-dark"
        role="grid"
        aria-label="Financial Data Table"
      >
        <AgGridReact
          ref={gridRef}
          rowData={filteredData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          pagination={true}
          paginationPageSize={100}
          rowSelection="multiple"
          onSelectionChanged={onSelectionChanged}
          onGridReady={onGridReady}
          suppressRowClickSelection={true}
          rowMultiSelectWithClick={true}
        />
      </Box>
      
      {/* Chart options menu */}
      <Menu
        id="chart-options-menu"
        anchorReference="anchorPosition"
        anchorPosition={contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined}
        open={Boolean(contextMenu)}
        onClose={handleContextMenuClose}
        MenuListProps={{ 'aria-labelledby': 'chart-creation-button' }}
      >
        <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 'bold' }}>
          Create Chart
        </Typography>
        
        {chartOptions.map((option) => (
          <MenuItem 
            key={option.type}
            onClick={() => handleChartSelect(option.type, selectedRowCount > 0)}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText>{option.label}</ListItemText>
          </MenuItem>
        ))}
        
        <MenuItem onClick={() => handleChartSelect('custom', selectedRowCount > 0)}>
          <ListItemIcon><MoreIcon /></ListItemIcon>
          <ListItemText>Custom Chart</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleGenerateReport}>
          <ListItemIcon>
            <DescriptionIcon />
          </ListItemIcon>
          <ListItemText primary="Generate Report" />
        </MenuItem>
        
        {selectedRowCount > 0 && (
          <Typography variant="caption" sx={{ display: 'block', px: 2, py: 1, color: 'text.secondary' }}>
            Chart will use {selectedRowCount} selected rows
          </Typography>
        )}
      </Menu>
    </Box>
  );
};

export default DataGrid; 