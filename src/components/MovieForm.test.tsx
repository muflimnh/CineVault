import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MovieForm from './MovieForm';

describe('MovieForm', () => {
  it('blocks submission and explains missing required fields', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<MovieForm submitLabel="Add Movie" onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Add Movie' }));

    expect(screen.getByText('Enter a movie title.')).toBeInTheDocument();
    const latestYear = new Date().getFullYear() + 10;
    expect(screen.getByText(`Enter a whole year from 1888 to ${latestYear}.`)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
