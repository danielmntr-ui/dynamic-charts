import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Divider,
  FormControlLabel,
  Switch,
  Grid,
  IconButton,
  SelectChangeEvent,
  CircularProgress,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { ColorLens, ExpandMore, Add, Delete } from '@mui/icons-material';
import { ChartConfig, ChartType, ChartSeriesType } from '../types';

interface ChartSettingsModalProps {
  open: boolean;
  chartType: ChartType | null;
  useSelectedRowsOnly: boolean;
  dataFields: string[];
  data: any[];
  onClose: () => void;
  onApply: (config: ChartConfig) => void;
}

// Helper function to determine field type based on data
const getFieldType = (data: any[], field: string): 'numeric' | 'category' | 'date' => {
  if (data.length === 0) return 'category';
  
  const sampleValue = data[0][field];
  
  // Check if it's a date field
  if (
    field.toLowerCase().includes('date') || 
    field.toLowerCase().includes('time') ||
    (typeof sampleValue === 'string' && !isNaN(Date.parse(sampleValue)))
  ) {
    return 'date';
  }
  
  // Check if it's a numeric field
  if (typeof sampleValue === 'number') {
    return 'numeric';
  }
  
  // Default to category for any other type
  return 'category';
};

const getDefaultConfig = (
  chartType: ChartType,
  dataFields: string[],
  data: any[]
): Partial<ChartConfig> => {
  // Categorize fields based on their types
  const numericFields = dataFields.filter(field => getFieldType(data, field) === 'numeric');
  const categoryFields = dataFields.filter(field => getFieldType(data, field) === 'category' || getFieldType(data, field) === 'date');
  
  const dateField = dataFields.find(field => getFieldType(data, field) === 'date') || '';
  const defaultNumericField = numericFields.length > 0 ? numericFields[0] : '';
  const defaultCategoryField = categoryFields.length > 0 ? categoryFields[0] : '';
  
  // Chart-specific defaults
  switch (chartType) {
    case 'bar':
    case 'line':
      return {
        type: chartType,
        title: `${chartType === 'bar' ? 'Bar' : 'Line'} Chart`,
        xAxis: {
          type: 'category',
          name: defaultCategoryField || dateField,
          field: defaultCategoryField || dateField,
        },
        yAxis: {
          type: 'value',
          name: defaultNumericField,
          field: defaultNumericField,
        },
        series: [
          {
            name: defaultNumericField,
            field: defaultNumericField,
            type: chartType,
          },
        ],
        legend: {
          show: true,
          position: 'top',
        },
        dataZoom: true,
        tooltip: {
          show: true,
          trigger: 'axis',
        },
      };
      
    case 'pie':
      return {
        type: chartType,
        title: 'Pie Chart',
        series: [
          {
            name: defaultNumericField,
            field: defaultNumericField,
            type: 'pie',
          },
        ],
        legend: {
          show: true,
          position: 'right',
        },
        tooltip: {
          show: true,
          trigger: 'item',
        },
        xAxis: {
          type: 'category',
          name: defaultCategoryField,
          field: defaultCategoryField,
        },
        yAxis: {
          type: 'value',
          name: '',
          field: '',
        },
      };
      
    case 'scatter':
      return {
        type: chartType,
        title: 'Scatter Plot',
        xAxis: {
          type: 'value',
          name: numericFields[0] || '',
          field: numericFields[0] || '',
        },
        yAxis: {
          type: 'value',
          name: numericFields.length > 1 ? numericFields[1] : numericFields[0] || '',
          field: numericFields.length > 1 ? numericFields[1] : numericFields[0] || '',
        },
        series: [
          {
            name: 'Data Points',
            field: numericFields.length > 1 ? numericFields[1] : numericFields[0] || '',
            type: 'scatter',
          },
        ],
        legend: {
          show: false,
          position: 'top',
        },
        dataZoom: true,
        tooltip: {
          show: true,
          trigger: 'item',
        },
      };
      
    case 'candlestick':
      return {
        type: chartType,
        title: 'Candlestick Chart',
        xAxis: {
          type: 'category',
          name: dateField,
          field: dateField,
        },
        yAxis: {
          type: 'value',
          name: 'Price',
          field: 'close',
        },
        series: [
          {
            name: 'Stock Price',
            field: 'close',
            type: 'candlestick',
          },
        ],
        legend: {
          show: false,
          position: 'top',
        },
        dataZoom: true,
        tooltip: {
          show: true,
          trigger: 'axis',
        },
      };
    
    // Add more chart-specific defaults here
    
    default:
      return {
        type: chartType,
        title: 'Custom Chart',
        xAxis: {
          type: 'category',
          name: defaultCategoryField || dateField,
          field: defaultCategoryField || dateField,
        },
        yAxis: {
          type: 'value',
          name: defaultNumericField,
          field: defaultNumericField,
        },
        series: [
          {
            name: defaultNumericField,
            field: defaultNumericField,
            type: 'line',
          },
        ],
        legend: {
          show: true,
          position: 'top',
        },
        tooltip: {
          show: true,
          trigger: 'axis',
        },
      };
  }
};

const ChartSettingsModal: React.FC<ChartSettingsModalProps> = ({
  open,
  chartType,
  useSelectedRowsOnly,
  dataFields,
  data,
  onClose,
  onApply,
}) => {
  const [config, setConfig] = useState<Partial<ChartConfig>>({});
  const [loading, setLoading] = useState<boolean>(false);
  
  // State for accordion expansion - initialize outside of component body
  const [expanded, setExpanded] = useState<{[key: string]: boolean}>({
    dataAxes: true,
    seriesConfig: true,
    additionalOptions: false
  });
  
  // Reference to the modal content for scroll position reset
  const dialogContentRef = useRef<HTMLDivElement>(null);
  
  // Reset everything when the modal opens
  useEffect(() => {
    if (open) {
      console.log('Modal opened - resetting state');
      
      // Reset scroll position
      if (dialogContentRef.current) {
        dialogContentRef.current.scrollTop = 0;
      }
      
      // Reset accordion state based on chart type
      if (chartType) {
        setExpanded({
          dataAxes: true,
          seriesConfig: chartType !== 'pie',
          additionalOptions: false
        });
        
        // Reset config with defaults for the chart type
        const defaultConfig = getDefaultConfig(chartType, dataFields, data);
        setConfig({
          id: `chart-${Date.now()}`,
          ...defaultConfig,
        });
        
        setLoading(false);
      }
      
      // Force a layout recalculation after a slight delay
      const timer = setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
        if (dialogContentRef.current) {
          // Force reflow
          void dialogContentRef.current.offsetHeight;
        }
      }, 50);
      
      return () => clearTimeout(timer);
    }
  }, [open, chartType, dataFields, data]);
  
  // Handle accordion expansion without modal resizing
  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(prev => ({...prev, [panel]: isExpanded}));
    
    // Force a layout recalculation after accordion changes
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 10);
  };
  
  const handleInputChange = (field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  
  const handleXAxisChange = (field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      xAxis: {
        ...prev.xAxis,
        [field]: value,
        // If field is changed, update the name to match unless it's explicitly different
        ...(field === 'field' ? { name: value } : {}),
        // If name is changed, update the field to match unless it's explicitly different
        ...(field === 'name' ? { field: value } : {}),
      },
    }) as Partial<ChartConfig>);
  };
  
  const handleYAxisChange = (field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      yAxis: {
        ...prev.yAxis,
        [field]: value,
        // If field is changed, update the name to match unless it's explicitly different
        ...(field === 'field' ? { name: value } : {}),
        // If name is changed, update the field to match unless it's explicitly different
        ...(field === 'name' ? { field: value } : {}),
      },
    }) as Partial<ChartConfig>);
  };
  
  const handleSeriesChange = (index: number, field: string, value: any) => {
    setConfig((prev) => {
      const newSeries = [...(prev.series || [])];
      newSeries[index] = {
        ...newSeries[index],
        [field]: value,
        // If name is changed, update the field to match unless it's explicitly different
        ...(field === 'name' ? { field: value } : {}),
      };
      return {
        ...prev,
        series: newSeries,
      };
    });
  };
  
  const handleLegendChange = (field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      legend: {
        ...prev.legend,
        [field]: value,
      },
    }) as Partial<ChartConfig>);
  };
  
  const handleTooltipChange = (field: string, value: any) => {
    setConfig((prev) => ({
      ...prev,
      tooltip: {
        ...prev.tooltip,
        [field]: value,
      },
    }) as Partial<ChartConfig>);
  };
  
  const addSeries = () => {
    setConfig((prev) => {
      const numericFields = dataFields.filter(field => getFieldType(data, field) === 'numeric');
      
      // Find a field that's not already used
      const usedFields = new Set((prev.series || []).map(s => s.field));
      const availableField = numericFields.find(field => !usedFields.has(field)) || numericFields[0];
      
      return {
        ...prev,
        series: [
          ...(prev.series || []),
          {
            name: availableField,
            field: availableField,
            type: prev.type === 'pie' ? 'pie' : 'line',
          },
        ],
      };
    });
  };
  
  const removeSeries = (index: number) => {
    setConfig((prev) => {
      const newSeries = [...(prev.series || [])];
      newSeries.splice(index, 1);
      return {
        ...prev,
        series: newSeries,
      };
    });
  };
  
  const handleApply = () => {
    setLoading(true);
    // Add a slight delay to simulate processing for better UX
    setTimeout(() => {
      onApply(config as ChartConfig);
      setLoading(false);
    }, 500);
  };
  
  // Filter fields for dropdown based on data type needed
  const numericFields = dataFields.filter(field => getFieldType(data, field) === 'numeric');
  const categoryFields = dataFields.filter(field => 
    getFieldType(data, field) === 'category' || getFieldType(data, field) === 'date'
  );
  
  // Add custom styles for the accordions to prevent resize jumps
  const accordionStyles = {
    root: { 
      minHeight: '150px',
      height: 'auto',
      transition: 'none',
      boxShadow: 'none',
      marginBottom: 2,
      border: '1px solid rgba(255,255,255,0.1)',
      '&:before': {
        display: 'none', // Remove the default divider
      },
      '& .MuiAccordionSummary-root': {
        minHeight: '48px',
        padding: '0 16px',
      },
      '& .MuiAccordionDetails-root': {
        minHeight: '200px',
        height: '250px',
        padding: 2,
        overflow: 'auto',
        transition: 'none',
      },
    }
  };
  
  if (!chartType || !config.type) {
    return null;
  }
  
  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      fullWidth 
      maxWidth="md"
      PaperProps={{
        sx: {
          bgcolor: '#121212',
          border: '1px solid rgba(255, 143, 0, 0.1)',
          backgroundImage: 'none',
          minHeight: '80vh',
          maxHeight: '90vh',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          '& .MuiDialogTitle-root': {
            bgcolor: '#000000',
            color: '#FF8F00',
            fontSize: '14px',
            fontWeight: 600,
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            padding: '12px 16px',
          },
          '& .MuiDialogContent-root': {
            bgcolor: '#121212',
            padding: '24px',
          },
          '& .MuiTextField-root': {
            '& .MuiOutlinedInput-root': {
              fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
              fontSize: '12px',
              '& fieldset': {
                borderColor: 'rgba(255, 255, 255, 0.1)',
              },
              '&:hover fieldset': {
                borderColor: 'rgba(255, 143, 0, 0.3)',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#FF8F00',
              },
            },
            '& .MuiInputLabel-root': {
              fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
              fontSize: '12px',
              color: '#B3B3B3',
            },
          },
        },
      }}
      // Force modal to completely remount when opened
      key={`chart-modal-${open}-${chartType}`}
    >
      <DialogTitle 
        sx={{ 
          borderBottom: '1px solid', 
          borderColor: 'divider',
          padding: 2,
          height: '64px' // Fixed height for header
        }}
      >
        Configure {chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart
        {useSelectedRowsOnly && (
          <Chip
            label="Using Selected Rows Only"
            color="primary"
            size="small"
            sx={{ ml: 2 }}
          />
        )}
      </DialogTitle>
      
      <DialogContent 
        dividers
        sx={{ 
          flexGrow: 1, 
          overflow: 'auto',
          minHeight: '60vh',
          height: 'calc(90vh - 130px)', // Subtract header and footer heights
          p: 3,
          display: 'flex',
          flexDirection: 'column'
        }}
        ref={dialogContentRef}
      >
        <Grid 
          container 
          spacing={3} 
          sx={{ 
            width: '100%',
            m: 0,
            height: '100%'
          }}
        >
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Chart Title"
              value={config.title || ''}
              onChange={(e) => handleInputChange('title', e.target.value)}
              margin="normal"
              variant="outlined"
            />
          </Grid>
          
          {/* Basic Layout Settings */}
          <Grid item xs={12}>
            <Accordion 
              expanded={expanded.dataAxes}
              onChange={handleAccordionChange('dataAxes')}
              sx={accordionStyles.root}
              TransitionProps={{ unmountOnExit: false }}
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1">Data Axes</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  {/* X-Axis Settings */}
                  {config.type !== 'pie' && (
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          X-Axis
                        </Typography>
                        
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Type</InputLabel>
                          <Select
                            value={config.xAxis?.type || 'category'}
                            onChange={(e) => handleXAxisChange('type', e.target.value)}
                            label="Type"
                          >
                            <MenuItem value="category">Category</MenuItem>
                            <MenuItem value="value">Value</MenuItem>
                            <MenuItem value="time">Time</MenuItem>
                            <MenuItem value="log">Log</MenuItem>
                          </Select>
                        </FormControl>
                        
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Field</InputLabel>
                          <Select
                            value={config.xAxis?.field || ''}
                            onChange={(e) => handleXAxisChange('field', e.target.value)}
                            label="Field"
                          >
                            {(config.xAxis?.type === 'value' ? numericFields : dataFields).map((field) => (
                              <MenuItem key={field} value={field}>
                                {field}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        
                        <TextField
                          fullWidth
                          size="small"
                          label="Axis Name"
                          value={config.xAxis?.name || ''}
                          onChange={(e) => handleXAxisChange('name', e.target.value)}
                          margin="normal"
                        />
                      </Box>
                    </Grid>
                  )}
                  
                  {/* Y-Axis Settings */}
                  {config.type !== 'pie' && (
                    <Grid item xs={12} md={6}>
                      <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          Y-Axis
                        </Typography>
                        
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Type</InputLabel>
                          <Select
                            value={config.yAxis?.type || 'value'}
                            onChange={(e) => handleYAxisChange('type', e.target.value)}
                            label="Type"
                          >
                            <MenuItem value="value">Value</MenuItem>
                            <MenuItem value="category">Category</MenuItem>
                            <MenuItem value="time">Time</MenuItem>
                            <MenuItem value="log">Log</MenuItem>
                          </Select>
                        </FormControl>
                        
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Field</InputLabel>
                          <Select
                            value={config.yAxis?.field || ''}
                            onChange={(e) => handleYAxisChange('field', e.target.value)}
                            label="Field"
                          >
                            {(config.yAxis?.type === 'category' ? categoryFields : numericFields).map((field) => (
                              <MenuItem key={field} value={field}>
                                {field}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        
                        <TextField
                          fullWidth
                          size="small"
                          label="Axis Name"
                          value={config.yAxis?.name || ''}
                          onChange={(e) => handleYAxisChange('name', e.target.value)}
                          margin="normal"
                        />
                      </Box>
                    </Grid>
                  )}
                  
                  {/* Category field for Pie Chart */}
                  {config.type === 'pie' && (
                    <Grid item xs={12}>
                      <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          Category Field
                        </Typography>
                        
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Field</InputLabel>
                          <Select
                            value={config.xAxis?.field || ''}
                            onChange={(e) => handleXAxisChange('field', e.target.value)}
                            label="Field"
                          >
                            {categoryFields.map((field) => (
                              <MenuItem key={field} value={field}>
                                {field}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>
          
          {/* Series Configuration */}
          <Grid item xs={12}>
            <Accordion 
              expanded={expanded.seriesConfig}
              onChange={handleAccordionChange('seriesConfig')}
              sx={accordionStyles.root}
              TransitionProps={{ unmountOnExit: false }}
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1">Series Configuration</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {config.series?.map((series, index) => (
                  <Box 
                    key={index}
                    sx={{ 
                      mb: 2, 
                      p: 2, 
                      border: '1px solid', 
                      borderColor: 'divider', 
                      borderRadius: 1,
                      position: 'relative',
                    }}
                  >
                    <Typography variant="subtitle2" gutterBottom>
                      Series {index + 1}
                    </Typography>
                    
                    {config.series!.length > 1 && (
                      <IconButton 
                        size="small" 
                        onClick={() => removeSeries(index)}
                        sx={{ position: 'absolute', top: 8, right: 8 }}
                      >
                        <Delete />
                      </IconButton>
                    )}
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Name"
                          value={series.name || ''}
                          onChange={(e) => handleSeriesChange(index, 'name', e.target.value)}
                          margin="normal"
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Field</InputLabel>
                          <Select
                            value={series.field || ''}
                            onChange={(e) => handleSeriesChange(index, 'field', e.target.value)}
                            label="Field"
                          >
                            {numericFields.map((field) => (
                              <MenuItem key={field} value={field}>
                                {field}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      
                      {config.type !== 'pie' && (
                        <Grid item xs={12} sm={6}>
                          <FormControl fullWidth margin="normal" size="small">
                            <InputLabel>Chart Type</InputLabel>
                            <Select
                              value={series.type || 'line'}
                              onChange={(e) => handleSeriesChange(index, 'type', e.target.value as ChartSeriesType)}
                              label="Chart Type"
                            >
                              <MenuItem value="line">Line</MenuItem>
                              <MenuItem value="bar">Bar</MenuItem>
                              <MenuItem value="scatter">Scatter</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                      )}
                      
                      <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                          <ColorLens sx={{ mr: 1 }} />
                          <Typography variant="body2" sx={{ mr: 2 }}>
                            Color
                          </Typography>
                          <input
                            type="color"
                            value={series.color || '#1976d2'}
                            onChange={(e) => handleSeriesChange(index, 'color', e.target.value)}
                            style={{ width: '80px', height: '30px', border: 'none', cursor: 'pointer' }}
                          />
                        </Box>
                      </Grid>
                    </Grid>
                  </Box>
                ))}
                
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={addSeries}
                  fullWidth
                  sx={{ mt: 1 }}
                >
                  Add Series
                </Button>
              </AccordionDetails>
            </Accordion>
          </Grid>
          
          {/* Visualization Options */}
          <Grid item xs={12}>
            <Accordion
              expanded={expanded.additionalOptions}
              onChange={handleAccordionChange('additionalOptions')}
              sx={accordionStyles.root}
              TransitionProps={{ unmountOnExit: false }}
            >
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1">Additional Options</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  {/* Legend Settings */}
                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Legend
                      </Typography>
                      
                      <FormControlLabel
                        control={
                          <Switch
                            checked={config.legend?.show ?? true}
                            onChange={(e) => handleLegendChange('show', e.target.checked)}
                          />
                        }
                        label="Show Legend"
                      />
                      
                      {config.legend?.show && (
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Position</InputLabel>
                          <Select
                            value={config.legend?.position || 'top'}
                            onChange={(e: SelectChangeEvent<string>) => 
                              handleLegendChange('position', e.target.value)
                            }
                            label="Position"
                          >
                            <MenuItem value="top">Top</MenuItem>
                            <MenuItem value="bottom">Bottom</MenuItem>
                            <MenuItem value="left">Left</MenuItem>
                            <MenuItem value="right">Right</MenuItem>
                          </Select>
                        </FormControl>
                      )}
                    </Box>
                  </Grid>
                  
                  {/* Tooltip Settings */}
                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Tooltip
                      </Typography>
                      
                      <FormControlLabel
                        control={
                          <Switch
                            checked={config.tooltip?.show ?? true}
                            onChange={(e) => handleTooltipChange('show', e.target.checked)}
                          />
                        }
                        label="Show Tooltip"
                      />
                      
                      {config.tooltip?.show && (
                        <FormControl fullWidth margin="normal" size="small">
                          <InputLabel>Trigger</InputLabel>
                          <Select
                            value={config.tooltip?.trigger || 'axis'}
                            onChange={(e: SelectChangeEvent<string>) => 
                              handleTooltipChange('trigger', e.target.value)
                            }
                            label="Trigger"
                          >
                            <MenuItem value="item">Item</MenuItem>
                            <MenuItem value="axis">Axis</MenuItem>
                            <MenuItem value="none">None</MenuItem>
                          </Select>
                        </FormControl>
                      )}
                    </Box>
                  </Grid>
                  
                  {/* DataZoom Option */}
                  {config.type !== 'pie' && (
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={config.dataZoom ?? false}
                            onChange={(e) => handleInputChange('dataZoom', e.target.checked)}
                          />
                        }
                        label="Enable Data Zooming"
                      />
                    </Grid>
                  )}
                </Grid>
              </AccordionDetails>
            </Accordion>
          </Grid>
        </Grid>
      </DialogContent>
      
      <DialogActions sx={{ 
        p: 2, 
        borderTop: '1px solid', 
        borderColor: 'divider',
        height: '64px' // Fixed height for footer
      }}>
        <Button onClick={onClose} color="primary">
          Cancel
        </Button>
        <Button 
          onClick={handleApply} 
          variant="contained" 
          color="primary" 
          disabled={loading || !config.xAxis?.field || (config.series && config.series.length > 0 && !config.series[0]?.field)}
        >
          Create Chart
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChartSettingsModal; 