import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AgGridReact } from 'ag-grid-react';
import {
  ModuleRegistry,
  type ColDef,
  type ICellRendererParams,
  type IServerSideDatasource,
  type IServerSideGetRowsParams,
} from 'ag-grid-community';
import { AllEnterpriseModule, LicenseManager } from 'ag-grid-enterprise';
import { enumLabel, type GroupKey } from '../../../api/employees';
import { currency } from '../format';
import type { AnalyticsFilters } from '../schema';
import { analyticsQueryOptions, groupPeopleQueryOptions } from '../queries';

// Enterprise modules power the Server-Side Row Model + row grouping. Registered
// once, before any grid renders.
ModuleRegistry.registerModules([AllEnterpriseModule]);

// Optional: drop a trial/production key in VITE_AG_GRID_LICENSE_KEY to remove
// the evaluation watermark. Without it the grid still works fully.
const licenseKey = import.meta.env?.VITE_AG_GRID_LICENSE_KEY as string | undefined;
if (licenseKey) LicenseManager.setLicenseKey(licenseKey);

const money: ColDef['valueFormatter'] = (params) =>
  params.value == null ? '' : currency(Number(params.value));

export interface GroupedEmployeesGridProps {
  groupBy: GroupKey;
  filters: AnalyticsFilters;
}

/**
 * Employees grouped by the selected dimension, using AG Grid's Server-Side Row
 * Model. The datasource adapts SSRM requests to the existing API (no server
 * changes): the top level (no group keys) comes from `/employee/analytics`;
 * expanding a group loads that group's people, a block at a time, from
 * `/employee/list` filtered by the group's value. Requests are cached/deduped
 * through TanStack Query's `fetchQuery`.
 *
 * The parent remounts this via `key` when the controls change, so each grouping
 * gets a fresh datasource.
 */
export function GroupedEmployeesGrid({ groupBy, filters }: GroupedEmployeesGridProps) {
  const queryClient = useQueryClient();

  const columnDefs = useMemo<ColDef[]>(
    () => [
      // The grouped dimension: hidden data column that drives SSRM grouping.
      { field: groupBy, rowGroup: true, hide: true },
      // Leaf (person) columns — blank on group rows.
      { field: 'job_title', headerName: 'Job title', minWidth: 180 },
      { field: 'salary', headerName: 'Salary', valueFormatter: money },
      // Group aggregate columns — blank on leaf rows.
      { field: 'avgSalary', headerName: 'Avg salary', valueFormatter: money },
      { field: 'minSalary', headerName: 'Min salary', valueFormatter: money },
      { field: 'maxSalary', headerName: 'Max salary', valueFormatter: money },
      { field: 'totalSalary', headerName: 'Total salary', valueFormatter: money },
    ],
    [groupBy],
  );

  const autoGroupColumnDef = useMemo<ColDef>(
    () => ({
      headerName: enumLabel(groupBy),
      minWidth: 240,
      field: 'fullName',
      cellRendererParams: {
        suppressCount: false,
        // Group rows show the (capitalized) group value; leaves show the person.
        // The group cell renderer ignores valueFormatter, so format here.
        innerRenderer: (params: ICellRendererParams) =>
          params.node.group
            ? enumLabel(String(params.value))
            : params.value == null
              ? ''
              : String(params.value),
      },
    }),
    [groupBy],
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({
      flex: 1,
      minWidth: 130,
      sortable: false,
      resizable: true,
      // Hide the per-column header menus.
      suppressHeaderMenuButton: true,
      suppressHeaderContextMenu: true,
    }),
    [],
  );

  const datasource = useMemo<IServerSideDatasource>(
    () => ({
      getRows: async (params: IServerSideGetRowsParams) => {
        const { request } = params;
        try {
          // Top level → analytics groups.
          if (request.groupKeys.length === 0) {
            const groups = await queryClient.fetchQuery(
              analyticsQueryOptions(groupBy, filters),
            );
            const rowData = groups.map((g) => ({
              [groupBy]: g.group,
              avgSalary: g.avgSalary,
              minSalary: g.minSalary,
              maxSalary: g.maxSalary,
              totalSalary: g.totalSalary,
            }));
            params.success({ rowData, rowCount: rowData.length });
            return;
          }

          // Expanded group → a page of that group's people from the list API.
          const groupValue = request.groupKeys[request.groupKeys.length - 1];
          const startRow = request.startRow ?? 0;
          const endRow = request.endRow ?? startRow + 20;
          const pageSize = Math.max(1, endRow - startRow);
          const page = Math.floor(startRow / pageSize) + 1;

          const list = await queryClient.fetchQuery(
            groupPeopleQueryOptions(groupBy, groupValue, filters, page, pageSize),
          );
          const rowData = list.items.map((e) => ({
            ...e,
            fullName: `${e.first_name} ${e.last_name}`,
          }));
          // A short block means we've reached the end; tell the grid the total.
          const lastRow =
            rowData.length < pageSize ? startRow + rowData.length : undefined;
          params.success({ rowData, rowCount: lastRow });
        } catch {
          params.fail();
        }
      },
    }),
    [groupBy, filters, queryClient],
  );

  return (
    <div style={{ height: 480, width: '100%' }}>
      <AgGridReact
        rowModelType="serverSide"
        serverSideDatasource={datasource}
        columnDefs={columnDefs}
        autoGroupColumnDef={autoGroupColumnDef}
        defaultColDef={defaultColDef}
        cacheBlockSize={20}
        suppressContextMenu
        animateRows
      />
    </div>
  );
}
