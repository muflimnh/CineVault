import { useState, type FormEvent } from 'react';
import type { MovieInput } from '../services/movieService';
import type { Movie } from '../types/movie';

type MovieFormProps = {
  initialMovie?: Movie;
  submitLabel: string;
  onSubmit: (input: MovieInput) => void;
  error?: string | null;
};

function MovieForm({ initialMovie, submitLabel, onSubmit, error }: MovieFormProps) {
  const [title, setTitle] = useState(initialMovie?.title ?? '');
  const [year, setYear] = useState(initialMovie ? String(initialMovie.year) : '');
  const [genre, setGenre] = useState(initialMovie?.genre ?? '');
  const [director, setDirector] = useState(initialMovie?.director ?? '');
  const [description, setDescription] = useState(initialMovie?.description ?? '');
  const [poster, setPoster] = useState(initialMovie?.poster ?? '');
  const [rating, setRating] = useState(
    initialMovie?.rating === null || initialMovie?.rating === undefined
      ? ''
      : String(initialMovie.rating),
  );
  const [status, setStatus] = useState<Movie['status']>(initialMovie?.status ?? 'Watchlist');
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError('');

    const parsedYear = Number(year);
    const parsedRating = rating === '' ? null : Number(rating);
    if (!title.trim() || !genre.trim() || !director.trim() || !description.trim()) {
      setValidationError('Complete the title, release year, genre, director, and description fields.');
      return;
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > new Date().getFullYear() + 10) {
      setValidationError('Enter a valid release year.');
      return;
    }
    if (parsedRating !== null && (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 10)) {
      setValidationError('Rating must be from 0 to 10, or left blank.');
      return;
    }

    onSubmit({
      title: title.trim(),
      year: parsedYear,
      genre: genre.trim(),
      director: director.trim(),
      description: description.trim(),
      poster: poster.trim(),
      rating: parsedRating,
      status,
    });
  }

  return (
    <form className="movie-form" onSubmit={handleSubmit}>
      {validationError && <p className="form-error" role="alert">{validationError}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="movie-form-grid">
        <label>
          Title
          <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>
          Release year
          <input required type="number" inputMode="numeric" min="1888" max={new Date().getFullYear() + 10} value={year} onChange={(event) => setYear(event.target.value)} />
        </label>
        <label>
          Genre
          <input required maxLength={60} value={genre} onChange={(event) => setGenre(event.target.value)} />
        </label>
        <label>
          Director
          <input required maxLength={120} value={director} onChange={(event) => setDirector(event.target.value)} />
        </label>
        <label className="movie-form-wide">
          Description
          <textarea required rows={5} maxLength={1200} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <label className="movie-form-wide">
          Poster image URL (optional)
          <input type="url" value={poster} onChange={(event) => setPoster(event.target.value)} placeholder="https://…" />
        </label>
        <label>
          Rating (optional, 0–10)
          <input type="number" min="0" max="10" step="0.1" value={rating} onChange={(event) => setRating(event.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value as Movie['status'])}>
            <option value="Watchlist">Watchlist</option>
            <option value="Watched">Watched</option>
          </select>
        </label>
      </div>

      <div className="movie-form-actions">
        <button className="movie-form-submit" type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}

export default MovieForm;
