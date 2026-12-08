import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import type { Movie } from '../types/movie';

function MovieDetailsPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const [movies, setMovies] = useState<Movie[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setMovies(null);
    setLoading(true);
    setError('');

    fetch('./data/movies.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load the movie collection.');
        return response.json() as Promise<Movie[]>;
      })
      .then(setMovies)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name !== 'AbortError') {
          setError(reason.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [movieId]);

  const movie = movies?.find((item) => item.id === movieId);

  return (
    <section className="movie-details-page" aria-labelledby="movie-details-heading">
      <Link className="movie-back-link" to="/movies">
        <span aria-hidden="true">←</span> Back to Movies
      </Link>

      {loading ? (
        <p className="movie-details-message" role="status">
          Loading movie details…
        </p>
      ) : error ? (
        <div className="movie-details-message" role="alert">
          <h2 id="movie-details-heading">Movie details unavailable</h2>
          <p>{error}</p>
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
