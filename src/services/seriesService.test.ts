import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TVSeries } from '../types/series';

const STORAGE_KEY = 'cinevault.series.v1';

const loki: TVSeries = {
  id: 'loki',
  title: 'Loki',
  releaseYear: 2021,
  description: 'The God of Mischief travels through time.',
  poster: '/images/loki.jpg',
  numberOfSeasons: 1,
  status: 'Watchlist',
  seasons: [{
    seasonNumber: 1,
    releaseYear: 2021,
    status: 'Watchlist',
    episodes: [
      { episodeNumber: 1, watched: false },
      { episodeNumber: 2, watched: false },
    ],
  }],
};

describe('seriesService', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  it('loads and saves the series collection from its JSON source', async () => {
    vi.resetModules();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [loki],
    }));
    const { seriesService } = await import('./seriesService');

    const collection = await seriesService.loadSeries();

    expect(collection).toHaveLength(1);
    expect(collection[0]?.title).toBe('Loki');
    expect(fetch).toHaveBeenCalledWith('./data/series.json');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(1);
  });

  it('updates one watched episode and calculates collection progress', async () => {
    vi.resetModules();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([loki]));
    const { getSeriesProgress, seriesService } = await import('./seriesService');

    const updated = await seriesService.setEpisodeWatched('loki', 1, 1, true);

    expect(updated.seasons[0]?.episodes[0]?.watched).toBe(true);
    expect(getSeriesProgress(updated)).toEqual({ watched: 1, total: 2, percent: 50 });
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]') as TVSeries[];
    expect(saved[0]?.seasons[0]?.episodes[0]?.watched).toBe(true);
  });

  it('reports corrupted saved series data instead of replacing it with JSON records', async () => {
    vi.resetModules();
    window.localStorage.setItem(STORAGE_KEY, '{broken json');
    const { seriesService } = await import('./seriesService');

    await expect(seriesService.loadSeries()).rejects.toThrow('Saved series data is invalid or corrupted.');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('reports when browser storage cannot save the series collection', async () => {
    vi.resetModules();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [loki] }));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });
    const { seriesService } = await import('./seriesService');

    await expect(seriesService.loadSeries()).rejects.toThrow('CineVault could not save your series changes');
  });
});
