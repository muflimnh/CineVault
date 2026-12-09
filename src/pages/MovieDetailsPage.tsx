import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import { useMovieStore } from '../stores/movieStore';

function MovieDetailsPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const movies = useMovieStore((state) => state.movies);
  const isLoading = useMovieStore((state) => state.isLoading);
  const hasLoaded = useMovieStore((state) => state.hasLoaded);
  const error = useMovieStore((state) => state.error);
  const loadMovies = useMovieStore((state) => state.loadMovies);
  const toggleMovieStatus = useMovieStore((state) => state.toggleMovieStatus);
  const deleteMovie = useMovieStore((state) => state.deleteMovie);
  const [actionError, setActionError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    void loadMovies();
  }, [loadMovies]);

  const movie = movies.find((item) => item.id === movieId);

  async function handleDelete() {
    if (!movieId || !window.confirm(`Delete “${movie?.title ?? 'this movie'}” from your collection?`)) return;
    setActionError('');
    setIsSaving(true);
    try {
      await deleteMovie(movieId);
      navigate('/movies');
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not delete the movie.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusToggle() {
    if (!movieId) return;
    setActionError('');
    setIsSaving(true);
    try {
      await toggleMovieStatus(movieId);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not update movie status.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="movie-details-page" aria-labelledby="movie-details-heading">
      <Link className="movie-back-link" to="/movies">
        <span aria-hidden="true">←</span> Back to Movies
      </Link>

      {isLoading || (!hasLoaded && !error) ? (
        <p className="movie-details-message" role="status">
          Loading movie details…
        </p>
      ) : error ? (
        <div className="movie-details-message" role="alert">
          <h2 id="movie-details-heading">Movie details unavailable</h2>
          <p>{error}</p>
          <button type="button" className="movie-filter" onClick={() => void loadMovies()}>Try again</button>
        </div>
      ) : !movie ? (
        <div className="movie-details-message" role="status">
          <p className="eyebrow">CINEVAULT COLLECTION</p>
          <h2 id="movie-details-heading">Movie not found</h2>
          <p>There is no movie in your collection with that ID.</p>
        </div>
      ) : (
        <article className="movie-details-card">
          <MoviePoster
            className="movie-detail-poster"
            poster={movie.poster}
            title={movie.title}
            loading="eager"
          />
          <div className="movie-detail-copy">
            <p className="eyebrow">CINEVAULT MOVIE DETAILS</p>
            <h2 id="movie-details-heading">{movie.title}</h2>
            <p className="movie-detail-subtitle">
              {movie.year} <span aria-hidden="true">·</span> {movie.genre}
            </p>
            <dl className="movie-detail-metadata">
              <div>
                <dt>Director</dt>
                <dd>{movie.director}</dd>
              </div>
              <div>
                <dt>Rating</dt>
                <dd>
                  {movie.rating === null
                    ? 'Not rated'
                    : `${movie.rating.toFixed(1)} / 10`}
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className={`movie-status movie-status-${movie.status.toLowerCase()}`}>
                    {movie.status}
                  </span>
                </dd>
              </div>
            </dl>
            <div className="movie-detail-actions" role="group" aria-label={`${movie.title} actions`}>
              <button type="button" disabled={isSaving} onClick={() => void handleStatusToggle()}>
                Mark {movie.status === 'Watched' ? 'Watchlist' : 'Watched'}
              </button>
              <Link to={`/movies/${movie.id}/edit`}>Edit movie</Link>
              <button className="movie-delete-button" type="button" disabled={isSaving} onClick={() => void handleDelete()}>
                Delete movie
              </button>
            </div>
            {actionError && <p className="form-error" role="alert">{actionError}</p>}
            <div className="movie-detail-description">
              <h3>Synopsis</h3>
              <p>{movie.description}</p>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}

export default MovieDetailsPage;
