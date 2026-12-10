import { useEffect, useState, type FormEvent } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { STITCH_IMAGES } from '../data/catalogue';
import { EVALUATOR_DEMO_EMAIL } from '../firebase';

export function AdminLoginPage() {
  const {
    navigate,
    user,
    authReady,
    isEvaluator,
    canAccessAdminDashboard,
    loginWithEmail,
    signInWithGoogle,
    sendVerificationEmail,
    refreshCurrentUser,
    signOutUser,
    authBusy,
    authError,
    clearAuthError,
  } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleCheckPending, setGoogleCheckPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) return;
    if (canAccessAdminDashboard) {
      setGoogleCheckPending(false);
      navigate('/admin');
    } else if (googleCheckPending) {
      setGoogleCheckPending(false);
      void signOutUser();
      setErrorMsg(
        'Access denied: This Google account does not hold administrator permissions.',
      );
    }
  }, [authReady, user, canAccessAdminDashboard, googleCheckPending, navigate, signOutUser]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setVerifyNotice(null);
    setSubmitting(true);

    try {
      const result = await loginWithEmail({ email, password });
      if (!result.isEvaluator && !result.user.emailVerified) {
        setErrorMsg(
          'Your administrator email is not verified yet. Please send a verification link below before accessing the Admin Dashboard.',
        );
        return;
      }
      if (!result.isAdmin && !result.isEvaluator) {
        await signOutUser();
        setErrorMsg(
          'Access denied: This account does not hold verified administrator or evaluator permissions.',
        );
        return;
      }
      navigate('/admin');
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Administrator sign-in failed.';
      if (
        email.trim().toLowerCase() === EVALUATOR_DEMO_EMAIL &&
        (rawMsg.includes('Invalid email or password') ||
          rawMsg.includes('invalid-credential') ||
          rawMsg.includes('user-not-found'))
      ) {
        setErrorMsg(
          'Evaluator demo sign-in is temporarily unavailable. Please retry in a moment or sign in with administrator credentials.',
        );
      } else {
        setErrorMsg(rawMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAdminSignIn = async () => {
    setErrorMsg(null);
    setVerifyNotice(null);
    clearAuthError();
    setGoogleBusy(true);
    setGoogleCheckPending(true);
    try {
      const signedIn = await signInWithGoogle();
      if (!signedIn) {
        setGoogleCheckPending(false);
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleInstantDemoSignIn = async () => {
    setErrorMsg(null);
    setVerifyNotice(null);
    clearAuthError();
    setSubmitting(true);
    try {
      const result = await loginWithEmail({
        email: EVALUATOR_DEMO_EMAIL,
        password: 'KottravaiDemo@2026',
      });
      if (!result.isAdmin && !result.isEvaluator) {
        await signOutUser();
        setErrorMsg('Access denied: Evaluator permissions could not be verified.');
        return;
      }
      navigate('/admin');
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Evaluator demo sign-in failed.';
      setErrorMsg(rawMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendVerify = async () => {
    setErrorMsg(null);
    try {
      await sendVerificationEmail();
      setVerifyNotice('Verification email sent. Verify your inbox, then click Refresh Status.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send verification email.');
    }
  };

  const handleRefresh = async () => {
    setErrorMsg(null);
    const updated = await refreshCurrentUser();
    if (updated?.emailVerified || isEvaluator) {
      navigate('/admin');
    } else {
      setErrorMsg('Email is still unverified. Please click the verification link in your email.');
    }
  };

  const visibleError = errorMsg || authError;
  const busy = submitting || googleBusy || authBusy;

  return (
    <div
      id="admin-login-top"
      className="py-10 sm:py-14 px-4 sm:px-6 flex items-center justify-center"
    >
      <div className="w-full max-w-[860px] bg-surface-container-low border border-outline-variant rounded-md overflow-hidden shadow-[0_20px_56px_rgba(47,20,5,0.14)] grid grid-cols-1 md:grid-cols-12">
        {/* LEFT SECTION: EDITORIAL BRANDING IMAGE */}
        <div className="md:col-span-5 relative h-40 sm:h-48 md:h-auto md:min-h-[500px] bg-surface-container overflow-hidden">
          <SafeImage
            src={STITCH_IMAGES.heroTileHamper}
            alt="Curated Kottravai sustainable corporate gift hamper"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-on-surface/80 via-on-surface/15 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col gap-1">
            <span className="font-label text-[11px] tracking-[0.14em] uppercase text-secondary-container">
              Operations Portal
            </span>
            <p className="font-display text-title-lg md:text-headline-md text-surface leading-snug text-balance">
              Crafted gifting, managed cleanly.
            </p>
          </div>
        </div>

        {/* RIGHT SECTION: ADMIN SIGN IN */}
        <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 bg-surface-container-low">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface">
                Admin Sign In
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Sign in to manage orders, quotes, and catalogue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Email</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@kottravai.in"
                  className="w-full px-3.5 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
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
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-3.5 pr-11 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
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
              {verifyNotice && (
                <p className="font-body text-body-sm text-primary" role="status">
                  {verifyNotice}
                </p>
              )}

              {user && !user.emailVerified && !isEvaluator && (
                <div className="bg-surface border border-outline-variant p-3 rounded-sm flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSendVerify()}
                    className="px-3.5 py-2 bg-secondary text-on-secondary rounded-sm font-label text-label-sm"
                  >
                    Send Verification
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRefresh()}
                    className="px-3.5 py-2 border border-outline text-on-surface rounded-sm font-label text-label-sm"
                  >
                    Refresh
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center px-5 py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change disabled:opacity-60"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-outline-variant" />
              <span className="font-label text-label-sm uppercase text-on-surface-variant">or</span>
              <div className="flex-1 h-px bg-outline-variant" />
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleAdminSignIn()}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
              >
                <AdminGoogleMark />
                <span>{googleBusy ? 'Connecting to Google...' : 'Sign In with Google'}</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleInstantDemoSignIn()}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
              >
                <span
                  className="material-symbols-outlined text-title-md text-primary"
                  aria-hidden="true"
                >
                  verified_user
                </span>
                <span>Continue with Evaluator Demo</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Customer Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-label text-label-md text-secondary hover:text-on-surface underline underline-offset-4"
            >
              Back to Store
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminGoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.55-5.17 3.55-8.66z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}
