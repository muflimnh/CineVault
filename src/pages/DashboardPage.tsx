import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import type { Movie } from '../types/movie';

const movieFilters = [
  'All Movies',
  'Avengers',
  'Spider-Man',
  'Iron Man',
  'Captain America',
  'Thor',
  'Doctor Strange',
  'Guardians of the Galaxy',
  'Other MCU Movies',
] as const;

type MovieFilter = (typeof movieFilters)[number];

function matchesFilter(movie: Movie, filter: MovieFilter): boolean {
  if (filter === 'All Movies') return true;
  if (filter === 'Other MCU Movies') {
    return !movieFilters.slice(1, -1).some((franchise) =>
      movie.title.includes(franchise),
    );
  }

  return movie.title.includes(filter);
}

function DashboardPage({ collectionOnly = false }: { collectionOnly?: boolean }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<MovieFilter>('All Movies');

  useEffect(() => {
    const controller = new AbortController();

    fetch('./data/movies.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load your movies.');
        return response.json() as Promise<Movie[]>;
      })
      .then(setMovies)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name !== 'AbortError') {
          setError(reason.message);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  const query = search.trim().toLocaleLowerCase();
  const visibleMovies = movies.filter((movie) =>
    movie.title.toLocaleLowerCase().includes(query) &&
    matchesFilter(movie, activeFilter),
  );

  const stats = [
    ['Total Movies', movies.length],
    ['Watched', movies.filter((movie) => movie.status === 'Watched').length],
    ['Watchlist', movies.filter((movie) => movie.status === 'Watchlist').length],
  ];

  return (
    <section
      className={`dashboard${collectionOnly ? ' dashboard-collection' : ''}`}
      aria-labelledby={collectionOnly ? 'movies-page-title' : 'dashboard-title'}
    >
      {!collectionOnly && (
        <>
          <p className="eyebrow">YOUR PERSONAL MOVIE SPACE</p>
          <h2 id="dashboard-title">
            Welcome to <span>CineVault</span>
          </h2>
          <p className="dashboard-intro">
            Your cinema, curated. Explore your Marvel Cinematic Universe collection.
          </p>

          <div className="dashboard-stats" aria-label="Movie statistics">
            {stats.map(([label, value]) => (
              <article className="stat-card" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>

          <div className="dashboard-actions">
            <Link to="/movies">Explore My Movies</Link>
            <Link to="/movies/new">Add a Movie</Link>
          </div>
        </>
      )}

      <section
        className="recent-movies"
        aria-labelledby={collectionOnly ? 'movies-page-title' : 'collection-title'}
      >
        <div className="collection-heading">
          <div>
            <p className="eyebrow">THE MARVEL CINEMATIC UNIVERSE</p>
            {collectionOnly ? (
              <h2 id="movies-page-title" className="collection-title">
                My Movies
              </h2>
            ) : (
              <h3 id="collection-title" className="collection-title">
                Your Movie Collection
              </h3>
            )}
          </div>
          {!loading && !error && (
            <p className="collection-count" aria-live="polite">
              Showing {visibleMovies.length} of {movies.length} movies
            </p>
          )}
        </div>

        <div className="movie-controls">
          <label className="movie-search-label" htmlFor="movie-search">
            Search by movie title
          </label>
          <input
            id="movie-search"
            className="movie-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search movies…"
          />

          <div className="movie-filters" role="group" aria-label="Filter movies">
            {movieFilters.map((filter) => (
              <button
                className={`movie-filter${activeFilter === filter ? ' is-active' : ''}`}
                type="button"
                aria-pressed={activeFilter === filter}
                key={filter}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p role="status">Loading your movies…</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : movies.length === 0 ? (
          <p>Your vault is empty. Add a movie to get started.</p>
        ) : visibleMovies.length === 0 ? (
          <p role="status">No movies match your search and filter.</p>
        ) : (
          <div className="movie-grid" aria-label="Movies">
            {visibleMovies.map((movie) => (
              <article className="movie-card" key={movie.id}>
                <Link
                  className="movie-card-link"
                  to={`/movies/${movie.id}`}
                  aria-label={`View details for ${movie.title}`}
                >
                  <MoviePoster poster={movie.poster} title={movie.title} />
                  <div className="movie-card-copy">
                    <h4>{movie.title}</h4>
                    <p>{movie.year} · {movie.genre}</p>
                    <p
                      className="movie-rating"
                      aria-label={movie.rating === null
                        ? 'Not rated'
                        : `Rating ${movie.rating} out of 10`}
                    >
                      {movie.rating === null
                        ? 'Not rated'
                        : `★ ${movie.rating.toFixed(1)}`}
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default DashboardPage;
