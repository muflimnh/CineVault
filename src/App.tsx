import AppLayout from './layouts/AppLayout';

function App() {
  return (
    <AppLayout>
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
    </AppLayout>
  );
}
export default App;