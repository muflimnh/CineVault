import { Link, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './pages/DashboardPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import SeriesPage from './pages/SeriesPage';
import SeriesDetailsPage from './pages/SeriesDetailsPage';

type PlaceholderPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

function PlaceholderPage({
  eyebrow,
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <section className="welcome" aria-labelledby="placeholder-title">
      <div className="eyebrow">{eyebrow}</div>
      <h2 id="placeholder-title">{title}</h2>
      <p>{description}</p>
    </section>
  );
}

function NotFoundPage() {
  return (
    <section className="welcome" aria-labelledby="not-found-title">
      <div className="eyebrow">404 · PAGE NOT FOUND</div>
      <h2 id="not-found-title">This page is outside your vault.</h2>
      <p>The address may be incorrect, or the page may have moved.</p>
      <Link to="/dashboard">Return to Dashboard</Link>
    </section>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="movies" element={<DashboardPage collectionOnly />} />
        <Route
          path="movies/new"
          element={
            <PlaceholderPage
              eyebrow="ADD TO YOUR VAULT"
              title="Add a Movie"
              description="The movie entry form will be added in a later development stage."
            />
          }
        />
        <Route path="movies/:movieId" element={<MovieDetailsPage />} />
        <Route path="series" element={<SeriesPage />} />
        <Route path="series/:seriesId" element={<SeriesDetailsPage />} />
        <Route
          path="login"
          element={
            <PlaceholderPage
              eyebrow="ACCOUNT"
              title="Sign in to CineVault"
              description="This is a placeholder. Authentication has not been added yet."
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
