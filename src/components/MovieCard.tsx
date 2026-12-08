import { useState } from 'react';
import { Link } from 'react-router-dom';
import MoviePoster from './MoviePoster';
import { useMovieStore } from '../stores/movieStore';
import type { Movie } from '../types/movie';

function MovieCard({ movie }: { movie: Movie }) {
  const toggleMovieStatus = useMovieStore((state) => state.toggleMovieStatus);
  const deleteMovie = useMovieStore((state) => state.deleteMovie);
  const [actionError, setActionError] = useState('');

  function handleStatusToggle() {
    setActionError('');
    try {
      toggleMovieStatus(movie.id);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not update status.');
    }
  }

  function handleDelete() {
    const confirmed = window.confirm(`Delete “${movie.title}” from your collection?`);
    if (!confirmed) return;

    setActionError('');
    try {
      deleteMovie(movie.id);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not delete the movie.');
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
        <div className="movie-card-actions" aria-label={`${movie.title} actions`}>
          <button type="button" onClick={handleStatusToggle}>
            Mark {movie.status === 'Watched' ? 'Watchlist' : 'Watched'}
          </button>
          <Link to={`/movies/${movie.id}/edit`} aria-label={`Edit ${movie.title}`}>
            Edit
          </Link>
          <button className="movie-delete-button" type="button" onClick={handleDelete}>
            Delete
          </button>
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
      </div>
    </article>
  );
}

export default MovieCard;
