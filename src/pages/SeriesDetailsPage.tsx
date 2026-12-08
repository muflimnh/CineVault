import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import type { TVSeries } from '../types/series';

function SeriesDetailsPage() {
  const { seriesId } = useParams<{ seriesId: string }>();
  const [series, setSeries] = useState<TVSeries[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setSeries(null);
    setLoading(true);
    setError('');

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
  }, [seriesId]);

  const show = series?.find((item) => item.id === seriesId);

  return (
    <section className="movie-details-page" aria-labelledby="series-details-heading">
      <Link className="movie-back-link" to="/series">
        <span aria-hidden="true">←</span> Back to Marvel Series
      </Link>

      {loading ? (
        <p className="series-page-message" role="status">Loading series details…</p>
      ) : error ? (
        <div className="series-page-message" role="alert">
          <h2 id="series-details-heading">Series details unavailable</h2>
          <p>{error}</p>
        </div>
      ) : !show ? (
        <div className="series-page-message" role="status">
          <p className="eyebrow">CINEVAULT SERIES COLLECTION</p>
          <h2 id="series-details-heading">Series not found</h2>
          <p>There is no series in your collection with that ID.</p>
        </div>
      ) : (
        <article className="series-details-card">
          <MoviePoster
            className="series-detail-poster"
            poster={show.poster}
            title={show.title}
            loading="eager"
          />
          <div className="series-detail-copy">
            <p className="eyebrow">CINEVAULT SERIES DETAILS</p>
            <h2 id="series-details-heading">{show.title}</h2>
            <p className="movie-detail-subtitle">
              {show.releaseYear} <span aria-hidden="true">·</span> {show.numberOfSeasons} {show.numberOfSeasons === 1 ? 'season' : 'seasons'}
            </p>
            <div className="series-detail-description">
              <h3>Overview</h3>
              <p>{show.description}</p>
            </div>
            <dl className="movie-detail-metadata">
              <div>
                <dt>Seasons</dt>
                <dd>{show.numberOfSeasons}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className={`series-status${show.status === 'Watchlist' ? ' series-status-watchlist' : ''}`}>
                    {show.status}
                  </span>
                </dd>
              </div>
            </dl>
            <section className="series-seasons" aria-labelledby="seasons-heading">
              <h3 id="seasons-heading">Seasons</h3>
              {show.seasons.map((season) => (
                <article className="series-season-row" key={season.seasonNumber}>
                  <MoviePoster
                    className="series-season-poster"
                    poster={season.poster ?? show.poster}
                    title={`${show.title}, Season ${season.seasonNumber}`}
                  />
                  <div className="series-season-copy">
                    <p>Season {season.seasonNumber} · {season.releaseYear}</p>
                    <span className={`series-status${season.status === 'Watchlist' ? ' series-status-watchlist' : ''}`}>
                      {season.status}
                    </span>
                  </div>
                </article>
              ))}
            </section>
          </div>
        </article>
      )}
    </section>
  );
}

export default SeriesDetailsPage;
