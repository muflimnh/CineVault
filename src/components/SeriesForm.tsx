import { useState, type FormEvent } from 'react';
import type { SeriesInput } from '../services/seriesService';
import type { SeriesSeason, SeriesWatchStatus, TVSeries } from '../types/series';

type SeriesFormProps = {
  initialSeries?: TVSeries;
  submitLabel: string;
  onSubmit: (input: SeriesInput) => void | Promise<void>;
  error?: string;
};

type SeriesFieldErrors = Record<string, string>;

function isValidPosterSource(value: string): boolean {
  if (/^(?:\.\.\/|\.\/|\/)[^\s]*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function createEmptySeason(seasonNumber: number, releaseYear: number, watched: boolean): SeriesSeason {
  return {
    seasonNumber,
    releaseYear,
    status: watched ? 'Watched' : 'Watchlist',
    episodes: [{ episodeNumber: 1, watched }],
  };
}

function SeriesForm({ initialSeries, submitLabel, onSubmit, error }: SeriesFormProps) {
  const [title, setTitle] = useState(initialSeries?.title ?? '');
  const [releaseYear, setReleaseYear] = useState(initialSeries ? String(initialSeries.releaseYear) : '');
  const [description, setDescription] = useState(initialSeries?.description ?? '');
  const [poster, setPoster] = useState(initialSeries?.poster ?? '');
  const [status, setStatus] = useState<SeriesWatchStatus>(initialSeries?.status ?? 'Watchlist');
  const [seasons, setSeasons] = useState<SeriesSeason[]>(
    initialSeries?.seasons ?? [createEmptySeason(1, new Date().getFullYear(), false)],
  );
  const [fieldErrors, setFieldErrors] = useState<SeriesFieldErrors>({});
  const [submissionError, setSubmissionError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const latestYear = new Date().getFullYear() + 10;

  function clearFieldError(fieldId: string) {
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[fieldId];
      return next;
    });
    setSubmissionError('');
  }

  function updateSeason(index: number, update: Partial<SeriesSeason>) {
    setSeasons((current) => current.map((season, itemIndex) =>
      itemIndex === index ? { ...season, ...update } : season,
    ));
  }

  function updateEpisodeCount(index: number, count: number) {
    setSeasons((current) => current.map((season, itemIndex) => {
      if (itemIndex !== index) return season;
      const watchedByNumber = new Map(season.episodes.map((episode) => [episode.episodeNumber, episode.watched]));
      const episodes = Array.from({ length: count }, (_, episodeIndex) => {
        const episodeNumber = episodeIndex + 1;
        return {
          episodeNumber,
          watched: watchedByNumber.get(episodeNumber) ?? (status === 'Watched'),
        };
      });
      return { ...season, episodes };
    }));
  }

  function addSeason() {
    const nextNumber = Math.max(0, ...seasons.map((season) => season.seasonNumber)) + 1;
    setSeasons((current) => [...current, createEmptySeason(nextNumber, new Date().getFullYear(), status === 'Watched')]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: SeriesFieldErrors = {};
    const parsedYear = Number(releaseYear);
    if (!title.trim()) errors['series-title'] = 'Enter a series title.';
    if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > new Date().getFullYear() + 10) {
      errors['series-release-year'] = `Enter a whole year from 1900 to ${latestYear}.`;
    }
    if (!description.trim()) errors['series-description'] = 'Enter a series description.';
    if (poster.trim() && !isValidPosterSource(poster.trim())) {
      errors['series-poster'] = 'Use an http(s) poster URL or a local image path.';
    }
    if (seasons.length === 0) errors.seasons = 'Add at least one season.';

    const usedSeasonNumbers = new Set<number>();
    seasons.forEach((season, index) => {
      if (!Number.isInteger(season.seasonNumber) || season.seasonNumber < 1) {
        errors[`season-number-${index}`] = 'Use a positive whole season number.';
      } else if (usedSeasonNumbers.has(season.seasonNumber)) {
        errors[`season-number-${index}`] = 'Season numbers must be unique.';
      } else {
        usedSeasonNumbers.add(season.seasonNumber);
      }

      if (!Number.isInteger(season.releaseYear) || season.releaseYear < 1900 || season.releaseYear > latestYear) {
        errors[`season-year-${index}`] = `Enter a whole year from 1900 to ${latestYear}.`;
      }
      if (season.episodes.length < 1 || season.episodes.length > 100) {
        errors[`season-episodes-${index}`] = 'Enter between 1 and 100 episodes.';
      }
    });

    setFieldErrors(errors);
    setSubmissionError('');
    const firstInvalidField = Object.keys(errors)[0];
    if (firstInvalidField) {
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    const shouldApplyStatus = !initialSeries || status !== initialSeries.status;
    const updatedSeasons = seasons.map((season) => {
      const episodes = season.episodes.map((episode) => ({
        ...episode,
        watched: shouldApplyStatus ? status === 'Watched' : episode.watched,
      }));
      return {
        ...season,
        status: episodes.every((episode) => episode.watched) ? 'Watched' as const : 'Watchlist' as const,
        episodes,
      };
    });
    const everyEpisodeWatched = updatedSeasons.every((season) => season.episodes.every((episode) => episode.watched));

    setIsSubmitting(true);
    try {
      await onSubmit({
      title: title.trim(),
      releaseYear: parsedYear,
      description: description.trim(),
      poster: poster.trim(),
      numberOfSeasons: updatedSeasons.length,
      status: everyEpisodeWatched ? 'Watched' : 'Watchlist',
      seasons: updatedSeasons,
      });
    } catch (reason: unknown) {
      setSubmissionError(reason instanceof Error ? reason.message : 'Could not save this series. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="series-form" onSubmit={handleSubmit} noValidate>
      {(submissionError || error) && <p className="form-error" role="alert">{submissionError || error}</p>}
      <div className="movie-form-grid">
        <label htmlFor="series-title">
          Series title
          <input id="series-title" required maxLength={120} value={title} aria-invalid={Boolean(fieldErrors['series-title'])} aria-describedby={fieldErrors['series-title'] ? 'series-title-error' : undefined} onChange={(event) => { setTitle(event.target.value); clearFieldError('series-title'); }} />
          {fieldErrors['series-title'] && <span className="movie-field-error" id="series-title-error">{fieldErrors['series-title']}</span>}
        </label>
        <label htmlFor="series-release-year">
          Release year
          <input id="series-release-year" required type="number" min="1900" max={latestYear} step="1" value={releaseYear} aria-invalid={Boolean(fieldErrors['series-release-year'])} aria-describedby={fieldErrors['series-release-year'] ? 'series-release-year-error' : undefined} onChange={(event) => { setReleaseYear(event.target.value); clearFieldError('series-release-year'); }} />
          {fieldErrors['series-release-year'] && <span className="movie-field-error" id="series-release-year-error">{fieldErrors['series-release-year']}</span>}
        </label>
        <label className="movie-form-wide" htmlFor="series-description">
          Description
          <textarea id="series-description" required rows={4} maxLength={1200} value={description} aria-invalid={Boolean(fieldErrors['series-description'])} aria-describedby={fieldErrors['series-description'] ? 'series-description-error' : undefined} onChange={(event) => { setDescription(event.target.value); clearFieldError('series-description'); }} />
          {fieldErrors['series-description'] && <span className="movie-field-error" id="series-description-error">{fieldErrors['series-description']}</span>}
        </label>
        <label className="movie-form-wide" htmlFor="series-poster">
          Poster image URL
          <input id="series-poster" type="text" inputMode="url" value={poster} aria-invalid={Boolean(fieldErrors['series-poster'])} aria-describedby={fieldErrors['series-poster'] ? 'series-poster-error' : undefined} onChange={(event) => { setPoster(event.target.value); clearFieldError('series-poster'); }} placeholder="https://… or ./images/poster.jpg" />
          {fieldErrors['series-poster'] && <span className="movie-field-error" id="series-poster-error">{fieldErrors['series-poster']}</span>}
        </label>
        <label htmlFor="series-status">
          Overall status
          <select id="series-status" value={status} onChange={(event) => setStatus(event.target.value as SeriesWatchStatus)}>
            <option value="Watchlist">Watchlist</option>
            <option value="Watched">Watched</option>
          </select>
        </label>
      </div>

      <fieldset className="series-season-editor">
        <legend>Seasons and episode counts</legend>
        <p>Episodes are numbered automatically. Individual watched progress can be updated from the details page.</p>
        {fieldErrors.seasons && <p className="movie-field-error" role="alert">{fieldErrors.seasons}</p>}
        {seasons.map((season, index) => (
          <div className="series-form-season" key={index}>
            <label htmlFor={`season-number-${index}`}>
              Season number
              <input
                id={`season-number-${index}`}
                required
                type="number"
                min="1"
                value={season.seasonNumber}
                aria-invalid={Boolean(fieldErrors[`season-number-${index}`])}
                aria-describedby={fieldErrors[`season-number-${index}`] ? `season-number-${index}-error` : undefined}
                onChange={(event) => { updateSeason(index, { seasonNumber: Number(event.target.value) }); clearFieldError(`season-number-${index}`); }}
              />
              {fieldErrors[`season-number-${index}`] && <span className="movie-field-error" id={`season-number-${index}-error`}>{fieldErrors[`season-number-${index}`]}</span>}
            </label>
            <label htmlFor={`season-year-${index}`}>
              Release year
              <input
                id={`season-year-${index}`}
                required
                type="number"
                min="1900"
                max={latestYear}
                value={season.releaseYear}
                aria-invalid={Boolean(fieldErrors[`season-year-${index}`])}
                aria-describedby={fieldErrors[`season-year-${index}`] ? `season-year-${index}-error` : undefined}
                onChange={(event) => { updateSeason(index, { releaseYear: Number(event.target.value) }); clearFieldError(`season-year-${index}`); }}
              />
              {fieldErrors[`season-year-${index}`] && <span className="movie-field-error" id={`season-year-${index}-error`}>{fieldErrors[`season-year-${index}`]}</span>}
            </label>
            <label htmlFor={`season-episodes-${index}`}>
              Episode count
              <input
                id={`season-episodes-${index}`}
                required
                type="number"
                min="1"
                max="100"
                value={season.episodes.length}
                aria-invalid={Boolean(fieldErrors[`season-episodes-${index}`])}
                aria-describedby={fieldErrors[`season-episodes-${index}`] ? `season-episodes-${index}-error` : undefined}
                onChange={(event) => { updateEpisodeCount(index, Math.max(1, Math.min(100, Number(event.target.value) || 1))); clearFieldError(`season-episodes-${index}`); }}
              />
              {fieldErrors[`season-episodes-${index}`] && <span className="movie-field-error" id={`season-episodes-${index}-error`}>{fieldErrors[`season-episodes-${index}`]}</span>}
            </label>
            <button
              className="series-remove-season"
              type="button"
              disabled={seasons.length === 1}
              onClick={() => setSeasons((current) => current.filter((_, itemIndex) => itemIndex !== index))}
            >
              Remove Season {season.seasonNumber}
            </button>
          </div>
        ))}
        <button className="movie-filter" type="button" onClick={addSeason}>Add Season</button>
      </fieldset>

      <div className="movie-form-actions">
        <button className="movie-form-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}

export default SeriesForm;
