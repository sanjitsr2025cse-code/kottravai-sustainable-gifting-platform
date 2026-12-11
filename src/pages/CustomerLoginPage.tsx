import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

export function CustomerLoginPage() {
  const {
    navigate,
    user,
    authReady,
    canAccessAdminDashboard,
    loginWithEmail,
    signInWithGoogle,
    authBusy,
    authError,
    clearAuthError,
  } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    clearAuthError();
    return () => clearAuthError();
  }, [clearAuthError]);

  useEffect(() => {
    if (authReady && user) {
      navigate(canAccessAdminDashboard ? '/admin' : '/dashboard');
    }
  }, [authReady, user, canAccessAdminDashboard, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    clearAuthError();
    setSubmitting(true);
    try {
      const result = await loginWithEmail({ email, password });
      navigate(result.isAdmin || result.isEvaluator ? '/admin' : '/dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    clearAuthError();
    setGoogleSubmitting(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        navigate('/dashboard');
      }
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const visibleError = errorMsg || authError;

  return (
    <div id="login-top" className="py-section-md md:py-section-lg">
      <div className="max-w-[500px] mx-auto px-gutter-md">
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Kottravai Corporate Portal
            </span>
            <h1 className="font-display text-display-md-mobile md:text-headline-lg text-on-surface">
              Customer Sign In
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Access your saved hampers, quotation requests, and live bulk order tracking.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Email Address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.in"
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-gutter-md pr-11 py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {visibleError && (
              <p className="font-body text-body-sm text-error" role="alert">
                {visibleError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleSubmitting || authBusy}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center gap-gutter-sm">
            <div className="flex-1 h-px bg-outline-variant" />
            <span className="font-label text-label-sm uppercase text-on-surface-variant">or</span>
            <div className="flex-1 h-px bg-outline-variant" />
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={authBusy || submitting || googleSubmitting}
              onClick={() => void handleGoogleSignIn()}
              className="w-full inline-flex items-center justify-center gap-2.5 px-gutter-lg py-gutter-sm bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
            >
              <span>{googleSubmitting ? 'Connecting to Google...' : 'Sign In with Google'}</span>
            </button>

            <button
              type="button"
              disabled={authBusy || submitting || googleSubmitting}
              onClick={() => navigate('/admin/login')}
              className="w-full inline-flex items-center justify-center gap-2.5 px-gutter-lg py-gutter-sm bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
            >
              <span
                className="material-symbols-outlined text-title-md text-primary"
                aria-hidden="true"
              >
                admin_panel_settings
              </span>
              <span>Sign In as Admin</span>
            </button>
          </div>

          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between font-body text-body-sm">
            <span className="text-on-surface-variant">New corporate buyer?</span>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
