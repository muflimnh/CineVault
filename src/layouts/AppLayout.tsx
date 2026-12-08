import {
  CirclePlus,
  Clapperboard,
  Film,
  LayoutDashboard,
  UserRound,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const navigationItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'My Movies', to: '/movies', icon: Film },
  { label: 'Add Movie', to: '/movies/new', icon: CirclePlus },
];

function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink
          className="brand"
          to="/"
          aria-label="CineVault dashboard"
        >
          <span className="brand-mark" aria-hidden="true">
            <Clapperboard size={21} strokeWidth={2.2} />
          </span>
          <span className="brand-name">
            Cine<span>Vault</span>
          </span>
        </NavLink>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="primary-navigation" aria-label="Primary navigation">
          {navigationItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `navigation-link${isActive ? ' is-active' : ''}`
              }
              end
              to={to}
              key={label}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-profile">
          <span className="profile-avatar" aria-hidden="true">
            <UserRound size={18} />
          </span>
          <span className="profile-copy">
            <span className="profile-name">Movie Lover</span>
            <span className="profile-caption">Your personal vault</span>
          </span>
          <span className="profile-status" aria-label="Online" />
        </div>
      </aside>

      <div className="app-workspace">
        <header className="app-header">
          <NavLink
            className="mobile-brand"
            to="/"
            aria-label="CineVault dashboard"
          >
            <span className="brand-mark" aria-hidden="true">
              <Clapperboard size={19} strokeWidth={2.2} />
            </span>
            <span className="brand-name">
              Cine<span>Vault</span>
            </span>
          </NavLink>
          <div className="header-copy">
            <span className="header-eyebrow">YOUR PERSONAL MOVIE SPACE</span>
            <h1 className="header-title">Your cinema, curated.</h1>
          </div>
          <span className="header-avatar" aria-label="Movie Lover profile">
            <UserRound size={18} aria-hidden="true" />
          </span>
        </header>

        <main className="app-main">
          <Outlet />
        </main>

        <nav className="mobile-navigation" aria-label="Mobile navigation">
          {navigationItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `mobile-navigation-link${isActive ? ' is-active' : ''}`
              }
              end
              to={to}
              key={label}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default AppLayout;
