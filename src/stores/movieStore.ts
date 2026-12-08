import { create } from 'zustand';
import { movieService, type MovieInput } from '../services/movieService';
import type { Movie } from '../types/movie';

type MovieStore = {
  movies: Movie[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadMovies: () => Promise<void>;
  addMovie: (input: MovieInput) => Promise<Movie>;
  updateMovie: (movieId: string, input: MovieInput) => Promise<void>;
  toggleMovieStatus: (movieId: string) => Promise<void>;
  deleteMovie: (movieId: string) => Promise<void>;
};

export const useMovieStore = create<MovieStore>((set, get) => ({
  movies: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  loadMovies: async () => {
    const current = get();
    if (current.hasLoaded || current.isLoading) return;

    set({ isLoading: true, error: null });
    try {
      const movies = await movieService.loadMovies();
      set({ movies, isLoading: false, hasLoaded: true });
    } catch (reason: unknown) {
      const message = reason instanceof Error ? reason.message : 'Could not load movies.';
      set({ isLoading: false, error: message });
    }
  },

  addMovie: async (input) => {
    const movie = await movieService.createMovie(input);
    set((state) => ({ movies: [movie, ...state.movies], error: null }));
    return movie;
  },

  updateMovie: async (movieId, input) => {
    const updatedMovie = await movieService.updateMovieById(movieId, input);
    set((state) => ({
      movies: state.movies.map((movie) => movie.id === movieId ? updatedMovie : movie),
      error: null,
    }));
  },

  toggleMovieStatus: async (movieId) => {
    const movie = get().movies.find((item) => item.id === movieId);
    if (!movie) throw new Error('That movie is no longer in your collection.');
    const status = movie.status === 'Watched' ? 'Watchlist' : 'Watched';
    const updatedMovie = await movieService.updateMovieById(movieId, { status });
    set((state) => ({
      movies: state.movies.map((item) => item.id === movieId ? updatedMovie : item),
      error: null,
    }));
  },

  deleteMovie: async (movieId) => {
    await movieService.deleteMovieById(movieId);
    set((state) => ({ movies: state.movies.filter((movie) => movie.id !== movieId), error: null }));
  },
}));
