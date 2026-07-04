import { render, screen, within } from '@testing-library/react';
import type { Group } from '../../../api/employees';
import { SalaryStatsLineChart } from '../../Insights/components/SalaryStatsLineChart';
import { TotalSalaryBarChart } from '../../Insights/components/TotalSalaryBarChart';

jest.mock('recharts', () => {
  interface MockChartProps {
    children?: React.ReactNode;
    data?: unknown;
    dataKey?: string;
    name?: string;
  }

  const passthrough =
    (testId: string) =>
    ({ children, data, dataKey, name }: MockChartProps) => (
      <div
        data-testid={testId}
        data-data={data ? JSON.stringify(data) : undefined}
        data-data-key={dataKey}
        data-name={name}
      >
        {children}
      </div>
    );

  return {
    Bar: passthrough('bar'),
    BarChart: passthrough('bar-chart'),
    CartesianGrid: passthrough('cartesian-grid'),
    Legend: passthrough('legend'),
    Line: passthrough('line'),
    LineChart: passthrough('line-chart'),
    ResponsiveContainer: passthrough('responsive-container'),
    Tooltip: passthrough('tooltip'),
    XAxis: passthrough('x-axis'),
    YAxis: passthrough('y-axis'),
  };
});

const groups: Group[] = [
  {
    groupKey: 'department',
    group: 'engineering',
    avgSalary: 120000,
    minSalary: 90000,
    maxSalary: 180000,
    totalSalary: 360000,
  },
  {
    groupKey: 'department',
    group: 'hr',
    avgSalary: 80000,
    minSalary: 60000,
    maxSalary: 100000,
    totalSalary: 160000,
  },
];

describe('Insights chart components', () => {
  it('maps analytics groups into total salary bar data', () => {
    render(<TotalSalaryBarChart groups={groups} />);

    const chartData = JSON.parse(
      screen.getByTestId('bar-chart').getAttribute('data-data') ?? '[]',
    );

    expect(chartData).toEqual([
      { label: 'Engineering', total: 360000 },
      { label: 'HR', total: 160000 },
    ]);
    expect(screen.getByTestId('bar')).toHaveAttribute('data-name', 'Total salary');
    expect(screen.getByTestId('bar')).toHaveAttribute('data-data-key', 'total');
  });

  it('maps analytics groups into min, avg and max line series', () => {
    render(<SalaryStatsLineChart groups={groups} />);

    const chartData = JSON.parse(
      screen.getByTestId('line-chart').getAttribute('data-data') ?? '[]',
    );
    const lines = within(screen.getByTestId('line-chart')).getAllByTestId('line');

    expect(chartData).toEqual([
      { label: 'Engineering', min: 90000, avg: 120000, max: 180000 },
      { label: 'HR', min: 60000, avg: 80000, max: 100000 },
    ]);
    expect(lines.map((line) => line.getAttribute('data-name'))).toEqual([
      'Min',
      'Avg',
      'Max',
    ]);
    expect(lines.map((line) => line.getAttribute('data-data-key'))).toEqual([
      'min',
      'avg',
      'max',
    ]);
  });
});
