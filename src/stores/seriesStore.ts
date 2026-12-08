import { create } from 'zustand';
import { seriesService, type SeriesInput } from '../services/seriesService';
import type { SeriesWatchStatus, TVSeries } from '../types/series';

type SeriesStore = {
  series: TVSeries[];
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
  loadSeries: () => Promise<void>;
  addSeries: (input: SeriesInput) => Promise<TVSeries>;
  updateSeries: (seriesId: string, input: Partial<SeriesInput>) => Promise<void>;
  setSeriesStatus: (seriesId: string, status: SeriesWatchStatus) => Promise<void>;
  setEpisodeWatched: (
    seriesId: string,
    seasonNumber: number,
    episodeNumber: number,
    watched: boolean,
  ) => Promise<void>;
  deleteSeries: (seriesId: string) => Promise<void>;
};

export const useSeriesStore = create<SeriesStore>((set, get) => ({
  series: [],
  isLoading: false,
  hasLoaded: false,
  error: null,

  loadSeries: async () => {
    const current = get();
    if (current.hasLoaded || current.isLoading) return;
    set({ isLoading: true, error: null });
    try {
      const series = await seriesService.loadSeries();
      set({ series, isLoading: false, hasLoaded: true });
    } catch (reason: unknown) {
      const message = reason instanceof Error ? reason.message : 'Could not load the series collection.';
      set({ isLoading: false, error: message });
    }
  },

  addSeries: async (input) => {
    const created = await seriesService.createSeries(input);
    set((state) => ({ series: [created, ...state.series] }));
    return created;
  },

  updateSeries: async (seriesId, input) => {
    const updated = await seriesService.updateSeries(seriesId, input);
    set((state) => ({ series: state.series.map((show) => show.id === seriesId ? updated : show) }));
  },

  setSeriesStatus: async (seriesId, status) => {
    const updated = await seriesService.setSeriesStatus(seriesId, status);
    set((state) => ({ series: state.series.map((show) => show.id === seriesId ? updated : show) }));
  },

  setEpisodeWatched: async (seriesId, seasonNumber, episodeNumber, watched) => {
    const updated = await seriesService.setEpisodeWatched(seriesId, seasonNumber, episodeNumber, watched);
    set((state) => ({ series: state.series.map((show) => show.id === seriesId ? updated : show) }));
  },

  deleteSeries: async (seriesId) => {
    await seriesService.deleteSeries(seriesId);
    set((state) => ({ series: state.series.filter((show) => show.id !== seriesId) }));
  },
}));
