import { useState, type FormEvent } from 'react';
import type { MovieInput } from '../services/movieService';
import type { Movie } from '../types/movie';

type MovieField = 'title' | 'year' | 'genre' | 'director' | 'description' | 'poster' | 'rating';
type MovieFieldErrors = Partial<Record<MovieField, string>>;

type MovieFormProps = {
  initialMovie?: Movie;
  submitLabel: string;
  onSubmit: (input: MovieInput) => Promise<void>;
  error?: string | null;
};

function isValidPosterSource(value: string): boolean {
  if (/^(?:\.\.\/|\.\/|\/)[^\s]*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <span className="movie-field-error" id={id}>{message}</span> : null;
}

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
  const [fieldErrors, setFieldErrors] = useState<MovieFieldErrors>({});
  const [submissionError, setSubmissionError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearFieldError(field: MovieField) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setSubmissionError('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: MovieFieldErrors = {};
    const parsedYear = Number(year);
    const parsedRating = rating.trim() === '' ? null : Number(rating);
    const latestYear = new Date().getFullYear() + 10;

    if (!title.trim()) errors.title = 'Enter a movie title.';
    if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > latestYear) {
      errors.year = `Enter a whole year from 1888 to ${latestYear}.`;
    }
    if (!genre.trim()) errors.genre = 'Enter a genre.';
    if (!director.trim()) errors.director = 'Enter a director.';
    if (!description.trim()) errors.description = 'Enter a short description.';
    if (poster.trim() && !isValidPosterSource(poster.trim())) {
      errors.poster = 'Use an http(s) poster URL or a local image path.';
    }
    if (parsedRating !== null && (!Number.isFinite(parsedRating) || parsedRating < 0 || parsedRating > 10)) {
      errors.rating = 'Enter a rating from 0 to 10, or leave it blank.';
    }

    setFieldErrors(errors);
    setSubmissionError('');
    const firstInvalidField = Object.keys(errors)[0] as MovieField | undefined;
    if (firstInvalidField) {
      document.getElementById(`movie-${firstInvalidField}`)?.focus();
      return;
    }

    const input: MovieInput = {
      title: title.trim(),
      year: parsedYear,
      genre: genre.trim(),
      director: director.trim(),
      description: description.trim(),
      poster: poster.trim(),
      rating: parsedRating,
      status,
    };

    setIsSubmitting(true);
    void onSubmit(input)
      .catch((reason: unknown) => {
        const message = reason instanceof Error ? reason.message : 'Could not save the movie. Please try again.';
        if (message.startsWith('A movie with this title')) {
          setFieldErrors((current) => ({ ...current, title: message }));
          document.getElementById('movie-title')?.focus();
        } else {
          setSubmissionError(message);
        }
      })
      .finally(() => setIsSubmitting(false));
  }

  return (
    <form className="movie-form" onSubmit={handleSubmit} noValidate>
      {(submissionError || error) && <p className="form-error" role="alert">{submissionError || error}</p>}
      <div className="movie-form-grid">
        <label htmlFor="movie-title">
          Title
          <input
            id="movie-title"
            required
            maxLength={120}
            value={title}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'movie-title-error' : undefined}
            onChange={(event) => { setTitle(event.target.value); clearFieldError('title'); }}
          />
          <FieldError id="movie-title-error" message={fieldErrors.title} />
        </label>
        <label htmlFor="movie-year">
          Release year
          <input
            id="movie-year"
            required
            type="number"
            inputMode="numeric"
            min="1888"
            max={new Date().getFullYear() + 10}
            step="1"
            value={year}
            aria-invalid={Boolean(fieldErrors.year)}
            aria-describedby={fieldErrors.year ? 'movie-year-error' : undefined}
            onChange={(event) => { setYear(event.target.value); clearFieldError('year'); }}
          />
          <FieldError id="movie-year-error" message={fieldErrors.year} />
        </label>
        <label htmlFor="movie-genre">
          Genre
          <input
            id="movie-genre"
            required
            maxLength={60}
            value={genre}
            aria-invalid={Boolean(fieldErrors.genre)}
            aria-describedby={fieldErrors.genre ? 'movie-genre-error' : undefined}
            onChange={(event) => { setGenre(event.target.value); clearFieldError('genre'); }}
          />
          <FieldError id="movie-genre-error" message={fieldErrors.genre} />
        </label>
        <label htmlFor="movie-director">
          Director
          <input
            id="movie-director"
            required
            maxLength={120}
            value={director}
            aria-invalid={Boolean(fieldErrors.director)}
            aria-describedby={fieldErrors.director ? 'movie-director-error' : undefined}
            onChange={(event) => { setDirector(event.target.value); clearFieldError('director'); }}
          />
          <FieldError id="movie-director-error" message={fieldErrors.director} />
        </label>
        <label className="movie-form-wide" htmlFor="movie-description">
          Description
          <textarea
            id="movie-description"
            required
            rows={5}
            maxLength={1200}
            value={description}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? 'movie-description-error' : undefined}
            onChange={(event) => { setDescription(event.target.value); clearFieldError('description'); }}
          />
          <FieldError id="movie-description-error" message={fieldErrors.description} />
        </label>
        <label className="movie-form-wide" htmlFor="movie-poster">
          Poster image URL (optional)
          <input
            id="movie-poster"
            type="text"
            inputMode="url"
            value={poster}
            placeholder="https://… or ./images/poster.jpg"
            aria-invalid={Boolean(fieldErrors.poster)}
            aria-describedby={fieldErrors.poster ? 'movie-poster-error' : undefined}
            onChange={(event) => { setPoster(event.target.value); clearFieldError('poster'); }}
          />
          <FieldError id="movie-poster-error" message={fieldErrors.poster} />
        </label>
        <label htmlFor="movie-rating">
          Rating (optional, 0–10)
          <input
            id="movie-rating"
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={rating}
            aria-invalid={Boolean(fieldErrors.rating)}
            aria-describedby={fieldErrors.rating ? 'movie-rating-error' : undefined}
            onChange={(event) => { setRating(event.target.value); clearFieldError('rating'); }}
          />
          <FieldError id="movie-rating-error" message={fieldErrors.rating} />
        </label>
        <label htmlFor="movie-status">
          Status
          <select
            id="movie-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as Movie['status'])}
          >
            <option value="Watchlist">Watchlist</option>
            <option value="Watched">Watched</option>
          </select>
        </label>
      </div>

      <div className="movie-form-actions">
        <button className="movie-form-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default MovieForm;
