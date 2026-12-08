import type { ReactNode } from 'react';
import {
  Clapperboard,
  Film,
  LayoutDashboard,
  UserRound,
} from 'lucide-react';

type AppLayoutProps = {
  children: ReactNode;
};

const navigationItems = [
  { label: 'Dashboard', href: '#dashboard', icon: LayoutDashboard },
  { label: 'Movies', href: '#movies', icon: Film },
];

function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main sidebar">
        <a className="brand" href="#dashboard" aria-label="CineVault home">
          <span className="brand-mark" aria-hidden="true">
            <Clapperboard size={21} strokeWidth={2.2} />
          </span>
          <span className="brand-name">
            Cine<span>Vault</span>
          </span>
        </a>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="primary-navigation" aria-label="Primary navigation">
          {navigationItems.map(({ label, href, icon: Icon }, index) => (
            <a
              className={`navigation-link${index === 0 ? ' is-active' : ''}`}
              href={href}
              key={label}
              aria-current={index === 0 ? 'page' : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </a>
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
          <div className="mobile-brand" aria-label="CineVault">
            <span className="brand-mark" aria-hidden="true">
              <Clapperboard size={19} strokeWidth={2.2} />
            </span>
            <span className="brand-name">
              Cine<span>Vault</span>
            </span>
          </div>
          <div className="header-copy">
            <span className="header-eyebrow">YOUR PERSONAL MOVIE SPACE</span>
            <h1 className="header-title">Your cinema, curated.</h1>
          </div>
          <div className="header-avatar" aria-label="Signed in as Movie Lover">
            <UserRound size={18} aria-hidden="true" />
          </div>
        </header>

        <main className="app-main">{children}</main>

        <nav className="mobile-navigation" aria-label="Mobile navigation">
          {navigationItems.map(({ label, href, icon: Icon }, index) => (
            <a
              className={`mobile-navigation-link${index === 0 ? ' is-active' : ''}`}
              href={href}
              key={label}
              aria-current={index === 0 ? 'page' : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default AppLayout;
