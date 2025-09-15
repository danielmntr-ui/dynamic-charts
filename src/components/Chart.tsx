import React, { useEffect, useRef, useState, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { registerTheme } from 'echarts/core';
import { Box, Paper, Typography, IconButton, Tooltip, CircularProgress } from '@mui/material';
import { 
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon
} from '@mui/icons-material';
import { ChartConfig } from '../types';

// Register a custom dark theme for our charts
registerTheme('financeDark', {
  backgroundColor: '#000000',
  textStyle: {
    fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    color: '#FFFFFF',
    fontSize: 11,
  },
  title: {
    textStyle: {
      color: '#FF8F00',
      fontSize: 12,
      fontWeight: 600,
      fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    }
  },
  legend: {
    textStyle: {
      color: '#B3B3B3',
      fontSize: 11,
      fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    },
    itemStyle: {
      borderWidth: 0
    },
    emphasis: {
      textStyle: {
        color: '#FF8F00'
      }
    }
  },
  tooltip: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderColor: '#FF8F00',
    borderWidth: 1,
    textStyle: {
      color: '#FFFFFF',
      fontSize: 11,
      fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    },
    axisPointer: {
      lineStyle: {
        color: '#FF8F00',
        opacity: 0.3
      },
      crossStyle: {
        color: '#FF8F00',
        opacity: 0.3
      },
      shadowStyle: {
        color: 'rgba(255, 143, 0, 0.1)'
      }
    }
  },
  grid: {
    show: true,
    containLabel: true,
    left: '3%',
    right: '4%',
    top: '8%',
    bottom: '3%',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    splitLines: {
      show: true,
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.05)',
        type: 'dashed'
      }
    }
  },
  xAxis: {
    axisLine: {
      lineStyle: { 
        color: '#333333',
        width: 1
      }
    },
    axisTick: {
      show: true,
      lineStyle: {
        color: '#333333'
      }
    },
    axisLabel: {
      color: '#B3B3B3',
      fontSize: 11,
      fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.05)',
        type: 'dashed'
      }
    }
  },
  yAxis: {
    axisLine: {
      lineStyle: { 
        color: '#333333',
        width: 1
      }
    },
    axisTick: {
      show: true,
      lineStyle: {
        color: '#333333'
      }
    },
    axisLabel: {
      color: '#B3B3B3',
      fontSize: 11,
      fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
      formatter: '{value}'
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.05)',
        type: 'dashed'
      }
    }
  },
  dataZoom: {
    backgroundColor: '#000000',
    borderColor: '#333333',
    textStyle: {
      color: '#B3B3B3',
      fontSize: 11,
      fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    },
    handleStyle: {
      color: '#FF8F00',
      borderColor: '#FF8F00'
    },
    fillerColor: 'rgba(255, 143, 0, 0.1)',
    emphasis: {
      handleStyle: {
        color: '#FF8F00',
        borderColor: '#FF8F00'
      }
    }
  },
  // Series colors in Bloomberg style
  color: [
    '#FF8F00', // Primary orange
    '#29B6F6', // Info blue
    '#66BB6A', // Success green
    '#FFA726', // Secondary orange
    '#26C6DA', // Cyan
    '#AB47BC', // Purple
    '#FF7043', // Deep orange
    '#5C6BC0', // Indigo
    '#EC407A', // Pink
    '#35BAF6', // Light blue
  ],
  // For candlestick charts
  visualMap: {
    show: false,
    seriesIndex: 1,
    dimension: 2,
    pieces: [{
      value: 1,
      color: '#66BB6A'
    }, {
      value: -1,
      color: '#EF5350'
    }]
  },
  // For candlestick/financial charts
  candlestick: {
    itemStyle: {
      color: '#66BB6A',
      color0: '#EF5350',
      borderColor: '#66BB6A',
      borderColor0: '#EF5350',
      borderWidth: 1
    }
  }
});

interface ChartProps {
  config: ChartConfig;
  data: any[];
  onClose: () => void;
  isLoading?: boolean;
  onFilterRequest?: (filterCriteria: { field: string; value: any }[]) => void;
  id?: string;
}

const Chart: React.FC<ChartProps> = ({ config, data, onClose, isLoading = false, onFilterRequest, id }) => {
  const chartRef = useRef<ReactECharts>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDataProcessing, setIsDataProcessing] = useState<boolean>(true);
  const [chartOptions, setChartOptions] = useState<echarts.EChartsOption>({});
  
  // Prepare chart options based on config and data
  const processChartData = useCallback(async () => {
    if (!data || data.length === 0) {
      console.log('No data available for chart processing');
      setChartOptions({} as echarts.EChartsOption);
      return;
    }
    
    try {
      // Common chart options
      const options: echarts.EChartsOption = {
        title: {
          text: ''
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c}',
          backgroundColor: 'rgba(50, 50, 70, 0.9)',
          borderColor: '#777',
          textStyle: {
            color: '#fff'
          }
        },
        grid: {
          left: '10%',
          right: '5%',
          bottom: '15%',
          top: '10%',
          containLabel: true
        },
        toolbox: {
          show: false
        },
        // Simple animation only
        animation: true,
        // Ensure elements are clickable
        silent: false
      };

      // Handle different chart types
      switch (config.type) {
        case 'bar':
        case 'line': {
          // Get unique categories for x-axis if categorical
          let xAxisData: any[] = [];
          if (config.xAxis?.type === 'category') {
            // Extract unique values for the x-axis field
            const fieldName = config.xAxis.field;
            xAxisData = Array.from(new Set(data.map(item => item[fieldName])));
          }
          
          // Configure axes
          options.xAxis = {
            type: config.xAxis?.type || 'category',
            name: config.xAxis?.name || '',
            data: xAxisData.length > 0 ? xAxisData : undefined,
            nameLocation: 'middle',
            nameGap: 35
          } as any;
          
          options.yAxis = {
            type: config.yAxis?.type || 'value',
            name: config.yAxis?.name || '',
            nameLocation: 'middle',
            nameGap: 60
          } as any;
          
          // Prepare series data
          const series = config.series.map(seriesConfig => {
            let seriesData: any[] = [];
            
            if (config.xAxis?.type === 'category') {
              // For categorical x-axis, we need to aggregate data
              const xField = config.xAxis.field;
              const yField = seriesConfig.field;
              
              // Group data by the x-axis field
              const groupedData = xAxisData.map(category => {
                const values = data.filter(item => item[xField] === category);
                const sum = values.reduce((acc, val) => acc + val[yField], 0);
                // Return average if more than one value
                return values.length > 0 ? sum / values.length : 0;
              });
              
              seriesData = groupedData;
            } else {
              // For value x-axis (like scatter plot)
              seriesData = data.map(item => [
                item[config.xAxis?.field || ''], 
                item[seriesConfig.field]
              ]);
            }
            
            return {
              name: seriesConfig.name,
              type: seriesConfig.type,
              data: seriesData,
              smooth: true,
              color: seriesConfig.color
            };
          });
          
          options.series = series as any;
          break;
        }
        
        case 'pie': {
          // For pie charts, we need to categorize and sum values
          const categoryField = config.xAxis?.field || '';
          const valueField = config.series[0]?.field || '';
          
          console.log('Preparing pie chart with categoryField:', categoryField, 'valueField:', valueField);
          
          // Group data by the category field
          const uniqueCategories = Array.from(new Set(data.map(item => item[categoryField])));
          const pieData = uniqueCategories.map(category => {
            const items = data.filter(item => item[categoryField] === category);
            const value = items.reduce((sum, item) => sum + item[valueField], 0);
            return { name: category, value };
          });
          
          console.log('Generated pie data:', pieData);
          
          // Extra logging of pie chart data for debugging
          console.log('Pie chart data mapping:', uniqueCategories.map(category => {
            return {
              category,
              categoryField,
              numberOfItems: data.filter(item => item[categoryField] === category).length
            };
          }));
          
          options.series = [{
            name: config.series[0]?.name || valueField,
            type: 'pie',
            radius: '55%',
            center: ['50%', '50%'],
            data: pieData,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            label: {
              formatter: '{b}: {c} ({d}%)'
            }
          }];
          break;
        }
        
        case 'scatter': {
          options.xAxis = {
            type: 'value',
            name: config.xAxis?.name || '',
            nameLocation: 'middle',
            nameGap: 35
          } as any;
          
          options.yAxis = {
            type: 'value',
            name: config.yAxis?.name || '',
            nameLocation: 'middle',
            nameGap: 60
          } as any;
          
          // Prepare scatter data as [x, y] pairs
          const xField = config.xAxis?.field || '';
          const yField = config.yAxis?.field || '';
          
          const scatterData = data.map(item => [
            item[xField],
            item[yField]
          ]);
          
          options.series = [{
            name: config.series[0]?.name || 'Scatter',
            type: 'scatter',
            data: scatterData,
            symbolSize: 8,
            color: config.series[0]?.color
          }] as any;
          break;
        }
        
        case 'candlestick': {
          // Get unique dates for x-axis
          const dateField = config.xAxis?.field || 'date';
          const dates = Array.from(new Set(data.map(item => item[dateField])));
          dates.sort(); // Sort dates in chronological order
          
          options.xAxis = {
            type: 'category',
            data: dates,
            name: config.xAxis?.name || '',
            nameLocation: 'middle',
            nameGap: 35
          } as any;
          
          options.yAxis = {
            type: 'value',
            name: config.yAxis?.name || 'Price',
            nameLocation: 'middle',
            nameGap: 60
          } as any;
          
          // Prepare candlestick data as [open, close, low, high]
          const candlestickData = dates.map(date => {
            const matchingItem = data.find(item => item[dateField] === date);
            if (matchingItem) {
              return [
                matchingItem.open, 
                matchingItem.close, 
                matchingItem.low, 
                matchingItem.high
              ];
            }
            return [0, 0, 0, 0];
          });
          
          options.series = [{
            name: config.series[0]?.name || 'Candlestick',
            type: 'candlestick',
            data: candlestickData
          }] as any;
          break;
        }
        
        case 'heatmap': {
          // Get unique categories for both axes
          const xField = config.xAxis?.field || '';
          const yField = config.yAxis?.field || '';
          const valueField = config.series[0]?.field || '';
          
          // Extract unique values for axes
          const xCategories = Array.from(new Set(data.map(item => item[xField])));
          const yCategories = Array.from(new Set(data.map(item => item[yField])));
          
          // Sort categories if they're sortable
          xCategories.sort();
          yCategories.sort();
          
          // Create heatmap data as [x, y, value] format
          const heatmapData = [];
          
          // For each combination of x and y, find the corresponding value
          for (let y = 0; y < yCategories.length; y++) {
            for (let x = 0; x < xCategories.length; x++) {
              const matchingItems = data.filter(
                item => item[xField] === xCategories[x] && item[yField] === yCategories[y]
              );
              
              // Calculate average value for this cell
              let value = 0;
              if (matchingItems.length > 0) {
                value = matchingItems.reduce((sum, item) => sum + item[valueField], 0) / matchingItems.length;
              }
              
              heatmapData.push([x, y, value]);
            }
          }
          
          // Configure axes for the heatmap
          options.xAxis = {
            type: 'category',
            data: xCategories,
            name: config.xAxis?.name || xField,
            nameLocation: 'middle',
            nameGap: 35,
            splitArea: {
              show: true
            }
          } as any;
          
          options.yAxis = {
            type: 'category',
            data: yCategories,
            name: config.yAxis?.name || yField,
            nameLocation: 'middle',
            nameGap: 60,
            splitArea: {
              show: true
            }
          } as any;
          
          // Add visualMap component for color gradient
          options.visualMap = {
            min: 0,
            max: Math.max(...heatmapData.map(item => item[2])),
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: 10,
            inRange: {
              color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
            }
          };
          
          // Set up the series
          options.series = [{
            name: config.series[0]?.name || valueField,
            type: 'heatmap',
            data: heatmapData,
            label: {
              show: false
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }] as any;
          
          break;
        }
        
        case 'treemap': {
          // Get category and value fields
          const categoryField = config.xAxis?.field || '';
          const valueField = config.series[0]?.field || '';
          
          // Group data by the category field and sum values
          const categoryMap: Record<string, number> = {};
          data.forEach(item => {
            const category = String(item[categoryField]);
            if (!categoryMap[category]) {
              categoryMap[category] = 0;
            }
            categoryMap[category] += Number(item[valueField]) || 0;
          });
          
          // Create treemap data format
          const treemapData = Object.keys(categoryMap).map(name => ({
            name,
            value: categoryMap[name]
          }));
          
          // Configure the treemap
          options.series = [{
            name: config.series[0]?.name || valueField,
            type: 'treemap',
            data: treemapData,
            label: {
              show: true,
              formatter: '{b}: {c}'
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            breadcrumb: {
              show: false
            }
          }] as any;
          
          break;
        }
        
        case 'radar': {
          // Get category field for radar indicators
          const categoryField = config.xAxis?.field || '';
          const valueField = config.series[0]?.field || '';
          const groupByField = config.yAxis?.field || '';
          
          // Extract unique categories for indicators
          const indicators = Array.from(new Set(data.map(item => item[categoryField])))
            .map(category => ({
              name: String(category),
              max: Math.max(...data.map(item => Number(item[valueField]) || 0)) * 1.2 // Add 20% padding
            }));
          
          // Group data by the group field
          const groups = groupByField 
            ? Array.from(new Set(data.map(item => item[groupByField])))
            : ['All Data'];
          
          // Create radar series for each group
          const series = groups.map(group => {
            const filteredData = groupByField
              ? data.filter(item => item[groupByField] === group)
              : data;
            
            // Create radar data values
            const radarData = indicators.map(indicator => {
              const matchingItems = filteredData.filter(item => 
                item[categoryField] === indicator.name
              );
              
              // Calculate average value for this category
              let value = 0;
              if (matchingItems.length > 0) {
                value = matchingItems.reduce((sum, item) => sum + (Number(item[valueField]) || 0), 0) 
                  / matchingItems.length;
              }
              
              return value;
            });
            
            return {
              name: String(group),
              type: 'radar',
              data: [{
                value: radarData,
                name: String(group)
              }],
              areaStyle: {}
            };
          });
          
          // Configure radar chart
          options.radar = {
            indicator: indicators
          };
          
          options.series = series as any;
          
          break;
        }
        
        // Add more chart type cases here
        
        default:
          console.warn(`Chart type ${config.type} not fully implemented`);
      }
      
      // For pie charts, improve the label display
      if (config.type === 'pie' && options.series) {
        const series = Array.isArray(options.series) ? options.series : [options.series];
        series.forEach(seriesItem => {
          // Cast to any to avoid TypeScript errors with dynamic properties
          const pieSeriesItem = seriesItem as any;
          
          // Update label configuration for pie charts
          pieSeriesItem.label = {
            show: true,
            position: 'outside',
            formatter: '{b}\n{d}%', // Show name and percentage
            backgroundColor: 'transparent',
            color: '#fff',
            fontSize: 12,
            lineHeight: 18,
            rich: {
              a: {
                color: '#fff',
                lineHeight: 18,
                align: 'center'
              },
              b: {
                color: '#eee',
                lineHeight: 18,
                align: 'center'
              }
            }
          };
          
          // Improve visuals for pie slices
          pieSeriesItem.itemStyle = {
            borderColor: '#1e1e2f', // Match background color for seamless look
            borderWidth: 1,
          };
          
          // Simple, subtle hover effect
          pieSeriesItem.emphasis = {
            scale: false, // Don't scale on hover
            itemStyle: {
              shadowBlur: 5,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.2)'
            },
            labelLine: {
              lineStyle: {
                width: 2 // Slightly thicker line on hover
              }
            }
          };
        });
      }
      
      // Add legend if configured
      if (config.legend) {
        options.legend = {
          show: config.legend.show !== false,
          top: 40,
          [config.legend.position || 'top']: 10
        };
      }
      
      // Add dataZoom if configured
      if (config.dataZoom) {
        options.dataZoom = [
          {
            type: 'slider',
            show: true,
            start: 0,
            end: 100,
            bottom: 10
          },
          {
            type: 'inside',
            start: 0,
            end: 100
          }
        ];
      }
      
      // Add better axis label styling to improve readability
      if (options.xAxis) {
        // Apply good x-axis styling to all chart types
        const xAxisOptions = Array.isArray(options.xAxis) ? options.xAxis[0] : options.xAxis;
        Object.assign(xAxisOptions, {
          axisLabel: {
            fontSize: 12,
            margin: 10,        // More space between axis and labels
            rotate: 45,        // Rotate labels to avoid overlap
            align: 'right',    // Align rotated labels
            hideOverlap: true, // Hide overlapping labels
            color: '#ddd'      // Lighter color for better contrast
          },
          axisLine: {
            lineStyle: {
              color: '#555'
            }
          },
          axisTick: {
            alignWithLabel: true, // Align ticks with labels
            length: 5
          },
          nameTextStyle: {
            fontSize: 13,
            padding: [0, 0, 10, 0], // More padding for axis name
            color: '#ddd'
          }
        });
      }

      if (options.yAxis) {
        // Apply good y-axis styling to all chart types
        const yAxisOptions = Array.isArray(options.yAxis) ? options.yAxis[0] : options.yAxis;
        Object.assign(yAxisOptions, {
          axisLabel: {
            fontSize: 12,
            margin: 10,
            color: '#ddd'
          },
          axisLine: {
            lineStyle: {
              color: '#555'
            }
          },
          splitLine: {
            lineStyle: {
              color: '#333',
              type: 'dashed'
            }
          },
          nameTextStyle: {
            fontSize: 13,
            padding: [0, 0, 0, 10], // More padding for axis name
            color: '#ddd'
          }
        });
      }

      // Simplify series interactivity - use ECharts defaults
      const enhanceSeriesForInteractivity = (series: any[]) => {
        return series.map(seriesItem => {
          return {
            ...seriesItem,
            // Keep minimal styling for better performance
            // and let ECharts handle the defaults
            selectedMode: 'single',
            cursor: 'pointer',
          };
        });
      };

      // Apply to options.series before setChartOptions
      if (Array.isArray(options.series)) {
        options.series = enhanceSeriesForInteractivity(options.series);
      }
      
      setChartOptions(options);
      console.log('Chart options set:', options);
      
    } catch (error) {
      console.error('Error processing chart data:', error);
      setChartOptions({} as echarts.EChartsOption);
    }
    finally {
      setIsDataProcessing(false);
    }
  }, [data, config]);
  
  // Compute chart options based on config and data
  useEffect(() => {
    setIsDataProcessing(true);
    processChartData();
  }, [processChartData]);
  
  // Handle fullscreen toggle
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };
  
  // Download chart as image
  const downloadChart = () => {
    if (chartRef.current) {
      const base64 = chartRef.current.getEchartsInstance().getDataURL({
        type: 'png',
        pixelRatio: 2,
        backgroundColor: '#1e1e2f'
      });
      
      const link = document.createElement('a');
      link.download = `${config.title || 'chart'}.png`;
      link.href = base64;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  
  // Refresh chart data
  const refreshChart = () => {
    if (chartRef.current) {
      chartRef.current.getEchartsInstance().clear();
      setIsDataProcessing(true);
      // Give a small delay to simulate refresh
      setTimeout(() => {
        chartRef.current?.getEchartsInstance().setOption(chartOptions);
        setIsDataProcessing(false);
      }, 500);
    }
  };

  // Handle chart element clicks and extract filter criteria
  const handleChartClick = useCallback((params: any) => {
    try {
      console.log('-------- CHART CLICK DETECTED --------');
      console.log('Chart type:', config.type);
      console.log('Filter callback available:', !!onFilterRequest);
      
      if (!onFilterRequest) {
        console.warn('No onFilterRequest callback provided');
        return;
      }
      
      // Get raw data point values for debugging
      let rawDataPoint = null;
      if (params.data) {
        rawDataPoint = params.data;
      } else if (params.value) {
        rawDataPoint = params.value;
      }
      console.log('Raw data point value:', rawDataPoint);
      
      const filterCriteria: { field: string; value: any }[] = [];
      
      // Handle different chart types
      switch (config.type) {
        case 'bar':
        case 'line': {
          // For bar/line with category X axis, filter by the category
          console.log('Bar/line chart click details:', params);
          
          if (config.xAxis?.type === 'category') {
            const categoryField = config.xAxis.field;
            const categoryValue = params.name; // category name is in params.name
            
            console.log(`Adding bar/line filter:`, {
              field: categoryField,
              value: categoryValue,
              xAxisConfig: config.xAxis,
              paramsData: params.data,
              paramsName: params.name,
              paramsDataIndex: params.dataIndex,
              paramsSeriesName: params.seriesName
            });
            
            // Only add valid filters with both field and value
            if (categoryField && categoryValue) {
              console.log(`Adding valid bar/line filter: ${categoryField} = ${categoryValue}`);
              filterCriteria.push({ field: categoryField, value: categoryValue });
            } else {
              console.warn('Invalid bar/line filter - missing field or value');
              
              // Fallback: try to extract from params data if possible
              if (params.data && typeof params.dataIndex === 'number') {
                console.log('Attempting fallback extraction from chart data');
                
                // Get the chart instance and try to extract the category from axis data
                const chart = chartRef.current?.getEchartsInstance();
                if (chart) {
                  const options = chart.getOption() as any;
                  // Try to get category name from xAxis data
                  if (options.xAxis?.[0]?.data && Array.isArray(options.xAxis[0].data)) {
                    const xCategory = options.xAxis[0].data[params.dataIndex];
                    if (xCategory && categoryField) {
                      console.log(`Found category from chart data: ${categoryField} = ${xCategory}`);
                      filterCriteria.push({ field: categoryField, value: xCategory });
                    }
                  }
                }
              }
            }
          }
          break;
        }
        
        case 'pie': {
          // Filter by category - pie chart params structure is different
          console.log('Pie chart click detected with full params:', params);
          
          // The category name is in params.name (the name of the slice)
          const categoryValue = params.name;
          
          // The field to filter by is in the xAxis config
          const categoryField = config.xAxis?.field || '';
          
          console.log('Pie chart click details:', { 
            categoryField, 
            categoryValue,
            xAxisConfig: config.xAxis,
            paramType: typeof params.name,
            paramData: params.data
          });
          
          if (categoryField && categoryValue) {
            console.log(`Adding pie filter: ${categoryField} = ${categoryValue}`);
            filterCriteria.push({ field: categoryField, value: categoryValue });
          } else {
            console.warn('Cannot create pie filter - missing field or value', {
              categoryField, 
              categoryValue
            });
            
            // Attempt to extract from data if needed
            if (params.data && params.data.name && categoryField) {
              console.log('Extracting from params.data.name instead');
              filterCriteria.push({ field: categoryField, value: params.data.name });
            }
          }
          break;
        }
        
        case 'scatter': {
          // Create range filters for scatter plots (±10% around the point)
          const xField = config.xAxis?.field || '';
          const yField = config.yAxis?.field || '';
          const xValue = params.data[0]; // X coordinate
          const yValue = params.data[1]; // Y coordinate
          
          // We'll make a range filter here - perhaps the grid can use a "contains" filter
          filterCriteria.push({ field: xField, value: xValue });
          filterCriteria.push({ field: yField, value: yValue });
          break;
        }
        
        case 'heatmap': {
          // Extract fields and values
          const xField = config.xAxis?.field || '';
          const yField = config.yAxis?.field || '';
          
          // For heatmap charts, we store categories in options.xAxis.data and options.yAxis.data
          // We need to access them through chartOptions since the config doesn't have the transformed data
          const chart = chartRef.current?.getEchartsInstance();
          if (chart) {
            const chartOption = chart.getOption() as any;
            const xCategories = Array.isArray(chartOption?.xAxis) ? chartOption.xAxis[0]?.data : [];
            const yCategories = Array.isArray(chartOption?.yAxis) ? chartOption.yAxis[0]?.data : [];
            
            if (Array.isArray(xCategories) && Array.isArray(yCategories) && 
                params.data && Array.isArray(params.data) && 
                params.data.length >= 2) {
              const xValue = xCategories[params.data[0]]; 
              const yValue = yCategories[params.data[1]]; 
              
              if (xValue !== undefined && xField !== '') {
                filterCriteria.push({ field: xField, value: xValue });
              }
              
              if (yValue !== undefined && yField !== '') {
                filterCriteria.push({ field: yField, value: yValue });
              }
            }
          }
          break;
        }
        
        case 'treemap': {
          // Filter by the treemap block name (typically a category)
          const categoryField = config.xAxis?.field || '';
          const categoryValue = params.name;
          filterCriteria.push({ field: categoryField, value: categoryValue });
          break;
        }
        
        case 'radar': {
          // Filter by the category and series name
          const categoryValue = params.name; // Series name (e.g., "Technology")
          const groupByField = config.yAxis?.field || '';
          
          if (groupByField && categoryValue) {
            filterCriteria.push({ field: groupByField, value: categoryValue });
          }
          break;
        }
        
        // Add cases for other chart types as needed
        
        default:
          console.warn(`Click filtering not implemented for chart type: ${config.type}`);
      }
      
      // If we have filter criteria, request filtering
      if (filterCriteria.length > 0) {
        console.log('Applying filter criteria:', filterCriteria);
        // Actually send the filter request to the parent component
        onFilterRequest(filterCriteria);
      } else {
        console.warn('No filter criteria extracted from click - using fallback');
        
        // Fallback: For any chart type, try to use seriesName and/or name if available
        if (params.seriesName && params.name) {
          // Try to use series field as field name and clicked item name as value
          const seriesField = config.series.find(s => s.name === params.seriesName)?.field;
          
          if (seriesField) {
            console.log(`Using fallback filter with series field: ${seriesField} = ${params.name}`);
            onFilterRequest([{ field: seriesField, value: params.name }]);
          } else if (config.xAxis?.field) {
            // If no series field found, try using xAxis field
            console.log(`Using fallback filter with xAxis field: ${config.xAxis.field} = ${params.name}`);
            onFilterRequest([{ field: config.xAxis.field, value: params.name }]);
          }
        }
      }
    } catch (error) {
      console.error('Error handling chart click:', error);
    }
  }, [config, onFilterRequest]);

  // Add a safe dispose method for the chart
  const safeDisposeChart = useCallback(() => {
    try {
      if (chartRef.current) {
        const chart = chartRef.current.getEchartsInstance();
        if (chart) {
          // Remove all event listeners first
          chart.off('click');
          chart.off('rendered');
          
          // Clear chart instance
          chart.clear();
        }
      }
    } catch (err) {
      console.warn('Error during chart cleanup:', err);
    }
  }, [chartRef]);
  
  // Make sure we clean up properly when unmounting
  useEffect(() => {
    return () => {
      // Safe cleanup when component unmounts
      safeDisposeChart();
    };
  }, [safeDisposeChart]);

  // Improve event handling - use on('rendered') to ensure chart is ready
  useEffect(() => {
    if (!chartRef.current || !onFilterRequest) {
      console.log('Chart ref or filter callback not available yet');
      return;
    }
    
    const chart = chartRef.current.getEchartsInstance();
    const chartDom = chart.getDom();
    
    const setupEvents = () => {
      try {
        // Log to debug
        console.log('Setting up chart click handler for chart type:', config.type);
        
        // Remove any existing handlers
        chart.off('click');
        
        // Add new click handler using both echarts and DOM methods
        chart.on('click', (params) => {
          console.log(`Chart clicked via echarts event (${config.type}):`, params);
          handleChartClick(params);
        });
        
        // Add direct DOM click listener as a backup
        if (chartDom) {
          // First remove any existing handlers to prevent duplicates
          chartDom.removeEventListener('click', handleDomClick);
          
          // Then add the new handler
          chartDom.addEventListener('click', handleDomClick);
          console.log('Added direct DOM click handler to chart element');
        }
      } catch (error) {
        console.error('Error setting up chart events:', error);
      }
    };
    
    // Handler for direct DOM clicks
    const handleDomClick = (e: MouseEvent) => {
      console.log('Chart clicked via DOM event:', e);
      
      // Extract chart data from the click target
      const target = e.target as Element;
      
      // Let echarts handle the click - attempt to trigger the internal handler
      try {
        // If this is an SVG element click, check if we can extract the data point
        if (target && target.tagName && 
            (target.tagName.toLowerCase() === 'path' || 
             target.tagName.toLowerCase() === 'rect' || 
             target.tagName.toLowerCase() === 'circle')) {
          
          console.log('SVG element clicked:', target);
          
          // Try to trigger click handler manually for this element
          const chartInstance = chartRef.current?.getEchartsInstance();
          if (chartInstance) {
            // For bar charts, try to determine which item was clicked
            // We need to check if xAxis has a data property in the echarts options
            const options = chartInstance.getOption() as any;
            if (options && options.xAxis && options.xAxis[0] && Array.isArray(options.xAxis[0].data)) {
              const xAxisOptions = options.xAxis[0];
              if (config.type === 'bar') {
                // Get position of click relative to chart
                const rect = chartDom.getBoundingClientRect();
                const x = e.clientX - rect.left;
                // Note: y position isn't used for now, but keeping for future enhancements
                // const y = e.clientY - rect.top;
                
                // Try to determine which category was clicked based on position
                const chartWidth = rect.width;
                const categories = xAxisOptions.data.length;
                const categoryWidth = chartWidth / categories;
                const categoryIndex = Math.floor(x / categoryWidth);
                
                if (categoryIndex >= 0 && categoryIndex < xAxisOptions.data.length) {
                  const categoryValue = xAxisOptions.data[categoryIndex];
                  console.log(`Estimated click on category: ${categoryValue} (index ${categoryIndex})`);
                  
                  // Create a synthetic params object
                  const syntheticParams = {
                    componentType: 'series',
                    seriesType: config.type,
                    seriesIndex: 0,
                    dataIndex: categoryIndex,
                    name: categoryValue,
                    type: 'click'
                  };
                  
                  handleChartClick(syntheticParams);
                }
              }
            }
          }
        }
      } catch (err) {
        console.error('Error in DOM click handler:', err);
      }
    };
    
    // Set up events when chart is rendered
    try {
      chart.on('rendered', () => {
        console.log('Chart rendered event fired');
        setupEvents();
      });
      
      // Also set up events immediately in case chart is already rendered
      setupEvents();
    } catch (error) {
      console.error('Error setting up chart rendered event:', error);
    }
    
    // Fix: ensure click events bubble up through SVG elements
    if (chartDom) {
      try {
        // Make sure SVG elements don't block click events
        const svgElements = chartDom.querySelectorAll('svg, path, rect, circle, g');
        svgElements.forEach(el => {
          try {
            const htmlEl = el as HTMLElement;
            if (htmlEl.style) {
              htmlEl.style.pointerEvents = 'auto';
            }
          } catch (err) {
            console.warn('Could not set pointer-events on element:', el, err);
          }
        });
      } catch (error) {
        console.error('Error setting up SVG pointerEvents:', error);
      }
    }
    
    return () => {
      try {
        if (chart) {
          chart.off('click');
          chart.off('rendered');
        }
        if (chartDom) {
          chartDom.removeEventListener('click', handleDomClick);
        }
      } catch (error) {
        console.warn('Error cleaning up chart events:', error);
      }
    };
  }, [chartRef, handleChartClick, onFilterRequest, config.type, config.xAxis]);
  
  // Add proper aria attributes for accessibility
  useEffect(() => {
    if (chartRef.current) {
      const chartElement = chartRef.current.getEchartsInstance().getDom();
      
      // Ensure the chart container is accessible
      if (chartElement) {
        // Make chart container focusable but don't use aria-hidden
        chartElement.setAttribute('tabindex', '0');
        chartElement.setAttribute('role', 'img');
        chartElement.setAttribute('aria-label', `${config.title || 'Chart'} visualization`);
        
        // Remove any aria-hidden that might be set by echarts
        const hiddenElements = chartElement.querySelectorAll('[aria-hidden="true"]');
        hiddenElements.forEach(element => {
          // If element contains any focusable elements, remove aria-hidden
          if (element.querySelector('a, button, input, select, textarea, [tabindex]')) {
            element.removeAttribute('aria-hidden');
            // Use CSS visibility for hiding instead of aria-hidden
            (element as HTMLElement).style.position = 'relative';
          }
        });
        
        // Add a style element with rules to fix accessibility issues
        const existingStyle = document.getElementById('echarts-accessibility-fixes');
        if (!existingStyle) {
          const styleEl = document.createElement('style');
          styleEl.id = 'echarts-accessibility-fixes';
          styleEl.textContent = `
            /* Ensure focused elements are visible to assistive tech */
            [aria-hidden="true"] a, 
            [aria-hidden="true"] button,
            [aria-hidden="true"] input,
            [aria-hidden="true"] [tabindex],
            [aria-hidden="true"] select,
            [aria-hidden="true"] textarea {
              visibility: visible !important;
              display: inline-block !important;
              opacity: 1 !important;
            }

            /* Make sure SVG elements with focus are accessible */
            svg:focus {
              outline: 2px solid #1976d2;
            }
          `;
          document.head.appendChild(styleEl);
        }
      }
    }
  }, [chartRef, chartOptions, config.title]);

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        position: 'relative',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        ...(isFullscreen ? {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          borderRadius: 0
        } : {})
      }}
      id={id}
    >
      {/* Chart Header */}
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          p: 1,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography variant="h6">{config.title}</Typography>
        <Box>
          {/* Chart actions */}
          <Tooltip title="Refresh">
            <IconButton 
              size="small" 
              onClick={refreshChart}
              sx={{ 
                color: 'white', // Improve contrast
                '&:hover': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download">
            <IconButton 
              size="small" 
              onClick={downloadChart}
              sx={{ 
                color: 'white', // Improve contrast
                '&:hover': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              <DownloadIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
            <IconButton 
              size="small" 
              onClick={toggleFullscreen}
              sx={{ 
                color: 'white', // Improve contrast
                '&:hover': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Close">
            <IconButton 
              size="small" 
              onClick={onClose}
              sx={{ 
                color: 'white', // Improve contrast
                '&:hover': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      
      {/* Chart Content */}
      <Box 
        sx={{ 
          flexGrow: 1, 
          p: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          bgcolor: '#1e1e2f', // Darker background for better chart visibility
        }}
        // Add a direct click handler on the container as another fallback
        onClick={(e) => {
          console.log('Chart container click detected:', e);
        }}
      >
        {isLoading || isDataProcessing ? (
          <CircularProgress />
        ) : (
          <ReactECharts
            ref={chartRef}
            option={chartOptions}
            theme="financeDark"
            style={{ 
              height: '100%', 
              width: '100%',
              // Add outer border for better chart definition
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '4px'
            }}
            onEvents={{
              click: (params: any) => {
                console.log('Echarts component click detected:', params);
                handleChartClick(params);
              }
            }}
            notMerge={true}
            opts={{ 
              renderer: 'canvas',
              devicePixelRatio: window.devicePixelRatio
            }}
            // Add error handling for echarts events
            onChartReady={(instance) => {
              console.log('Chart instance ready');
            }}
            // Force disposal of old instance before creating new one
            shouldSetOption={(prevProps, currentProps) => {
              return true;
            }}
          />
        )}
      </Box>
    </Paper>
  );
};

export default Chart; 