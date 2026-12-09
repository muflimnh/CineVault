import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Clapperboard } from 'lucide-react';
import { useAuthStore, type DemoUser } from '../stores/authStore';

type AuthPageProps = { mode: 'login' | 'register' };
type AuthField = 'fullName' | 'email' | 'password' | 'confirmPassword';
type AuthErrors = Partial<Record<AuthField, string>>;
type RedirectLocation = { pathname?: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? 'Movie Lover';
  return localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toLocaleUpperCase() + part.slice(1))
    .join(' ') || 'Movie Lover';
}

function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const startSession = useAuthStore((state) => state.startSession);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: AuthErrors = {};
    const normalizedEmail = email.trim().toLocaleLowerCase();

    if (isRegister && !fullName.trim()) nextErrors.fullName = 'Enter your full name.';
    if (!normalizedEmail) nextErrors.email = 'Enter your email address.';
    else if (!emailPattern.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Enter a password.';
    else if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (isRegister && !confirmPassword) nextErrors.confirmPassword = 'Confirm your password.';
    else if (isRegister && password !== confirmPassword) nextErrors.confirmPassword = 'The passwords do not match.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstError = Object.keys(nextErrors)[0] as AuthField;
      document.getElementById(`auth-${firstError}`)?.focus();
      return;
    }

    const user: DemoUser = {
      fullName: isRegister ? fullName.trim() : nameFromEmail(normalizedEmail),
      email: normalizedEmail,
    };
    startSession(user);

    const from = (location.state as { from?: RedirectLocation } | null)?.from;
    const target = !isRegister && from?.pathname?.startsWith('/') ? from.pathname : '/dashboard';
    navigate(target, { replace: true });
  }

  function fieldError(field: AuthField): string | undefined {
    return errors[field];
  }

  return (
    <main className="auth-page" aria-labelledby="auth-title">
      <section className="auth-card">
        <Link className="auth-brand" to="/login" aria-label="CineVault sign in">
          <span className="brand-mark" aria-hidden="true"><Clapperboard size={21} /></span>
          <span className="brand-name">Cine<span>Vault</span></span>
        </Link>
        <p className="eyebrow">YOUR PERSONAL MOVIE SPACE</p>
        <h1 id="auth-title">{isRegister ? 'Create your demo profile' : 'Welcome back'}</h1>
        <p className="auth-intro">
          {isRegister
            ? 'Set up a local profile to explore your movie and series vault.'
            : 'Sign in to continue to your personal movie and series vault.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <label htmlFor="auth-fullName">
              Full name
              <input
                id="auth-fullName"
                autoComplete="name"
                value={fullName}
                aria-invalid={Boolean(fieldError('fullName'))}
                aria-describedby={fieldError('fullName') ? 'auth-fullName-error' : undefined}
                onChange={(event) => setFullName(event.target.value)}
              />
              {fieldError('fullName') && <span className="auth-field-error" id="auth-fullName-error">{fieldError('fullName')}</span>}
            </label>
          )}
          <label htmlFor="auth-email">
            Email address
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(fieldError('email'))}
              aria-describedby={fieldError('email') ? 'auth-email-error' : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
            {fieldError('email') && <span className="auth-field-error" id="auth-email-error">{fieldError('email')}</span>}
          </label>
          <label htmlFor="auth-password">
            Password
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              aria-invalid={Boolean(fieldError('password'))}
              aria-describedby={fieldError('password') ? 'auth-password-error' : undefined}
              onChange={(event) => setPassword(event.target.value)}
            />
            {fieldError('password') && <span className="auth-field-error" id="auth-password-error">{fieldError('password')}</span>}
          </label>
          {isRegister && (
            <label htmlFor="auth-confirmPassword">
              Confirm password
              <input
                id="auth-confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                aria-invalid={Boolean(fieldError('confirmPassword'))}
                aria-describedby={fieldError('confirmPassword') ? 'auth-confirmPassword-error' : undefined}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
              {fieldError('confirmPassword') && <span className="auth-field-error" id="auth-confirmPassword-error">{fieldError('confirmPassword')}</span>}
            </label>
          )}
          <button className="auth-submit" type="submit">
            {isRegister ? 'Create demo profile' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have a profile?' : 'New to CineVault?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create a profile'}</Link>
        </p>
        <p className="auth-demo-note" role="note">
          Demo only: any valid email and password with at least 8 characters starts a local session. No password is saved or checked against an account.
        </p>
      </section>
    </main>
  );
}

export default AuthPage;
