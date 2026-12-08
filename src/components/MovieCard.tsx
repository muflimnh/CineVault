import { useState } from 'react';
import { Link } from 'react-router-dom';
import MoviePoster from './MoviePoster';
import { useMovieStore } from '../stores/movieStore';
import type { Movie } from '../types/movie';

function MovieCard({ movie }: { movie: Movie }) {
  const toggleMovieStatus = useMovieStore((state) => state.toggleMovieStatus);
  const deleteMovie = useMovieStore((state) => state.deleteMovie);
  const [actionError, setActionError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleStatusToggle() {
    setActionError('');
    setIsSaving(true);
    try {
      await toggleMovieStatus(movie.id);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not update status.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(`Delete “${movie.title}” from your collection?`);
    if (!confirmed) return;

    setActionError('');
    setIsSaving(true);
    try {
      await deleteMovie(movie.id);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not delete the movie.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="movie-card">
      <Link
        className="movie-card-poster-link"
        to={`/movies/${movie.id}`}
        aria-label={`View details for ${movie.title}`}
      >
        <MoviePoster poster={movie.poster} title={movie.title} />
      </Link>
      <div className="movie-card-copy">
        <h3><Link to={`/movies/${movie.id}`}>{movie.title}</Link></h3>
        <p>{movie.year} · {movie.genre}</p>
        <p
          className="movie-rating"
          aria-label={movie.rating === null ? 'Not rated' : `Rating ${movie.rating} out of 10`}
        >
          {movie.rating === null ? 'Not rated' : `★ ${movie.rating.toFixed(1)}`}
        </p>
        <span className={`movie-status movie-status-${movie.status.toLowerCase()}`}>
          {movie.status}
        </span>
        <div className="movie-card-actions" aria-label={`${movie.title} actions`}>
          <button type="button" disabled={isSaving} onClick={() => void handleStatusToggle()}>
            Mark {movie.status === 'Watched' ? 'Watchlist' : 'Watched'}
          </button>
          <Link to={`/movies/${movie.id}/edit`} aria-label={`Edit ${movie.title}`}>
            Edit
          </Link>
          <button className="movie-delete-button" type="button" disabled={isSaving} onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
      </div>
    </article>
  );
}

export default MovieCard;
