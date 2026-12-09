import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SeriesCard from '../components/SeriesCard';
import { useSeriesStore } from '../stores/seriesStore';
import type { SeriesWatchStatus } from '../types/series';

const statusFilters = ['All Series', 'Watched', 'Watchlist'] as const;
type StatusFilter = (typeof statusFilters)[number];

function SeriesPage() {
  const series = useSeriesStore((state) => state.series);
  const loading = useSeriesStore((state) => state.isLoading);
  const hasLoaded = useSeriesStore((state) => state.hasLoaded);
  const error = useSeriesStore((state) => state.error);
  const loadSeries = useSeriesStore((state) => state.loadSeries);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('All Series');

  useEffect(() => {
    void loadSeries();
  }, [loadSeries]);

  const visibleSeries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return series.filter((show) =>
      show.title.toLocaleLowerCase().includes(query) &&
      (filter === 'All Series' || show.status === filter as SeriesWatchStatus),
    );
  }, [filter, search, series]);

  return (
    <section className="series-page" aria-labelledby="series-heading">
      <p className="eyebrow">MARVEL TELEVISION</p>
      <div className="series-heading-row">
        <div>
          <h2 id="series-heading">Marvel Series</h2>
          <p className="series-intro">
            Track every season and episode in the stories that expand the MCU beyond the big screen.
          </p>
        </div>
        <Link className="series-add-link" to="/series/new">Add a Series</Link>
      </div>

      <div className="series-controls">
        <label className="movie-search-label" htmlFor="series-search">Search by series title</label>
        <input
          id="series-search"
          className="movie-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search series…"
        />
        <div className="movie-filters" role="group" aria-label="Filter series by status">
          {statusFilters.map((status) => (
            <button
              className={`movie-filter${filter === status ? ' is-active' : ''}`}
              type="button"
              aria-pressed={filter === status}
              key={status}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading || (!hasLoaded && !error) ? (
        <p className="series-page-message" role="status">Loading Marvel series…</p>
      ) : error ? (
        <div className="series-page-message" role="alert">
          <p>{error}</p>
          <button type="button" className="movie-filter" onClick={() => void loadSeries()}>Try again</button>
        </div>
      ) : series.length === 0 ? (
        <div className="series-page-message">
          <p>Your series collection is empty.</p>
          <Link className="series-add-link" to="/series/new">Add a Series</Link>
        </div>
      ) : visibleSeries.length === 0 ? (
        <p className="series-page-message" role="status">No series match your search and filter.</p>
      ) : (
        <>
          <p className="collection-count" aria-live="polite">Showing {visibleSeries.length} of {series.length} series</p>
          <div className="series-grid" role="list" aria-label="Marvel series collection">
            {visibleSeries.map((show) => <SeriesCard key={show.id} show={show} />)}
          </div>
        </>
      )}
    </section>
  );
}

export default SeriesPage;
