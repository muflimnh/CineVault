import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { useMovieStore } from '../stores/movieStore';
import { useSeriesStore } from '../stores/seriesStore';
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

function DashboardPage({
  collectionOnly = false,
  statusFilter = 'All',
}: {
  collectionOnly?: boolean;
  statusFilter?: Movie['status'] | 'All';
}) {
  const movies = useMovieStore((state) => state.movies);
  const isLoading = useMovieStore((state) => state.isLoading);
  const hasLoaded = useMovieStore((state) => state.hasLoaded);
  const error = useMovieStore((state) => state.error);
  const loadMovies = useMovieStore((state) => state.loadMovies);
  const series = useSeriesStore((state) => state.series);
  const seriesHasLoaded = useSeriesStore((state) => state.hasLoaded);
  const seriesError = useSeriesStore((state) => state.error);
  const loadSeries = useSeriesStore((state) => state.loadSeries);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<MovieFilter>('All Movies');

  useEffect(() => {
    void loadMovies();
    void loadSeries();
  }, [loadMovies, loadSeries]);

  const query = search.trim().toLocaleLowerCase();
  const visibleMovies = movies.filter((movie) => {
    const matchesStatus = statusFilter === 'All' || movie.status === statusFilter;
    return matchesStatus &&
      movie.title.toLocaleLowerCase().includes(query) &&
      matchesFilter(movie, activeFilter);
  });

  const stats = [
    ['Total Movies', movies.length],
    ['Watched Movies', movies.filter((movie) => movie.status === 'Watched').length],
    ['Movie Watchlist', movies.filter((movie) => movie.status === 'Watchlist').length],
    ['Total Series', seriesHasLoaded ? series.length : '…'],
    ['Watched Series', seriesHasLoaded ? series.filter((show) => show.status === 'Watched').length : '…'],
    ['Series Watchlist', seriesHasLoaded ? series.filter((show) => show.status === 'Watchlist').length : '…'],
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
            Your cinema, curated. Keep track of your Marvel movies, series and episode progress.
          </p>

          <div className="dashboard-stats" role="group" aria-label="Movie and series collection statistics">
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
            <Link to="/series/new">Add a Series</Link>
          </div>
          {seriesError && (
            <div className="series-page-message" role="status">
              <p>Series statistics are unavailable: {seriesError}</p>
              <button type="button" className="movie-filter" onClick={() => void loadSeries()}>Retry series data</button>
            </div>
          )}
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
          {!isLoading && !error && (
            <p className="collection-count" aria-live="polite">
              Showing {visibleMovies.length} of {movies.length} movies
            </p>
          )}
        </div>

        {collectionOnly && (
          <nav className="movie-status-tabs" aria-label="Movie status views">
            <Link to="/movies" aria-current={statusFilter === 'All' ? 'page' : undefined}>All Movies</Link>
            <Link to="/movies/watchlist" aria-current={statusFilter === 'Watchlist' ? 'page' : undefined}>Watchlist</Link>
            <Link to="/movies/watched" aria-current={statusFilter === 'Watched' ? 'page' : undefined}>Watched</Link>
          </nav>
        )}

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

        {isLoading || (!hasLoaded && !error) ? (
          <p role="status">Loading your movies…</p>
        ) : error ? (
          <div className="movie-details-message" role="alert">
            <p>{error}</p>
            <button type="button" className="movie-filter" onClick={() => void loadMovies()}>Try again</button>
          </div>
        ) : movies.length === 0 ? (
          <p>Your vault is empty. Add a movie to get started.</p>
        ) : visibleMovies.length === 0 ? (
          <div className="movie-details-message" role="status">
            <p>{statusFilter === 'All' ? 'No movies match your search and filter.' : `Your ${statusFilter.toLowerCase()} is empty.`}</p>
            <Link className="movie-empty-action" to="/movies/new">Add a Movie</Link>
          </div>
        ) : (
          <div className="movie-grid" role="list" aria-label="Movies">
            {visibleMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default DashboardPage;
