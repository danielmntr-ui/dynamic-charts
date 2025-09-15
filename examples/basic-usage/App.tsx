import React, { useMemo } from 'react';
import { DynamicCharts } from '../../src';
import { AgGridReact } from 'ag-grid-react';

const rows = [
  { sector: 'Technology', revenue: 120, expenses: 80, date: '2024-01-01' },
  { sector: 'Finance', revenue: 90, expenses: 60, date: '2024-01-02' },
  { sector: 'Healthcare', revenue: 110, expenses: 70, date: '2024-01-03' },
];

const App: React.FC = () => {
  const columnDefs = useMemo(() => Object.keys(rows[0] || {}).map(field => ({ field })), []);

  return (
    <div style={{ height: '100vh' }}>
      <DynamicCharts>
        <AgGridReact
          rowData={rows}
          columnDefs={columnDefs}
          rowSelection="multiple"
          pagination
          paginationPageSize={50}
        />
      </DynamicCharts>
    </div>
  );
};

export default App;
