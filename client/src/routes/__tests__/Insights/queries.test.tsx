import { api } from '../../../api/client';
import {
  analyticsQueryOptions,
  groupPeopleQueryOptions,
} from '../../Insights/queries';

jest.mock('../../../api/client', () => ({
  api: {
    GET: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('Insights query adapters', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('converts group-by and filters into the analytics API query', async () => {
    mockApi.GET.mockResolvedValueOnce({
      data: [
        {
          groupKey: 'country',
          group: 'india',
          avgSalary: 100,
          minSalary: 80,
          maxSalary: 120,
          totalSalary: 300,
        },
      ],
      error: undefined,
    } as never);

    const options = analyticsQueryOptions('country', {
      department: 'engineering',
    });
    const groups = await options.queryFn();

    expect(groups).toHaveLength(1);
    expect(mockApi.GET).toHaveBeenCalledWith(
      '/employee/analytics',
      expect.objectContaining({
        params: expect.objectContaining({
          query: expect.objectContaining({
            groupKey: 'country',
            department: 'engineering',
          }),
        }),
      }),
    );
  });

  it('converts expanded group pagination into pagewise list API calls', async () => {
    mockApi.GET.mockResolvedValue({
      data: {
        page: 1,
        pageSize: 20,
        items: [],
      },
      error: undefined,
    } as never);

    await groupPeopleQueryOptions(
      'department',
      'engineering',
      { country: 'india' },
      1,
      20,
    ).queryFn();
    await groupPeopleQueryOptions(
      'department',
      'engineering',
      { country: 'india' },
      2,
      20,
    ).queryFn();

    expect(mockApi.GET).toHaveBeenNthCalledWith(
      1,
      '/employee/list',
      expect.objectContaining({
        params: expect.objectContaining({
          query: expect.objectContaining({
            page: 1,
            pageSize: 20,
            department: 'engineering',
            country: 'india',
          }),
        }),
      }),
    );
    expect(mockApi.GET).toHaveBeenNthCalledWith(
      2,
      '/employee/list',
      expect.objectContaining({
        params: expect.objectContaining({
          query: expect.objectContaining({
            page: 2,
            pageSize: 20,
            department: 'engineering',
            country: 'india',
          }),
        }),
      }),
    );
  });
});
