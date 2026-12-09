import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SeriesForm from './SeriesForm';

describe('SeriesForm', () => {
  it('blocks invalid submission and shows field-level validation messages', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SeriesForm submitLabel="Add Series" onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Add Series' }));

    expect(screen.getByText('Enter a series title.')).toBeInTheDocument();
    const latestYear = new Date().getFullYear() + 10;
    expect(screen.getByText(`Enter a whole year from 1900 to ${latestYear}.`)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
