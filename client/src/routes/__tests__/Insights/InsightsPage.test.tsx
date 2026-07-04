import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InsightsPage } from '../../Insights/InsightsPage';
import { useAnalytics } from '../../Insights/queries';

jest.mock('../../Insights/queries', () => ({
  useAnalytics: jest.fn(),
}));

jest.mock('../../Insights/components/TotalSalaryBarChart', () => ({
  TotalSalaryBarChart: ({ groups }: { groups: unknown[] }) => (
    <div data-testid="total-chart">total:{groups.length}</div>
  ),
}));

jest.mock('../../Insights/components/SalaryStatsLineChart', () => ({
  SalaryStatsLineChart: ({ groups }: { groups: unknown[] }) => (
    <div data-testid="stats-chart">stats:{groups.length}</div>
  ),
}));

jest.mock('../../Insights/components/GroupedEmployeesGrid', () => ({
  GroupedEmployeesGrid: ({
    groupBy,
    filters,
  }: {
    groupBy: string;
    filters: { department?: string; country?: string };
  }) => (
    <div data-testid="grouped-grid">
      {groupBy}|{filters.department ?? 'all-departments'}|
      {filters.country ?? 'all-countries'}
    </div>
  ),
}));

const mockUseAnalytics = useAnalytics as jest.MockedFunction<typeof useAnalytics>;
const analyticsResult = (
  overrides: Partial<ReturnType<typeof useAnalytics>>,
): ReturnType<typeof useAnalytics> => overrides as unknown as ReturnType<typeof useAnalytics>;

describe('InsightsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAnalytics.mockReturnValue(analyticsResult({
      data: [
        {
          groupKey: 'department',
          group: 'engineering',
          avgSalary: 120000,
          minSalary: 90000,
          maxSalary: 180000,
          totalSalary: 360000,
        },
      ],
      isLoading: false,
      isError: false,
    }));
  });

  it('renders analytics charts and grid with the default department grouping', async () => {
    render(<InsightsPage />);

    expect(screen.getByRole('heading', { name: 'Insights' })).toBeInTheDocument();
    expect(screen.getByTestId('total-chart')).toHaveTextContent('total:1');
    expect(screen.getByTestId('stats-chart')).toHaveTextContent('stats:1');
    expect(screen.getByTestId('grouped-grid')).toHaveTextContent(
      'department|all-departments|all-countries',
    );

    await waitFor(() => {
      expect(mockUseAnalytics).toHaveBeenCalledWith('department', {
        department: undefined,
        country: undefined,
      });
    });
  });

  it('updates analytics and grid controls when group-by and filters change', async () => {
    const user = userEvent.setup();
    render(<InsightsPage />);

    await user.click(screen.getByRole('combobox', { name: 'Group by' }));
    await user.click(await screen.findByRole('option', { name: 'Country' }));

    await user.click(screen.getByRole('combobox', { name: 'Department' }));
    await user.click(await screen.findByRole('option', { name: 'Engineering' }));

    await waitFor(() => {
      expect(screen.getByTestId('grouped-grid')).toHaveTextContent(
        'country|engineering|all-countries',
      );
      expect(mockUseAnalytics).toHaveBeenLastCalledWith('country', {
        department: 'engineering',
        country: undefined,
      });
    });
  });

  it('shows the no-data chart state when analytics returns no groups', () => {
    mockUseAnalytics.mockReturnValue(analyticsResult({
      data: [],
      isLoading: false,
      isError: false,
    }));

    render(<InsightsPage />);

    expect(screen.getAllByText('No data for these filters.')).toHaveLength(2);
  });
});
