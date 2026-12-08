import { useState, type FormEvent } from 'react';
import type { SeriesInput } from '../services/seriesService';
import type { SeriesSeason, SeriesWatchStatus, TVSeries } from '../types/series';

type SeriesFormProps = {
  initialSeries?: TVSeries;
  submitLabel: string;
  onSubmit: (input: SeriesInput) => void | Promise<void>;
  error?: string;
};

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
  const [validationError, setValidationError] = useState('');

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError('');
    const parsedYear = Number(releaseYear);
    if (!title.trim() || !description.trim()) {
      setValidationError('Enter a series title and description.');
      return;
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > new Date().getFullYear() + 10) {
      setValidationError('Enter a valid release year.');
      return;
    }
    if (seasons.length === 0 || seasons.some((season) => season.episodes.length === 0)) {
      setValidationError('Add at least one season and one episode to every season.');
      return;
    }
    const seasonNumbers = seasons.map((season) => season.seasonNumber);
    if (new Set(seasonNumbers).size !== seasonNumbers.length || seasonNumbers.some((number) => !Number.isInteger(number) || number < 1)) {
      setValidationError('Season numbers must be unique positive whole numbers.');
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

    void onSubmit({
      title: title.trim(),
      releaseYear: parsedYear,
      description: description.trim(),
      poster: poster.trim(),
      numberOfSeasons: updatedSeasons.length,
      status: everyEpisodeWatched ? 'Watched' : 'Watchlist',
      seasons: updatedSeasons,
    });
  }

  return (
    <form className="series-form" onSubmit={handleSubmit}>
      {(validationError || error) && <p className="form-error" role="alert">{validationError || error}</p>}
      <div className="movie-form-grid">
        <label>
          Series title
          <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>
          Release year
          <input required type="number" min="1900" max={new Date().getFullYear() + 10} value={releaseYear} onChange={(event) => setReleaseYear(event.target.value)} />
        </label>
        <label className="movie-form-wide">
          Description
          <textarea required rows={4} maxLength={1200} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <label className="movie-form-wide">
          Poster image URL
          <input type="url" value={poster} onChange={(event) => setPoster(event.target.value)} placeholder="https://…" />
        </label>
        <label>
          Overall status
          <select value={status} onChange={(event) => setStatus(event.target.value as SeriesWatchStatus)}>
            <option value="Watchlist">Watchlist</option>
            <option value="Watched">Watched</option>
          </select>
        </label>
      </div>

      <fieldset className="series-season-editor">
        <legend>Seasons and episode counts</legend>
        <p>Episodes are numbered automatically. Individual watched progress can be updated from the details page.</p>
        {seasons.map((season, index) => (
          <div className="series-form-season" key={index}>
            <label>
              Season number
              <input
                required
                type="number"
                min="1"
                value={season.seasonNumber}
                onChange={(event) => updateSeason(index, { seasonNumber: Number(event.target.value) })}
              />
            </label>
            <label>
              Release year
              <input
                required
                type="number"
                min="1900"
                max={new Date().getFullYear() + 10}
                value={season.releaseYear}
                onChange={(event) => updateSeason(index, { releaseYear: Number(event.target.value) })}
              />
            </label>
            <label>
              Episode count
              <input
                required
                type="number"
                min="1"
                max="100"
                value={season.episodes.length}
                onChange={(event) => updateEpisodeCount(index, Math.max(1, Math.min(100, Number(event.target.value) || 1)))}
              />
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
        <button className="movie-form-submit" type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}

export default SeriesForm;
