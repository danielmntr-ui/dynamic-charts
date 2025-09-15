import React, { useState } from 'react';
import { Box, Tab, Tabs, Paper, IconButton } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { ChartConfig } from '../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      style={{ height: '100%', overflow: 'auto' }}
      {...other}
    >
      {value === index && (
        <Box sx={{ height: '100%' }}>
          {children}
        </Box>
      )}
    </div>
  );
}

interface SimpleTabLayoutProps {
  gridContent: React.ReactNode;
  charts: {
    config: ChartConfig;
    content: React.ReactNode;
  }[];
  onCloseChart: (id: string) => void;
}

const SimpleTabLayout: React.FC<SimpleTabLayoutProps> = ({
  gridContent,
  charts,
  onCloseChart
}) => {
  const [topTabValue, setTopTabValue] = useState(0);
  const [bottomTabValue, setBottomTabValue] = useState(0);

  const handleTopTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTopTabValue(newValue);
  };

  const handleBottomTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setBottomTabValue(newValue);
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%', 
      overflow: 'hidden',
      bgcolor: '#000000',
      '& .MuiTabs-root': {
        minHeight: '32px',
        bgcolor: '#000000',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        '& .MuiTab-root': {
          minHeight: '32px',
          padding: '6px 16px',
          fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.02em',
          color: '#B3B3B3',
          '&.Mui-selected': {
            color: '#FF8F00',
          },
        },
        '& .MuiTabs-indicator': {
          backgroundColor: '#FF8F00',
          height: '2px',
        },
      },
      '& .tab-panel': {
        padding: 0,
        height: 'calc(100% - 32px)',
      },
    }}>
      {/* Top section - Charts */}
      {charts.length > 0 && (
        <Box sx={{ 
          height: '50%', 
          display: 'flex', 
          flexDirection: 'column',
          overflow: 'hidden',
          borderBottom: 1,
          borderColor: 'divider'
        }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Tabs 
              value={topTabValue} 
              onChange={handleTopTabChange}
              variant="scrollable"
              scrollButtons="auto"
            >
              {charts.map((chart, index) => (
                <Tab 
                  key={chart.config.id} 
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <span>{chart.config.title}</span>
                      <IconButton 
                        size="small" 
                        sx={{ ml: 1, p: 0.5 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloseChart(chart.config.id);
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  }
                  id={`tab-${index}`}
                  aria-controls={`tabpanel-${index}`}
                />
              ))}
            </Tabs>
          </Box>
          
          {charts.map((chart, index) => (
            <TabPanel key={chart.config.id} value={topTabValue} index={index}>
              {chart.content}
            </TabPanel>
          ))}
        </Box>
      )}

      {/* Bottom section - Grid */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <Box sx={{ 
          borderBottom: 1, 
          borderColor: 'divider', 
          bgcolor: 'background.paper' 
        }}>
          <Tabs 
            value={bottomTabValue} 
            onChange={handleBottomTabChange}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab 
              label="Data Grid" 
              id="tab-grid"
              aria-controls="tabpanel-grid"
            />
          </Tabs>
        </Box>
        
        <TabPanel value={bottomTabValue} index={0}>
          {gridContent}
        </TabPanel>
      </Box>
    </Box>
  );
};

export default SimpleTabLayout; 