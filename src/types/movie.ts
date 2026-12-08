export interface Movie {
  id: string;
  title: string;
  year: number;
  genre: string;
  director: string;
  description: string;
  poster: string;
  rating: number | null;
  status: 'Watchlist' | 'Watched';
  dateAdded: string;
}
