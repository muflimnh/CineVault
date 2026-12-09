import type { SeriesSeason, SeriesWatchStatus, TVSeries } from '../types/series';

export type SeriesInput = Omit<TVSeries, 'id'>;

const STORAGE_KEY = 'cinevault.series.v1';
const API_DELAY_MS = 150;
let cachedSeries: TVSeries[] | null = null;

function waitForApi(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, API_DELAY_MS));
}

function isSeriesSeason(value: unknown): value is SeriesSeason {
  if (typeof value !== 'object' || value === null) return false;
  const season = value as Record<string, unknown>;
  return (
    typeof season.seasonNumber === 'number' &&
    typeof season.releaseYear === 'number' &&
    (season.status === 'Watchlist' || season.status === 'Watched') &&
    (season.poster === undefined || typeof season.poster === 'string') &&
    Array.isArray(season.episodes) &&
    season.episodes.every((episode: unknown) => {
      if (typeof episode !== 'object' || episode === null) return false;
      const item = episode as Record<string, unknown>;
      return typeof item.episodeNumber === 'number' && typeof item.watched === 'boolean';
    })
  );
}

function isTVSeries(value: unknown): value is TVSeries {
  if (typeof value !== 'object' || value === null) return false;
  const series = value as Record<string, unknown>;
  return (
    typeof series.id === 'string' &&
    typeof series.title === 'string' &&
    typeof series.releaseYear === 'number' &&
    typeof series.description === 'string' &&
    typeof series.poster === 'string' &&
    typeof series.numberOfSeasons === 'number' &&
    (series.status === 'Watchlist' || series.status === 'Watched') &&
    Array.isArray(series.seasons) &&
    series.seasons.length === series.numberOfSeasons &&
    series.seasons.every(isSeriesSeason) &&
    new Set(series.seasons.map((season) => (season as SeriesSeason).seasonNumber)).size === series.seasons.length &&
    series.seasons.every((season) =>
      new Set((season as SeriesSeason).episodes.map((episode) => episode.episodeNumber)).size === (season as SeriesSeason).episodes.length,
    )
  );
}

function isSeriesList(value: unknown): value is TVSeries[] {
  if (!Array.isArray(value) || !value.every(isTVSeries)) return false;
  return new Set(value.map((series) => series.id)).size === value.length;
}

function readSavedSeries(): TVSeries[] | null {
  let saved: string | null;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error('CineVault could not read saved series data from this browser. Check your browser storage settings and try again.');
  }

  if (saved === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error('Saved series data is invalid or corrupted. Restore valid data or clear CineVault’s saved series data to continue.');
  }

  if (!isSeriesList(parsed)) {
    throw new Error('Saved series data is invalid or corrupted. Restore valid data or clear CineVault’s saved series data to continue.');
  }

  return parsed;
}

function saveSeries(series: TVSeries[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(series));
  } catch {
    throw new Error('CineVault could not save your series changes in this browser. Check available storage and browser settings, then try again.');
  }
  cachedSeries = series;
}

function createId(title: string): string {
  const slug = title.trim().toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const uniquePart = typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${slug || 'series'}-${uniquePart}`;
}

function getStatus(seasons: SeriesSeason[]): SeriesWatchStatus {
  const episodes = seasons.flatMap((season) => season.episodes);
  return episodes.length > 0 && episodes.every((episode) => episode.watched)
    ? 'Watched'
    : 'Watchlist';
}

function normalizeSeries(series: TVSeries): TVSeries {
  const seasons = series.seasons.map((season) => ({
    ...season,
    status: season.episodes.length > 0 && season.episodes.every((episode) => episode.watched)
      ? 'Watched' as const
      : 'Watchlist' as const,
  }));
  return {
    ...series,
    numberOfSeasons: seasons.length,
    seasons,
    status: getStatus(seasons),
  };
}

function preventDuplicateTitle(seriesList: TVSeries[], input: SeriesInput, exceptId?: string): void {
  const title = input.title.trim().toLocaleLowerCase();
  if (seriesList.some((item) =>
    item.id !== exceptId && item.releaseYear === input.releaseYear &&
    item.title.trim().toLocaleLowerCase() === title,
  )) {
    throw new Error('A series with this title and release year is already in your collection.');
  }
}

function requireSeries(seriesList: TVSeries[], seriesId: string): TVSeries {
  const show = seriesList.find((item) => item.id === seriesId);
  if (!show) throw new Error('That series is no longer in your collection.');
  return show;
}

export function getSeasonProgress(season: SeriesSeason): { watched: number; total: number; percent: number } {
  const watched = season.episodes.filter((episode) => episode.watched).length;
  const total = season.episodes.length;
  return { watched, total, percent: total === 0 ? 0 : Math.round((watched / total) * 100) };
}

export function getSeriesProgress(series: TVSeries): { watched: number; total: number; percent: number } {
  const episodes = series.seasons.flatMap((season) => season.episodes);
  const watched = episodes.filter((episode) => episode.watched).length;
  const total = episodes.length;
  return { watched, total, percent: total === 0 ? 0 : Math.round((watched / total) * 100) };
}

export function getNextUnwatchedEpisode(series: TVSeries): { seasonNumber: number; episodeNumber: number } | null {
  for (const season of [...series.seasons].sort((a, b) => a.seasonNumber - b.seasonNumber)) {
    const episode = [...season.episodes]
      .sort((a, b) => a.episodeNumber - b.episodeNumber)
      .find((item) => !item.watched);
    if (episode) return { seasonNumber: season.seasonNumber, episodeNumber: episode.episodeNumber };
  }
  return null;
}

export const seriesService = {
  async loadSeries(): Promise<TVSeries[]> {
    await waitForApi();
    if (cachedSeries) return cachedSeries;
    const saved = readSavedSeries();
    if (saved) {
      cachedSeries = saved.map(normalizeSeries);
      return cachedSeries;
    }

    let response: Response;
    try {
      response = await fetch('./data/series.json');
    } catch {
      throw new Error('Could not connect to the series dataset. Check your connection and try again.');
    }
    if (!response.ok) throw new Error('Could not load the Marvel series collection.');
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      throw new Error('The series dataset could not be read. Check that series.json contains valid JSON.');
    }
    if (!isSeriesList(data)) throw new Error('The series dataset has an unexpected format.');
    const normalized = data.map(normalizeSeries);
    saveSeries(normalized);
    return normalized;
  },

  async getSeriesById(seriesId: string): Promise<TVSeries | null> {
    const shows = await seriesService.loadSeries();
    return shows.find((show) => show.id === seriesId) ?? null;
  },

  async createSeries(input: SeriesInput): Promise<TVSeries> {
    const shows = await seriesService.loadSeries();
    if (!input.title.trim()) throw new Error('Enter a series title.');
    preventDuplicateTitle(shows, input);
    let id = createId(input.title);
    while (shows.some((show) => show.id === id)) id = createId(input.title);
    const created = normalizeSeries({ ...input, id });
    saveSeries([created, ...shows]);
    return created;
  },

  async updateSeries(seriesId: string, input: Partial<SeriesInput>): Promise<TVSeries> {
    const shows = await seriesService.loadSeries();
    const existing = requireSeries(shows, seriesId);
    const updated = normalizeSeries({ ...existing, ...input, id: seriesId });
    if (!updated.title.trim()) throw new Error('Enter a series title.');
    preventDuplicateTitle(shows, updated, seriesId);
    saveSeries(shows.map((show) => show.id === seriesId ? updated : show));
    return updated;
  },

  async deleteSeries(seriesId: string): Promise<void> {
    const shows = await seriesService.loadSeries();
    requireSeries(shows, seriesId);
    saveSeries(shows.filter((show) => show.id !== seriesId));
  },

  async setSeriesStatus(seriesId: string, status: SeriesWatchStatus): Promise<TVSeries> {
    const shows = await seriesService.loadSeries();
    const existing = requireSeries(shows, seriesId);
    const seasons = existing.seasons.map((season) => ({
      ...season,
      episodes: season.episodes.map((episode) => ({ ...episode, watched: status === 'Watched' })),
      status,
    }));
    const updated = normalizeSeries({ ...existing, status, seasons });
    saveSeries(shows.map((show) => show.id === seriesId ? updated : show));
    return updated;
  },

  async setEpisodeWatched(
    seriesId: string,
    seasonNumber: number,
    episodeNumber: number,
    watched: boolean,
  ): Promise<TVSeries> {
    const shows = await seriesService.loadSeries();
    const existing = requireSeries(shows, seriesId);
    let found = false;
    const seasons = existing.seasons.map((season) => {
      if (season.seasonNumber !== seasonNumber) return season;
      const episodes = season.episodes.map((episode) => {
        if (episode.episodeNumber !== episodeNumber) return episode;
        found = true;
        return { ...episode, watched };
      });
      return { ...season, episodes };
    });
    if (!found) throw new Error('That episode is not in this series.');
    const updated = normalizeSeries({ ...existing, seasons });
    saveSeries(shows.map((show) => show.id === seriesId ? updated : show));
    return updated;
  },
};
