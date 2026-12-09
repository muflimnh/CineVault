import { beforeEach, describe, expect, it, vi } from 'vitest';
import { movieService, type MovieInput } from './movieService';
import type { Movie } from '../types/movie';

const STORAGE_KEY = 'cinevault.movies.v1';

const existingMovie: Movie = {
  id: 'iron-man-2008',
  title: 'Iron Man',
  year: 2008,
  genre: 'Action, Science Fiction',
  director: 'Jon Favreau',
  description: 'A weapons manufacturer builds an armored suit.',
  poster: '/images/iron-man.jpg',
  rating: 7.9,
  status: 'Watched',
  dateAdded: '2026-01-01',
};

const newMovie: MovieInput = {
  title: 'The Avengers',
  year: 2012,
  genre: 'Action, Science Fiction',
  director: 'Joss Whedon',
  description: 'Earth’s mightiest heroes unite.',
  poster: '/images/avengers.jpg',
  rating: 8,
  status: 'Watchlist',
};

function seedMovies(movies: Movie[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

describe('movieService CRUD', () => {
  beforeEach(() => {
    seedMovies([existingMovie]);
    vi.stubGlobal('fetch', vi.fn());
  });

  it('loads and stores the initial movie collection from its JSON source', async () => {
    window.localStorage.removeItem(STORAGE_KEY);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [existingMovie],
    }));

    const collection = await movieService.loadMovies();

    expect(collection).toEqual([existingMovie]);
    expect(fetch).toHaveBeenCalledWith('./data/movies.json');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([existingMovie]);
  });

  it('adds a movie and persists it in the browser demo store', async () => {
    const created = await movieService.createMovie(newMovie);
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]') as Movie[];

    expect(created.title).toBe('The Avengers');
    expect(created.id).not.toBe(existingMovie.id);
    expect(saved).toHaveLength(2);
    expect(saved[0]).toMatchObject({ title: 'The Avengers', status: 'Watchlist' });
  });

  it('rejects a duplicate title and release year', async () => {
    await expect(movieService.createMovie({ ...newMovie, title: ' iron man ', year: 2008 }))
      .rejects.toThrow('A movie with this title and release year is already in your collection.');

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]') as Movie[];
    expect(saved).toHaveLength(1);
  });

  it('updates an existing movie while preserving its ID and date added', async () => {
    const updated = await movieService.updateMovieById(existingMovie.id, {
      title: 'Iron Man: Updated',
      status: 'Watchlist',
    });

    expect(updated).toMatchObject({
      id: existingMovie.id,
      title: 'Iron Man: Updated',
      dateAdded: existingMovie.dateAdded,
      status: 'Watchlist',
    });
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]') as Movie[];
    expect(saved[0]).toEqual(updated);
  });

  it('deletes an existing movie and persists the removal', async () => {
    await movieService.deleteMovieById(existingMovie.id);

    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('[]');
  });
});
