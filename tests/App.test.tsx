import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/components/App/App';
import { fetchMovies } from '../src/services/movieService';
import type { Movie } from '../src/types/movie';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockReturnValue({ matches: false }),
});

vi.mock('../src/services/movieService', () => ({ fetchMovies: vi.fn() }));

const movie: Movie = {
  id: 1,
  title: 'Batman',
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
  overview: 'A movie about Gotham.',
  release_date: '1966-07-30',
  vote_average: 6.4,
};

describe('Movie search', () => {
  beforeEach(() => {
    vi.mocked(fetchMovies).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  async function search(query: string) {
    const user = userEvent.setup();
    await user.type(
      screen.getByRole('textbox', { name: 'Search movies' }),
      query,
    );
    await user.click(screen.getByRole('button', { name: 'Search' }));
    return user;
  }

  it('validates an empty query', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(
      await screen.findByText('Please enter your search query.'),
    ).toBeTruthy();
    expect(fetchMovies).not.toHaveBeenCalled();
  });

  it('shows loading, results and a dismissible modal', async () => {
    let resolveMovies!: (movies: Movie[]) => void;
    vi.mocked(fetchMovies).mockReturnValue(
      new Promise((resolve) => {
        resolveMovies = resolve;
      }),
    );
    render(<App />);
    const user = await search('Batman');
    expect(screen.getByText('Loading movies, please wait...')).toBeTruthy();
    await act(async () => resolveMovies([movie]));
    const card = await screen.findByRole('button', {
      name: 'View details for Batman',
    });
    await user.click(card);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByText('A movie about Gotham.')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(card);
  });

  it('clears previous results and reports an empty response', async () => {
    vi.mocked(fetchMovies)
      .mockResolvedValueOnce([movie])
      .mockResolvedValueOnce([]);
    render(<App />);
    await search('Batman');
    await screen.findByRole('button', { name: 'View details for Batman' });
    await search('No such movie');
    expect(
      await screen.findByText('No movies found for your request.'),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'View details for Batman' }),
    ).toBeNull();
  });

  it('shows an error when the request fails', async () => {
    vi.mocked(fetchMovies).mockRejectedValueOnce(new Error('Request failed'));
    render(<App />);
    await search('Batman');
    expect(
      await screen.findByText('There was an error, please try again...'),
    ).toBeTruthy();
  });

  it('closes the modal using the button and backdrop', async () => {
    vi.mocked(fetchMovies).mockResolvedValue([movie]);
    render(<App />);
    const user = await search('Batman');
    const card = await screen.findByRole('button', {
      name: 'View details for Batman',
    });
    await user.click(card);
    await user.click(screen.getByRole('button', { name: 'Close modal' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(card);
    await user.click(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
