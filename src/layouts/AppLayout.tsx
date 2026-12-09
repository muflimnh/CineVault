import {
  CirclePlus,
  Clapperboard,
  ListPlus,
  Film,
  LayoutDashboard,
  LogOut,
  Tv,
  UserRound,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const navigationItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Movies', to: '/movies', icon: Film },
  { label: 'Marvel Series', to: '/series', icon: Tv },
  { label: 'Add Movie', to: '/movies/new', icon: CirclePlus },
  { label: 'Add Series', to: '/series/new', icon: ListPlus },
];

type NavigationVariant = 'sidebar' | 'mobile';

function Brand({ className }: { className: 'brand' | 'mobile-brand' }) {
  return (
    <NavLink className={className} to="/dashboard" aria-label="CineVault home">
      <span className="brand-mark" aria-hidden="true">
        <Clapperboard
          size={className === 'brand' ? 21 : 19}
          strokeWidth={2.2}
        />
      </span>
      <span className="brand-name">
        Cine<span>Vault</span>
      </span>
    </NavLink>
  );
}

function NavigationLinks({ variant }: { variant: NavigationVariant }) {
  const isMobile = variant === 'mobile';
  const linkClassName = isMobile
    ? 'mobile-navigation-link'
    : 'navigation-link';

  return (
    <nav
      className={isMobile ? 'mobile-navigation' : 'primary-navigation'}
      aria-label={isMobile ? 'Mobile navigation' : 'Primary navigation'}
    >
      {navigationItems.map(({ label, to, icon: Icon }) => (
        <NavLink
          className={({ isActive }) =>
            `${linkClassName}${isActive ? ' is-active' : ''}`
          }
          end
          to={to}
          key={label}
        >
          <Icon size={isMobile ? 20 : 19} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function AppLayout() {
  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);
  const profileName = session?.user.fullName ?? 'Movie Lover';

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="CineVault sidebar">
        <Brand className="brand" />

        <div className="sidebar-section-label">Workspace</div>
        <NavigationLinks variant="sidebar" />

        <div className="sidebar-profile">
          <span className="profile-avatar" aria-hidden="true">
            <UserRound size={18} />
          </span>
          <span className="profile-copy">
            <span className="profile-name">{profileName}</span>
            <span className="profile-caption">Your personal vault</span>
          </span>
          <span className="profile-status" role="img" aria-label="Online" />
        </div>
        <button className="sidebar-logout" type="button" onClick={logout}>
          <LogOut size={16} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </aside>

      <div className="app-workspace">
        <header className="app-header">
          <Brand className="mobile-brand" />
          <div className="header-copy">
            <span className="header-eyebrow">YOUR PERSONAL MOVIE SPACE</span>
            <h1 className="header-title">Your cinema, curated.</h1>
          </div>
          <button
            className="header-avatar header-logout"
            type="button"
            onClick={logout}
            aria-label={`Log out ${profileName}`}
            title="Log out"
          >
            <LogOut size={18} aria-hidden="true" />
          </button>
        </header>

        <main className="app-main">
          <Outlet />
        </main>

        <NavigationLinks variant="mobile" />
      </div>
    </div>
  );
}

export default AppLayout;
