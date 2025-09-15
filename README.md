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

Reusable React component that lets users configure and render ECharts-based visualizations from plain JavaScript data.

- Input: `data` (array of objects) and optional `columns` (array of strings)
- UI: A simple "Create Chart" flow with a settings modal
- Output: Renders any number of charts below the control bar

## Installation

```bash
npm install dynamic-charts
# peer deps (expected to exist in the host app)
npm install echarts echarts-for-react @mui/material @mui/icons-material @emotion/react @emotion/styled react react-dom
```

Recommended versions:
- echarts: ^5.x
- echarts-for-react: ^3.x
- @mui/material: ^6.x

## Usage

```tsx
import React from 'react';
import { DynamicCharts } from 'dynamic-charts';

const data = [
  { id: 10, name: 'abc', value: 12, category: 'A', date: '2024-01-01' },
  { id: 11, name: 'xyz', value: 18, category: 'B', date: '2024-01-02' },
];

export default function Page() {
  return (
    <div style={{ height: '100vh' }}>
      <DynamicCharts data={data} />
    </div>
  );
}
```

Optionally specify columns (if you want to limit or order fields):
```tsx
<DynamicCharts data={data} columns={["name","value","category","date"]} />
```

## API

```ts
<DynamicCharts
  data: Array<Record<string, any>>
  columns?: string[]
  onChartCreate?: (config: ChartConfig) => void
/>
```

Notes:
- If `columns` is not provided, the component infers fields from the first object in `data`.
- Multiple charts can be created; each chart can be closed individually.

## Build and Publish

The repo is set up with tsup for bundling ESM + CJS and generating types.

```bash
npm run build
npm publish --access public
```

Peer dependencies expected from host app:
- react, react-dom
- echarts, echarts-for-react
- @mui/material, @mui/icons-material, @emotion/react, @emotion/styled

No ag-grid or drag-and-drop dependency required.
