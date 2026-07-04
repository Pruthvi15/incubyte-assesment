import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '../../../api/client';
import type { components } from '../../../api/schema';
import { SalariesPage } from '../../Salaries/SalariesPage';

jest.mock('../../../api/client', () => ({
  api: {
    GET: jest.fn(),
    POST: jest.fn(),
    PUT: jest.fn(),
    DELETE: jest.fn(),
  },
}));

type Employee = components['schemas']['Employee'];
type Department = components['schemas']['Department'];
type Country = components['schemas']['Country'];
type ListEmployeesQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
  department?: Department;
  country?: Country;
};

const mockApi = api as jest.Mocked<typeof api>;

const departments: Department[] = ['engineering', 'finance'];
const countries: Country[] = ['india', 'us'];

const employees: Employee[] = Array.from({ length: 25 }, (_, index) => {
  const n = index + 1;
  const department = departments[index % departments.length];
  return {
    userId: `emp-${n}`,
    first_name: `Employee${String(n).padStart(2, '0')}`,
    last_name: 'User',
    department,
    country: countries[index % countries.length],
    salary: 70000 + n,
    job_title: department === 'engineering' ? 'Engineer' : 'Analyst',
  };
});

function installEmployeeListMock() {
  mockApi.GET.mockImplementation(async (path, options) => {
    if (path !== '/employee/list') {
      return { data: undefined, error: { message: 'Unexpected path' } } as never;
    }

    const query = (options?.params?.query ?? {}) as ListEmployeesQuery;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const search = query.search?.toLowerCase();

    const filtered = employees.filter((employee) => {
      const haystack = `${employee.first_name} ${employee.last_name} ${employee.job_title}`.toLowerCase();
      return (
        (!search || haystack.includes(search)) &&
        (!query.department || employee.department === query.department) &&
        (!query.country || employee.country === query.country)
      );
    });

    const start = (page - 1) * pageSize;
    return {
      data: {
        page,
        pageSize,
        items: filtered.slice(start, start + pageSize),
      },
      error: undefined,
    } as never;
  });
}

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

describe('SalariesPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    installEmployeeListMock();
  });

  it('renders the first employee page and fetches the next page on demand', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<SalariesPage />);

    expect(await screen.findByText('Employee01 User')).toBeInTheDocument();
    expect(screen.getByText('Employee20 User')).toBeInTheDocument();
    expect(screen.queryByText('Employee21 User')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Load more' }));

    expect(await screen.findByText('Employee21 User')).toBeInTheDocument();
    expect(screen.getByText('25 employees — end of list')).toBeInTheDocument();
    expect(mockApi.GET).toHaveBeenCalledWith(
      '/employee/list',
      expect.objectContaining({
        params: expect.objectContaining({
          query: expect.objectContaining({ page: 2, pageSize: 20 }),
        }),
      }),
    );
  });

  it('validates and applies the search input to the list query', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<SalariesPage />);

    await screen.findByText('Employee01 User');
    await user.type(screen.getByLabelText('Search'), 'Employee05');

    await waitFor(() => {
      expect(mockApi.GET).toHaveBeenCalledWith(
        '/employee/list',
        expect.objectContaining({
          params: expect.objectContaining({
            query: expect.objectContaining({ search: 'Employee05' }),
          }),
        }),
      );
    });

    expect(await screen.findByText('Employee05 User')).toBeInTheDocument();
    expect(screen.queryByText('Employee01 User')).not.toBeInTheDocument();
  });

  it('applies department and country filters to the list query', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<SalariesPage />);

    await screen.findByText('Employee01 User');

    await user.click(screen.getByRole('combobox', { name: 'Department' }));
    await user.click(await screen.findByRole('option', { name: 'Engineering' }));

    await user.click(screen.getByRole('combobox', { name: 'Country' }));
    await user.click(await screen.findByRole('option', { name: 'India' }));

    await waitFor(() => {
      expect(mockApi.GET).toHaveBeenCalledWith(
        '/employee/list',
        expect.objectContaining({
          params: expect.objectContaining({
            query: expect.objectContaining({
              department: 'engineering',
              country: 'india',
            }),
          }),
        }),
      );
    });

    expect(screen.getAllByText('engineering')).toHaveLength(13);
    expect(screen.queryByText('Employee02 User')).not.toBeInTheDocument();
  });
});
