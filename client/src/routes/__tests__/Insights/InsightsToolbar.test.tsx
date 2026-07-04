import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InsightsToolbar } from '../../Insights/components/InsightsToolbar';

describe('InsightsToolbar', () => {
  it('emits validated group-by and filter selections', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(<InsightsToolbar onChange={onChange} />);

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith({ groupBy: 'department' });
    });

    await user.click(screen.getByRole('combobox', { name: 'Group by' }));
    await user.click(await screen.findByRole('option', { name: 'Country' }));

    await user.click(screen.getByRole('combobox', { name: 'Department' }));
    await user.click(await screen.findByRole('option', { name: 'Engineering' }));

    await user.click(screen.getByRole('combobox', { name: 'Country' }));
    await user.click(await screen.findByRole('option', { name: 'US' }));

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith({
        groupBy: 'country',
        department: 'engineering',
        country: 'us',
      });
    });
  });
});
