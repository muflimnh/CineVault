export type SeriesWatchStatus = 'Watchlist' | 'Watched';

export interface SeriesEpisode {
  episodeNumber: number;
  watched: boolean;
}

export interface SeriesSeason {
  seasonNumber: number;
  releaseYear: number;
  status: SeriesWatchStatus;
  poster?: string;
  episodes: SeriesEpisode[];
}

export interface TVSeries {
  id: string;
  title: string;
  releaseYear: number;
  description: string;
  poster: string;
  numberOfSeasons: number;
  status: SeriesWatchStatus;
  seasons: SeriesSeason[];
}
