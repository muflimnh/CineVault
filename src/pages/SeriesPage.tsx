import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import type { TVSeries } from '../types/series';

function SeriesPage() {
  const [series, setSeries] = useState<TVSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    fetch('./data/series.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Could not load the Marvel series collection.');
        return response.json() as Promise<TVSeries[]>;
      })
      .then(setSeries)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name !== 'AbortError') {
          setError(reason.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="series-page" aria-labelledby="series-heading">
      <p className="eyebrow">MARVEL TELEVISION</p>
      <h2 id="series-heading">Marvel Series</h2>
      <p className="series-intro">
        Explore the stories that expand the Marvel Cinematic Universe beyond the big screen.
      </p>

      {loading ? (
        <p className="series-page-message" role="status">Loading Marvel series…</p>
      ) : error ? (
        <p className="series-page-message" role="alert">{error}</p>
      ) : series.length === 0 ? (
        <p className="series-page-message">There are no series in this collection yet.</p>
      ) : (
        <div className="series-grid" aria-label="Marvel series collection">
          {series.map((show) => (
            <article className="series-card" key={show.id}>
              <Link
                className="series-card-link"
                to={`/series/${show.id}`}
                aria-label={`View details for ${show.title}`}
              >
                <MoviePoster
                  className="series-poster"
                  poster={show.poster}
                  title={show.title}
                />
                <div className="series-card-copy">
                  <h3>{show.title}</h3>
                  <p>{show.releaseYear} · {show.numberOfSeasons} {show.numberOfSeasons === 1 ? 'season' : 'seasons'}</p>
                  <span className={`series-status${show.status === 'Watchlist' ? ' series-status-watchlist' : ''}`}>
                    {show.status}
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default SeriesPage;
