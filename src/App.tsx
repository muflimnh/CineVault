import { Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';

function WelcomePage() {
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="eyebrow">YOUR PERSONAL MOVIE SPACE</div>
      <h2 id="welcome-title">
        Welcome to <span>CineVault</span>
      </h2>
      <p>Your next favourite film is waiting to be discovered.</p>
      <section className="starter-card" aria-labelledby="starter-title">
        <div className="starter-icon" aria-hidden="true">
          ✦
        </div>
        <div>
          <h3 id="starter-title">Your watchlist starts here</h3>
          <p>We’ll build your movie collection together, one step at a time.</p>
        </div>
      </section>
    </section>
  );
}

function ComingSoonPage() {
  return (
    <section className="welcome" aria-labelledby="coming-soon-title">
      <div className="eyebrow">COMING SOON</div>
      <h2 id="coming-soon-title">This space is taking shape.</h2>
      <p>This section will be added in a later development stage.</p>
    </section>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<WelcomePage />} />
        <Route path="dashboard" element={<WelcomePage />} />
        <Route path="movies" element={<ComingSoonPage />} />
        <Route path="movies/new" element={<ComingSoonPage />} />
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
    </Routes>
  );
}

export default App;