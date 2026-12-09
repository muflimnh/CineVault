import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import {
  getNextUnwatchedEpisode,
  getSeasonProgress,
  getSeriesProgress,
} from '../services/seriesService';
import { useSeriesStore } from '../stores/seriesStore';
import type { SeriesWatchStatus } from '../types/series';

function SeriesDetailsPage() {
  const { seriesId } = useParams<{ seriesId: string }>();
  const navigate = useNavigate();
  const series = useSeriesStore((state) => state.series);
  const loading = useSeriesStore((state) => state.isLoading);
  const hasLoaded = useSeriesStore((state) => state.hasLoaded);
  const error = useSeriesStore((state) => state.error);
  const loadSeries = useSeriesStore((state) => state.loadSeries);
  const setEpisodeWatched = useSeriesStore((state) => state.setEpisodeWatched);
  const setSeriesStatus = useSeriesStore((state) => state.setSeriesStatus);
  const deleteSeries = useSeriesStore((state) => state.deleteSeries);
  const [actionError, setActionError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void loadSeries();
  }, [loadSeries]);

  const show = series.find((item) => item.id === seriesId);
  const progress = show ? getSeriesProgress(show) : null;
  const nextEpisode = show ? getNextUnwatchedEpisode(show) : null;

  async function handleEpisodeToggle(seasonNumber: number, episodeNumber: number, watched: boolean) {
    if (!seriesId) return;
    setActionError('');
    setSaving(true);
    try {
      await setEpisodeWatched(seriesId, seasonNumber, episodeNumber, watched);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not update episode progress.');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusToggle() {
    if (!seriesId || !show) return;
    setActionError('');
    setSaving(true);
    const nextStatus: SeriesWatchStatus = show.status === 'Watched' ? 'Watchlist' : 'Watched';
    try {
      await setSeriesStatus(seriesId, nextStatus);
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not update series status.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!seriesId || !show || !window.confirm(`Delete “${show.title}” and its episode progress?`)) return;
    try {
      await deleteSeries(seriesId);
      navigate('/series');
    } catch (reason: unknown) {
      setActionError(reason instanceof Error ? reason.message : 'Could not delete the series.');
    }
  }

  function handleContinue() {
    if (!nextEpisode) return;
    const target = document.getElementById(`season-${nextEpisode.seasonNumber}-episode-${nextEpisode.episodeNumber}`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target?.focus({ preventScroll: true });
  }

  return (
    <section className="movie-details-page" aria-labelledby="series-details-heading">
      <Link className="movie-back-link" to="/series">
        <span aria-hidden="true">←</span> Back to Marvel Series
      </Link>

      {loading || (!hasLoaded && !error) ? (
        <p className="series-page-message" role="status">Loading series details…</p>
      ) : error ? (
        <div className="series-page-message" role="alert">
          <h2 id="series-details-heading">Series details unavailable</h2>
          <p>{error}</p>
          <button type="button" className="movie-filter" onClick={() => void loadSeries()}>Try again</button>
        </div>
      ) : !show || !progress ? (
        <div className="series-page-message" role="status">
          <p className="eyebrow">CINEVAULT SERIES COLLECTION</p>
          <h2 id="series-details-heading">Series not found</h2>
          <p>There is no series in your collection with that ID.</p>
        </div>
      ) : (
        <article className="series-details-card">
          <MoviePoster className="series-detail-poster" poster={show.poster} title={show.title} loading="eager" />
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

            <section className="series-progress" aria-labelledby="series-progress-heading">
              <div className="series-progress-heading">
                <h3 id="series-progress-heading">Series progress</h3>
                <span>{progress.watched} of {progress.total} episodes · {progress.percent}%</span>
              </div>
              <progress value={progress.watched} max={Math.max(progress.total, 1)} aria-label={`${show.title} viewing progress`} />
              {nextEpisode ? (
                <button className="series-continue-link" type="button" onClick={handleContinue}>
                  Continue from Season {nextEpisode.seasonNumber}, Episode {nextEpisode.episodeNumber}
                </button>
              ) : (
                <p className="series-complete-message">You have watched every episode.</p>
              )}
            </section>

            <div className="series-detail-actions" role="group" aria-label={`${show.title} actions`}>
              <button type="button" disabled={saving} onClick={() => void handleStatusToggle()}>
                Mark all {show.status === 'Watched' ? 'Watchlist' : 'Watched'}
              </button>
              <Link to={`/series/${show.id}/edit`}>Edit Series</Link>
              <button type="button" className="series-delete-button" onClick={() => void handleDelete()}>
                Delete Series
              </button>
            </div>
            {actionError && <p className="form-error" role="alert">{actionError}</p>}

            <section className="series-seasons" aria-labelledby="seasons-heading">
              <h3 id="seasons-heading">Seasons and Episodes</h3>
              {show.seasons.map((season) => {
                const seasonProgress = getSeasonProgress(season);
                return (
                  <article className="series-season-panel" key={season.seasonNumber}>
                    <div className="series-season-heading">
                      <div>
                        <h4>Season {season.seasonNumber}</h4>
                        <p>{season.releaseYear} · {seasonProgress.watched} / {seasonProgress.total} episodes watched</p>
                      </div>
                      <span className={`series-status${season.status === 'Watchlist' ? ' series-status-watchlist' : ''}`}>
                        {season.status}
                      </span>
                    </div>
                    <progress value={seasonProgress.watched} max={Math.max(seasonProgress.total, 1)} aria-label={`Season ${season.seasonNumber} progress`} />
                    <ol className="series-episode-list" aria-label={`Season ${season.seasonNumber} episodes`}>
                      {season.episodes.map((episode) => (
                        <li id={`season-${season.seasonNumber}-episode-${episode.episodeNumber}`} key={episode.episodeNumber} tabIndex={-1}>
                          <span>Episode {episode.episodeNumber}</span>
                          <button
                            type="button"
                            aria-pressed={episode.watched}
                            aria-label={`${episode.watched ? 'Mark unwatched' : 'Mark watched'}: Season ${season.seasonNumber}, Episode ${episode.episodeNumber}`}
                            disabled={saving}
                            onClick={() => void handleEpisodeToggle(season.seasonNumber, episode.episodeNumber, !episode.watched)}
                          >
                            {episode.watched ? 'Mark unwatched' : 'Mark watched'}
                          </button>
                        </li>
                      ))}
                    </ol>
                  </article>
                );
              })}
            </section>
          </div>
        </article>
      )}
    </section>
  );
}

export default SeriesDetailsPage;
