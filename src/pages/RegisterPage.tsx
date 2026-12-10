import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

export function RegisterPage() {
  const {
    navigate,
    user,
    authReady,
    canAccessAdminDashboard,
    registerCustomer,
    signInWithGoogle,
    authBusy,
    authError,
    clearAuthError,
  } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
    setSuccessMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await registerCustomer({ name, email, password });
      setSuccessMsg(
        'Customer account created! A verification email has been sent to your inbox. Please verify your email before submitting bulk orders or quotations.',
      );
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to register account.');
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
    <div id="register-top" className="py-section-md md:py-section-lg">
      <div className="max-w-[540px] mx-auto px-gutter-md">
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Corporate Buyer Account
            </span>
            <h1 className="font-display text-display-md-mobile md:text-headline-lg text-on-surface">
              Create a Customer Account
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Register to save custom hampers, submit corporate quotations, and track bulk order
              fulfillment.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Full Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Krishnan"
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Business Email</span>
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
              <span className="font-label text-label-md text-on-surface">Password</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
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

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Confirm Password</span>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full pl-gutter-md pr-11 py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {visibleError && (
              <p className="font-body text-body-sm text-error" role="alert">
                {visibleError}
              </p>
            )}
            {successMsg && (
              <p className="font-body text-body-sm text-primary" role="status">
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleSubmitting || authBusy}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Customer Account'}
            </button>
          </form>

          <div className="flex items-center gap-gutter-sm">
            <div className="flex-1 h-px bg-outline-variant" />
            <span className="font-label text-label-sm uppercase text-on-surface-variant">or</span>
            <div className="flex-1 h-px bg-outline-variant" />
          </div>

          <button
            type="button"
            disabled={authBusy || submitting || googleSubmitting}
            onClick={() => void handleGoogleSignIn()}
            className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg hover:bg-secondary hover:text-on-secondary disabled:opacity-60"
          >
            {googleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between font-body text-body-sm">
            <span className="text-on-surface-variant">Already registered?</span>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Sign in to Customer Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
