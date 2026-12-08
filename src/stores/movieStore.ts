import { create } from 'zustand';
import { movieService, type MovieInput } from '../services/movieService';
import type { Movie } from '../types/movie';

type MovieStore = {
  movies: Movie[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadMovies: () => Promise<void>;
  addMovie: (input: MovieInput) => Movie;
  updateMovie: (movieId: string, input: MovieInput) => void;
  toggleMovieStatus: (movieId: string) => void;
  deleteMovie: (movieId: string) => void;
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

  addMovie: (input) => {
    const movies = movieService.addMovie(get().movies, input);
    set({ movies });
    return movies[0];
  },

  updateMovie: (movieId, input) => {
    const movies = movieService.updateMovie(get().movies, movieId, input);
    set({ movies });
  },

  toggleMovieStatus: (movieId) => {
    const movie = get().movies.find((item) => item.id === movieId);
    if (!movie) throw new Error('That movie is no longer in your collection.');
    const status = movie.status === 'Watched' ? 'Watchlist' : 'Watched';
    const movies = movieService.setMovieStatus(get().movies, movieId, status);
    set({ movies });
  },

  deleteMovie: (movieId) => {
    const movies = movieService.deleteMovie(get().movies, movieId);
    set({ movies });
  },
}));
