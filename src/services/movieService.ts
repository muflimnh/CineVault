import type { Movie } from '../types/movie';

export type MovieInput = Omit<Movie, 'id' | 'dateAdded'>;

const STORAGE_KEY = 'cinevault.movies.v1';
const API_DELAY_MS = 150;

function waitForApi(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, API_DELAY_MS));
}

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
  let saved: string | null;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error('CineVault could not read saved movie data from this browser. Check your browser storage settings and try again.');
  }

  if (saved === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error('Saved movie data is invalid or corrupted. Restore valid data or clear CineVault’s saved movie data to continue.');
  }

  if (!isMovieList(parsed)) {
    throw new Error('Saved movie data is invalid or corrupted. Restore valid data or clear CineVault’s saved movie data to continue.');
  }

  const ids = new Set(parsed.map((movie) => movie.id));
  if (ids.size !== parsed.length) {
    throw new Error('Saved movie data contains duplicate IDs. Restore valid data or clear CineVault’s saved movie data to continue.');
  }

  return parsed;
}

function saveMovies(movies: Movie[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
  } catch {
    throw new Error('CineVault could not save your movie changes in this browser. Check available storage and browser settings, then try again.');
  }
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
    await waitForApi();
    const savedMovies = readSavedMovies();
    if (savedMovies) return savedMovies;

    let response: Response;
    try {
      response = await fetch('./data/movies.json');
    } catch {
      throw new Error('Could not connect to the movie dataset. Check your connection and try again.');
    }
    if (!response.ok) throw new Error('Could not load the movie collection.');

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      throw new Error('The movie dataset could not be read. Check that movies.json contains valid JSON.');
    }
    if (!isMovieList(data)) throw new Error('The movie dataset has an unexpected format.');

    saveMovies(data);
    return data;
  },

  async getMovieById(movieId: string): Promise<Movie | null> {
    const movies = await movieService.loadMovies();
    return movies.find((movie) => movie.id === movieId) ?? null;
  },

  async createMovie(input: MovieInput): Promise<Movie> {
    const movies = await movieService.loadMovies();
    const updatedMovies = movieService.addMovie(movies, input);
    return updatedMovies[0];
  },

  async updateMovieById(movieId: string, input: Partial<MovieInput>): Promise<Movie> {
    const movies = await movieService.loadMovies();
    const updatedMovies = movieService.updateMovie(movies, movieId, input);
    const updatedMovie = updatedMovies.find((movie) => movie.id === movieId);
    if (!updatedMovie) throw new Error('That movie is no longer in your collection.');
    return updatedMovie;
  },

  async deleteMovieById(movieId: string): Promise<void> {
    const movies = await movieService.loadMovies();
    movieService.deleteMovie(movies, movieId);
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
