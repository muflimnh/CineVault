export type SeriesWatchStatus = 'Watchlist' | 'Watched';

export interface SeriesSeason {
  seasonNumber: number;
  releaseYear: number;
  status: SeriesWatchStatus;
  poster?: string;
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
