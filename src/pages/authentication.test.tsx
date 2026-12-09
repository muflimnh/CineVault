import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import AuthPage from './AuthPage';
import { useAuthStore } from '../stores/authStore';
import { useMovieStore } from '../stores/movieStore';
import { useSeriesStore } from '../stores/seriesStore';

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function resetAppStores(): void {
  useAuthStore.setState({ session: null });
  useAuthStore.persist.clearStorage();
  useMovieStore.setState({ movies: [], isLoading: false, hasLoaded: false, error: null });
  useSeriesStore.setState({ series: [], isLoading: false, hasLoaded: false, error: null });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
}

describe('CineVault authentication', () => {
  beforeEach(() => resetAppStores());

  it('starts a demo session after valid login details are submitted', async () => {
    const user = userEvent.setup();
    renderApp('/login');

    await user.type(screen.getByLabelText('Email address'), 'movie.fan@example.com');
    await user.type(screen.getByLabelText('Password'), 'demo-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Welcome to CineVault' })).toBeInTheDocument();
    expect(useAuthStore.getState().session).toEqual({
      user: { fullName: 'Movie Fan', email: 'movie.fan@example.com' },
      token: 'cinevault-demo-token',
    });
  });

  it('clears the session and returns to Login after logout', async () => {
    const user = userEvent.setup();
    useAuthStore.getState().startSession({ fullName: 'Morgan Lee', email: 'morgan@example.com' });
    renderApp('/dashboard');

    await user.click(screen.getByRole('button', { name: 'Log out Morgan Lee' }));

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(useAuthStore.getState().session).toBeNull();
  });

  it('redirects unauthenticated visitors away from protected movie routes', async () => {
    renderApp('/movies');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'My Movies' })).not.toBeInTheDocument();
  });

  it('shows registration validation when passwords do not match', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AuthPage mode="register" />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Full name'), 'Taylor Example');
    await user.type(screen.getByLabelText('Email address'), 'taylor@example.com');
    await user.type(screen.getByLabelText('Password'), 'password-one');
    await user.type(screen.getByLabelText('Confirm password'), 'password-two');
    await user.click(screen.getByRole('button', { name: 'Create demo profile' }));

    expect(screen.getByText('The passwords do not match.')).toBeInTheDocument();
    expect(useAuthStore.getState().session).toBeNull();
  });
});
