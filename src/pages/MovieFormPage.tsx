import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import MovieForm from '../components/MovieForm';
import { useMovieStore } from '../stores/movieStore';
import type { MovieInput } from '../services/movieService';

type MovieFormPageProps = { mode: 'add' | 'edit' };

function MovieFormPage({ mode }: MovieFormPageProps) {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const movies = useMovieStore((state) => state.movies);
  const isLoading = useMovieStore((state) => state.isLoading);
  const hasLoaded = useMovieStore((state) => state.hasLoaded);
  const error = useMovieStore((state) => state.error);
  const loadMovies = useMovieStore((state) => state.loadMovies);
  const addMovie = useMovieStore((state) => state.addMovie);
  const updateMovie = useMovieStore((state) => state.updateMovie);
  const [submissionError, setSubmissionError] = useState('');

  useEffect(() => {
    void loadMovies();
  }, [loadMovies]);

  const movie = movies.find((item) => item.id === movieId);
  const isEdit = mode === 'edit';

  function handleSubmit(input: MovieInput) {
    setSubmissionError('');
    try {
      if (isEdit && movieId) {
        updateMovie(movieId, input);
        navigate(`/movies/${movieId}`);
        return;
      }

      const addedMovie = addMovie(input);
      navigate(`/movies/${addedMovie.id}`);
    } catch (reason: unknown) {
      setSubmissionError(reason instanceof Error ? reason.message : 'Could not save the movie.');
    }
  }

  return (
    <section className="movie-form-page" aria-labelledby="movie-form-heading">
      <Link className="movie-back-link" to={isEdit && movieId ? `/movies/${movieId}` : '/movies'}>
        <span aria-hidden="true">←</span> {isEdit ? 'Back to Movie' : 'Back to Movies'}
      </Link>

      {(isLoading || (!hasLoaded && !error)) ? (
        <p className="movie-details-message" role="status">Loading movie collection…</p>
      ) : error && !hasLoaded ? (
        <div className="movie-details-message" role="alert">
          <h2 id="movie-form-heading">Movies unavailable</h2>
          <p>{error}</p>
          <button type="button" className="movie-filter" onClick={() => void loadMovies()}>Try again</button>
        </div>
      ) : isEdit && !movie ? (
        <div className="movie-details-message" role="status">
          <h2 id="movie-form-heading">Movie not found</h2>
          <p>That movie is not in your collection.</p>
        </div>
      ) : (
        <>
          <p className="eyebrow">{isEdit ? 'UPDATE YOUR COLLECTION' : 'ADD TO YOUR COLLECTION'}</p>
          <h1 id="movie-form-heading" className="movie-form-title">{isEdit ? `Edit ${movie?.title ?? 'Movie'}` : 'Add a Movie'}</h1>
          <p className="movie-form-intro">Changes are saved in this browser for this demo.</p>
          <MovieForm
            key={movie?.id ?? 'new-movie'}
            initialMovie={movie}
            submitLabel={isEdit ? 'Save Changes' : 'Add Movie'}
            onSubmit={handleSubmit}
            error={submissionError || error}
          />
        </>
      )}
    </section>
  );
}

export default MovieFormPage;
