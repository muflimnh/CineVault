import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SeriesForm from '../components/SeriesForm';
import type { SeriesInput } from '../services/seriesService';
import { useSeriesStore } from '../stores/seriesStore';

type SeriesFormPageProps = { mode: 'add' | 'edit' };

function SeriesFormPage({ mode }: SeriesFormPageProps) {
  const { seriesId } = useParams<{ seriesId: string }>();
  const navigate = useNavigate();
  const series = useSeriesStore((state) => state.series);
  const loading = useSeriesStore((state) => state.isLoading);
  const hasLoaded = useSeriesStore((state) => state.hasLoaded);
  const error = useSeriesStore((state) => state.error);
  const loadSeries = useSeriesStore((state) => state.loadSeries);
  const addSeries = useSeriesStore((state) => state.addSeries);
  const updateSeries = useSeriesStore((state) => state.updateSeries);
  const [submissionError, setSubmissionError] = useState('');
  const isEdit = mode === 'edit';
  const show = series.find((item) => item.id === seriesId);

  useEffect(() => {
    void loadSeries();
  }, [loadSeries]);

  async function handleSubmit(input: SeriesInput) {
    setSubmissionError('');
    try {
      if (isEdit && seriesId) {
        await updateSeries(seriesId, input);
        navigate(`/series/${seriesId}`);
        return;
      }
      const created = await addSeries(input);
      navigate(`/series/${created.id}`);
    } catch (reason: unknown) {
      setSubmissionError(reason instanceof Error ? reason.message : 'Could not save the series.');
    }
  }

  return (
    <section className="series-form-page" aria-labelledby="series-form-heading">
      <Link className="movie-back-link" to={isEdit && seriesId ? `/series/${seriesId}` : '/series'}>
        <span aria-hidden="true">←</span> {isEdit ? 'Back to Series' : 'Back to Marvel Series'}
      </Link>

      {loading || (!hasLoaded && !error) ? (
        <p className="series-page-message" role="status">Loading series collection…</p>
      ) : error && !hasLoaded ? (
        <div className="series-page-message" role="alert">
          <h2 id="series-form-heading">Series unavailable</h2>
          <p>{error}</p>
          <button type="button" className="movie-filter" onClick={() => void loadSeries()}>Try again</button>
        </div>
      ) : isEdit && !show ? (
        <div className="series-page-message" role="status">
          <h2 id="series-form-heading">Series not found</h2>
          <p>That series is not in your collection.</p>
        </div>
      ) : (
        <>
          <p className="eyebrow">{isEdit ? 'UPDATE YOUR SERIES COLLECTION' : 'ADD TO YOUR SERIES COLLECTION'}</p>
          <h1 id="series-form-heading" className="movie-form-title">{isEdit ? `Edit ${show?.title ?? 'Series'}` : 'Add a Series'}</h1>
          <p className="movie-form-intro">Series and episode progress are saved in this browser for this demo.</p>
          <SeriesForm
            key={show?.id ?? 'new-series'}
            initialSeries={show}
            submitLabel={isEdit ? 'Save Changes' : 'Add Series'}
            onSubmit={handleSubmit}
            error={submissionError}
          />
        </>
      )}
    </section>
  );
}

export default SeriesFormPage;
