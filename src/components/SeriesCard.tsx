import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getSeriesProgress } from '../services/seriesService';
import { useSeriesStore } from '../stores/seriesStore';
import type { SeriesWatchStatus, TVSeries } from '../types/series';
import MoviePoster from './MoviePoster';

function SeriesCard({ show }: { show: TVSeries }) {
  const setSeriesStatus = useSeriesStore((state) => state.setSeriesStatus);
  const deleteSeries = useSeriesStore((state) => state.deleteSeries);
  const [actionError, setActionError] = useState('');
  const progress = getSeriesProgress(show);

  async function handleStatusToggle() {
    const status: SeriesWatchStatus = show.status === 'Watched' ? 'Watchlist' : 'Watched';
    setActionError('');
    try {
      await setSeriesStatus(show.id, status);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not update series status.');
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete “${show.title}” from your series collection?`)) return;
    setActionError('');
    try {
      await deleteSeries(show.id);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not delete the series.');
    }
  }

  return (
    <article className="series-card" role="listitem">
      <Link className="series-card-link" to={`/series/${show.id}`} aria-label={`View details for ${show.title}`}>
        <MoviePoster className="series-poster" poster={show.poster} title={show.title} />
      </Link>
      <div className="series-card-copy">
        <h3><Link to={`/series/${show.id}`}>{show.title}</Link></h3>
        <p>{show.releaseYear} · {show.numberOfSeasons} {show.numberOfSeasons === 1 ? 'season' : 'seasons'}</p>
        <p className="series-card-progress">{progress.watched} / {progress.total} episodes · {progress.percent}%</p>
        <span className={`series-status${show.status === 'Watchlist' ? ' series-status-watchlist' : ''}`}>
          {show.status}
        </span>
        <div className="series-card-actions" role="group" aria-label={`${show.title} actions`}>
          <button type="button" onClick={() => void handleStatusToggle()}>
            Mark {show.status === 'Watched' ? 'Watchlist' : 'Watched'}
          </button>
          <Link to={`/series/${show.id}/edit`} aria-label={`Edit ${show.title}`}>Edit</Link>
          <button type="button" className="series-delete-button" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
        {actionError && <p className="form-error" role="alert">{actionError}</p>}
      </div>
    </article>
  );
}

export default SeriesCard;
