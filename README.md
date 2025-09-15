# Data Analytics Application

A powerful data analytics application built with React, TypeScript, AG Grid, and Apache ECharts that enables users to visualize and analyze large datasets.

## Features

- **AG Grid Integration**: Efficiently handles large datasets (20k+ records) with sorting, filtering, and selection capabilities
- **Dynamic Chart Creation**: Create various chart types from grid data using Apache ECharts
- **Chart Configuration**: Comprehensive settings for customizing charts
- **Dark Mode UI**: Professional, finance/banking aesthetic with a modern dark theme
- **Performance Optimized**: Fast rendering and data processing for large datasets

## Chart Types Supported

- Bar Charts
- Line Charts
- Pie Charts
- Scatter Plots
- Candlestick Charts
- Radar Charts
- Heatmaps
- Treemaps
- Sunburst Charts
- Boxplots
- Sankey Diagrams
- And more...

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn

### Installation

1. Clone the repository:
```
git clone <repository-url>
cd data-analytics-app
```

2. Install dependencies:
```
npm install
```
or
```
yarn install
```

3. Start the development server:
```
npm start
```
or
```
yarn start
```

## Usage

1. Upon loading, the application displays a grid with financial data
2. Right-click anywhere on the grid to open the context menu
3. Select a chart type to create
4. Configure the chart settings in the modal that appears
5. The chart will be created in the top half of the screen with the grid below
6. Use the chart controls to download, refresh, or expand the chart

## Tech Stack

- **React 19**: Modern UI library
- **TypeScript**: Type-safe code
- **Material UI**: Component library for professional UI
- **AG Grid**: Advanced data grid component with 
- **Apache ECharts**: Powerful charting library
- **Echarts-for-React**: React wrapper for ECharts

## Project Structure

- `/src/components`: React components
- `/src/styles`: Theme and styling
- `/src/types`: TypeScript type definitions
- `/src/data`: Data generation and management
- `/src/utils`: Utility functions
- `/src/hooks`: Custom React hooks

## Performance Considerations

The application is optimized to handle large datasets:

- Virtualization in AG Grid for smooth scrolling with large data
- Pagination to limit rendered rows
- Efficient chart generation with data processing
- Optimized rendering with React's useMemo and useCallback

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- AG Grid for their excellent data grid component
- Apache ECharts for the powerful visualization library
- The React team for the amazing framework

# dynamic-charts

Reusable React wrapper that augments any AgGridReact instance with a chart toolbar and a modal to build ECharts visualizations from grid data/selection.

## Installation

```bash
npm install dynamic-charts
# peer deps (expected to exist in the host app)
npm install ag-grid-community ag-grid-react echarts echarts-for-react @mui/material @mui/icons-material @emotion/react @emotion/styled react react-dom
```

Recommended versions:
- ag-grid-community/ag-grid-react: ^31.x
- echarts: ^5.x
- echarts-for-react: ^3.x
- @mui/material: ^6.x

## Usage

```tsx
import React, { useMemo } from 'react';
import { DynamicCharts } from 'dynamic-charts';
import { AgGridReact } from 'ag-grid-react';

const MyPage = ({ rowData }) => {
  const columnDefs = useMemo(() => Object.keys(rowData[0] || {}).map(f => ({ field: f })), [rowData]);

  return (
    <div style={{ height: '100vh' }}>
      <DynamicCharts>
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          rowSelection="multiple"
          pagination
          paginationPageSize={100}
        />
      </DynamicCharts>
    </div>
  );
};
```

- Click the toolbar button to open the chart menu.
- Select a chart type; configure fields in the modal.
- Create as many charts as you like; they render below the grid.

## API

```ts
<DynamicCharts
  // children: ReactElement (AgGridReact)
  chartTypes?: ("bar"|"line"|"pie"|"scatter"|"candlestick"|"radar"|"heatmap"|"treemap")[];
  onChartCreate?: (config: ChartConfig) => void;
/>
```

Notes:
- DynamicCharts inspects the wrapped AgGridReact via `onGridReady` and uses GridApi methods to extract rows/columns.
- Selection-aware: if rows are selected, charts can be created from selection.

## Build and Publish

Update `package.json` fields for a library:
- name: "dynamic-charts"
- version: "0.1.0"
- private: false
- main/module/types
- peerDependencies for ag-grid, echarts, react, mui
- exports: "./dist/index.js"

Build with your bundler of choice (Rollup or TS build). For CRA, consider `tsup` or `rollup` in a separate package.

Example with tsup:
```bash
npm install -D tsup
```

`tsup.config.ts` (example):
```ts
import { defineConfig } from 'tsup'
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm','cjs'],
  dts: true,
  external: [
    'react','react-dom','ag-grid-react','ag-grid-community','echarts','echarts-for-react','@mui/material','@mui/icons-material','@emotion/react','@emotion/styled'
  ],
  sourcemap: true,
  clean: true,
  treeshake: true,
})
```

Then:
```bash
npm run build # tsup build
npm publish --access public
```

## Peer Dependencies

The library expects these to be provided by the host app:
- react, react-dom
- ag-grid-community, ag-grid-react
- echarts, echarts-for-react
- @mui/material, @mui/icons-material, @emotion/react, @emotion/styled

No drag-and-drop dependency required.
