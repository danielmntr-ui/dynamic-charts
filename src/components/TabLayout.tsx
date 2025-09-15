import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Box, CircularProgress } from '@mui/material';

// Import types for type assertions since we have TypeScript errors with Lumino
type AnyWidget = any;
type AnyDockPanel = any;
type AnyCommandRegistry = any;
type AnyMessageLoop = any;

import { ChartConfig } from '../types';

// Unique ID generator for widgets
let nextId = 0;
const getNextId = () => `widget-${nextId++}`;

// Lumino Widget that wraps React content
class ReactWidget {
  private content: React.ReactNode;
  private contentDiv: HTMLDivElement;
  id: string;
  title: any = { label: '', closable: true };
  node: HTMLElement;
  
  constructor(title: string, content: React.ReactNode) {
    this.id = getNextId();
    this.content = content;
    this.title.label = title;
    this.title.closable = true;
    this.contentDiv = document.createElement('div');
    this.contentDiv.style.height = '100%';
    this.contentDiv.style.overflow = 'auto';
    this.node = document.createElement('div');
    this.node.appendChild(this.contentDiv);
  }

  onAfterAttach(): void {
    const root = createRoot(this.contentDiv);
    root.render(<React.StrictMode>{this.content}</React.StrictMode>);
  }

  onBeforeDetach(): void {
    // React 18+ handles cleanup automatically when the node is removed
  }
}

// Mock Lumino components until we resolve the import issues
const mockLuminoWidgets = {
  Widget: {
    attach: (widget: any, node: HTMLElement) => {
      node.appendChild(widget.node);
      if (widget.onAfterAttach) widget.onAfterAttach();
    },
    ResizeMessage: { UnknownSize: 'resize' }
  },
  DockPanel: class DockPanel {
    id: string = '';
    node: HTMLElement;
    widgets: ReactWidget[] = [];
    tabCloseRequested = { connect: (callback: any) => {} };
    
    constructor() {
      this.node = document.createElement('div');
      this.node.className = 'lm-DockPanel';
      this.node.id = 'main-dock-panel';
    }
    
    addWidget(widget: ReactWidget, options?: any): void {
      this.widgets.push(widget);
      const tabBar = document.createElement('div');
      tabBar.className = 'lm-TabBar';
      const tabContent = document.createElement('ul');
      tabContent.className = 'lm-TabBar-content';
      const tab = document.createElement('li');
      tab.className = 'lm-TabBar-tab';
      tab.textContent = widget.title.label;
      tabContent.appendChild(tab);
      tabBar.appendChild(tabContent);
      
      const widgetContainer = document.createElement('div');
      widgetContainer.className = 'lm-DockPanel-widget';
      widgetContainer.appendChild(widget.node);
      
      const panel = document.createElement('div');
      panel.appendChild(tabBar);
      panel.appendChild(widgetContainer);
      this.node.appendChild(panel);
      
      if (widget.onAfterAttach) widget.onAfterAttach();
    }
    
    dispose(): void {
      // Clean up code would go here
    }
  }
};

// Use mock Lumino objects
const Widget = mockLuminoWidgets.Widget;
const DockPanel = mockLuminoWidgets.DockPanel;
const CommandRegistry = class CommandRegistry {
  addCommand(id: string, options: any): void {}
  execute(id: string, args: any): void {}
};
const MessageLoop = {
  sendMessage: (widget: any, message: any): void => {}
};

interface TabLayoutProps {
  gridContent: React.ReactNode;
  charts: {
    config: ChartConfig;
    content: React.ReactNode;
  }[];
  onCloseChart: (id: string) => void;
}

const TabLayout: React.FC<TabLayoutProps> = ({ 
  gridContent, 
  charts, 
  onCloseChart 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dock, setDock] = useState<AnyDockPanel | null>(null);
  const [gridWidget, setGridWidget] = useState<AnyWidget | null>(null);
  const [chartWidgets, setChartWidgets] = useState<Map<string, AnyWidget>>(new Map());

  // Initialize layout
  useEffect(() => {
    if (!containerRef.current) return;

    // Clear any existing content
    while (containerRef.current.firstChild) {
      containerRef.current.removeChild(containerRef.current.firstChild);
    }

    // Create the dock panel
    const dockPanel = new DockPanel();
    dockPanel.id = 'main-dock-panel';
    
    // Create the grid widget
    const grid = new ReactWidget('Data Grid', gridContent);
    grid.id = 'grid-widget';
    setGridWidget(grid);

    // Add the grid widget to the dock panel
    dockPanel.addWidget(grid);
    
    // Add the dock panel to the DOM
    Widget.attach(dockPanel, containerRef.current);
    
    // Set up command registry and handlers
    const commands = new CommandRegistry();
    
    // Command to close a tab
    commands.addCommand('close-tab', {
      execute: (args: any) => {
        const { id } = args;
        if (id && id !== 'grid-widget') {
          onCloseChart(id);
        }
      }
    });
    
    // Save the dock panel reference
    setDock(dockPanel);
    setIsLoading(false);
    
    // Clean up on component unmount
    return () => {
      dockPanel.dispose();
    };
  }, [gridContent, onCloseChart]);

  // Handle changes to charts array
  useEffect(() => {
    if (!dock || !gridWidget) return;

    // Find charts that need to be added
    charts.forEach(chart => {
      if (!chartWidgets.has(chart.config.id)) {
        // Create new widget for this chart
        const chartTitle = chart.config.title || `${chart.config.type} Chart`;
        const widget = new ReactWidget(chartTitle, chart.content);
        widget.id = chart.config.id;
        
        // Add to dock panel in the top area
        dock.addWidget(widget, { mode: 'split-top', ref: gridWidget });
        
        // Add to tracked widgets
        setChartWidgets(prev => {
          const updated = new Map(prev);
          updated.set(chart.config.id, widget);
          return updated;
        });
      }
    });
    
    // Find widgets that need to be removed (chart was closed)
    const chartIds = new Set(charts.map(c => c.config.id));
    chartWidgets.forEach((widget, id) => {
      if (!chartIds.has(id)) {
        // In a full implementation, we'd call widget.dispose()
        // For now, we'll just update our state
        setChartWidgets(prev => {
          const updated = new Map(prev);
          updated.delete(id);
          return updated;
        });
      }
    });
  }, [charts, dock, gridWidget, chartWidgets]);

  return (
    <Box 
      ref={containerRef} 
      sx={{ 
        height: '100%', 
        width: '100%',
        bgcolor: 'background.default' 
      }}
    >
      {isLoading && (
        <Box 
          sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
          }}
        >
          <CircularProgress />
        </Box>
      )}
    </Box>
  );
};

export default TabLayout; 