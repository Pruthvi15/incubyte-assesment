import { useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ModuleRegistry,
  type ColDef,
} from 'ag-grid-community';

// AG Grid v33+ requires modules to be registered once before any grid renders.
ModuleRegistry.registerModules([AllCommunityModule]);

interface EmployeeRow {
  id: number;
  name: string;
  department: string;
  title: string;
  salary: number;
}

// Placeholder rows — replace with API-driven, server-side filtered data later.
const rows: EmployeeRow[] = [
  { id: 1, name: 'Ada Lovelace', department: 'Engineering', title: 'Staff Engineer', salary: 152000 },
  { id: 2, name: 'Grace Hopper', department: 'Engineering', title: 'Principal', salary: 168000 },
  { id: 3, name: 'Alan Turing', department: 'Engineering', title: 'Senior Engineer', salary: 134000 },
  { id: 4, name: 'Katherine Johnson', department: 'Sales', title: 'Account Exec', salary: 98000 },
  { id: 5, name: 'Margaret Hamilton', department: 'Support', title: 'Lead', salary: 76000 },
];

/** Employee/salary data grid (AG Grid) — sortable & filterable. */
export function EmployeesGrid() {
  const columnDefs = useMemo<ColDef<EmployeeRow>[]>(
    () => [
      { field: 'name', headerName: 'Employee', flex: 2 },
      { field: 'department', flex: 1 },
      { field: 'title', flex: 2 },
      {
        field: 'salary',
        flex: 1,
        valueFormatter: (p) => (p.value != null ? `$${Number(p.value).toLocaleString()}` : ''),
      },
    ],
    [],
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({ sortable: true, filter: true, resizable: true }),
    [],
  );

  return (
    <div style={{ height: 320, width: '100%' }}>
      <AgGridReact<EmployeeRow>
        rowData={rows}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
      />
    </div>
  );
}
