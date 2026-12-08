import type { Movie } from '../types/movie';

export type MovieInput = Omit<Movie, 'id' | 'dateAdded'>;

const STORAGE_KEY = 'cinevault.movies.v1';

function isMovie(value: unknown): value is Movie {
  if (typeof value !== 'object' || value === null) return false;

  const movie = value as Record<string, unknown>;
  return (
    typeof movie.id === 'string' &&
    typeof movie.title === 'string' &&
    typeof movie.year === 'number' &&
    typeof movie.genre === 'string' &&
    typeof movie.director === 'string' &&
    typeof movie.description === 'string' &&
    typeof movie.poster === 'string' &&
    (typeof movie.rating === 'number' || movie.rating === null) &&
    (movie.status === 'Watchlist' || movie.status === 'Watched') &&
    typeof movie.dateAdded === 'string'
  );
}

function isMovieList(value: unknown): value is Movie[] {
  return Array.isArray(value) && value.every(isMovie);
}

function readSavedMovies(): Movie[] | null {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === null) return null;

  const parsed: unknown = JSON.parse(saved);
  if (!isMovieList(parsed)) {
    throw new Error('Saved movie data is invalid. Clear CineVault movie data and reload.');
  }

  const ids = new Set(parsed.map((movie) => movie.id));
  if (ids.size !== parsed.length) {
    throw new Error('Saved movie data contains duplicate IDs. Clear CineVault movie data and reload.');
  }

  return parsed;
}

function saveMovies(movies: Movie[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
}

function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `movie-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createRecord(input: MovieInput): Movie {
  return {
    ...input,
    id: createId(),
    dateAdded: new Date().toISOString().slice(0, 10),
  };
}

function preventDuplicateTitle(movies: Movie[], input: MovieInput, exceptId?: string): void {
  const normalizedTitle = input.title.trim().toLocaleLowerCase();
  const duplicate = movies.some((movie) =>
    movie.id !== exceptId &&
    movie.year === input.year &&
    movie.title.trim().toLocaleLowerCase() === normalizedTitle,
  );
  if (duplicate) throw new Error('A movie with this title and release year is already in your collection.');
}

export const movieService = {
  async loadMovies(): Promise<Movie[]> {
    const savedMovies = readSavedMovies();
    if (savedMovies) return savedMovies;

    const response = await fetch('./data/movies.json');
    if (!response.ok) throw new Error('Could not load the movie collection.');

    const data: unknown = await response.json();
    if (!isMovieList(data)) throw new Error('The movie dataset has an unexpected format.');

    saveMovies(data);
    return data;
  },

  addMovie(movies: Movie[], input: MovieInput): Movie[] {
    preventDuplicateTitle(movies, input);
    const updatedMovies = [createRecord(input), ...movies];
    saveMovies(updatedMovies);
    return updatedMovies;
  },

  updateMovie(movies: Movie[], movieId: string, input: Partial<MovieInput>): Movie[] {
    const existingMovie = movies.find((movie) => movie.id === movieId);
    if (!existingMovie) throw new Error('That movie is no longer in your collection.');
    preventDuplicateTitle(movies, { ...existingMovie, ...input }, movieId);

    const updatedMovies = movies.map((movie) =>
      movie.id === movieId ? { ...movie, ...input } : movie,
    );
    saveMovies(updatedMovies);
    return updatedMovies;
  },

  setMovieStatus(movies: Movie[], movieId: string, status: Movie['status']): Movie[] {
    return movieService.updateMovie(movies, movieId, { status });
  },

  deleteMovie(movies: Movie[], movieId: string): Movie[] {
    const updatedMovies = movies.filter((movie) => movie.id !== movieId);
    if (updatedMovies.length === movies.length) {
      throw new Error('That movie is no longer in your collection.');
    }

    saveMovies(updatedMovies);
    return updatedMovies;
  },
};
