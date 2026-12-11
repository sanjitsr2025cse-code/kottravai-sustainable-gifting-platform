import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { STITCH_IMAGES } from '../data/catalogue';
import { KottravaiLogo } from './Header';
import { SafeImage } from './SafeImage';

type ModalViewMode = 'auth' | 'forgot' | 'verify';

export function AuthModal() {
  const {
    authModalOpen,
    authModalTab,
    setAuthModalTab,
    authModalReason,
    closeAuthModal,
    completeAuthModalSuccess,
    loginWithEmail,
    registerCustomer,
    signInWithGoogle,
    sendPasswordReset,
    sendVerificationEmail,
    refreshCurrentUser,
    authBusy,
    authError,
    clearAuthError,
    navigate,
  } = useStore();

  const shouldReduceMotion = useReducedMotion();

  const [mode, setMode] = useState<ModalViewMode>('auth');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (authModalOpen) {
      previousActiveElementRef.current = document.activeElement as HTMLElement | null;
      setMode('auth');
      setPassword('');
      setShowPassword(false);
      setLocalError(null);
      setStatusMessage(null);
      clearAuthError();
      window.setTimeout(() => {
        const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(
          'button, input, [tabindex]:not([tabindex="-1"])',
        );
        firstFocusable?.focus();
      }, 40);
    } else if (previousActiveElementRef.current) {
      previousActiveElementRef.current.focus();
      previousActiveElementRef.current = null;
    }
  }, [authModalOpen, clearAuthError]);

  useEffect(() => {
    if (!authModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal(true);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  const handleSwitchTab = (nextTab: 'login' | 'signup') => {
    setAuthModalTab(nextTab);
    setMode('auth');
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();

    if (!email.trim() || !password) {
      setLocalError('Please enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginWithEmail({ email, password });
      await completeAuthModalSuccess(result.user);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();

    if (fullName.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await registerCustomer({ name: fullName, email, password });
      setStatusMessage(
        `Verification link sent to ${email.trim()}. Please verify your email to unlock quotations, custom hampers, and bulk orders.`,
      );
      setMode('verify');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();
    setGoogleBusy(true);
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        await completeAuthModalSuccess(signedIn);
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setStatusMessage(null);
    clearAuthError();

    if (!email.trim()) {
      setLocalError('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setStatusMessage(
        'Password reset link sent. Please check your inbox and spam folder to update your password.',
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to send reset link.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyContinue = async () => {
    setLocalError(null);
    setStatusMessage(null);
    setSubmitting(true);
    try {
      const updated = await refreshCurrentUser();
      if (updated?.emailVerified) {
        await completeAuthModalSuccess(updated);
      } else {
        setLocalError(
          'Your email is not verified yet. Please click the verification link sent to your inbox, then retry.',
        );
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to refresh verification status.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerify = async () => {
    setLocalError(null);
    setSubmitting(true);
    try {
      await sendVerificationEmail();
      setStatusMessage(`Verification email resent to ${email.trim() || 'your inbox'}.`);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to resend verification email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueAfterRegister = () => {
    closeAuthModal(false);
    navigate('/dashboard');
  };

  const visibleError = localError || authError;
  const busy = submitting || googleBusy || authBusy;

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          key="kottravai-auth-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: 'easeOut' }}
          onClick={() => closeAuthModal(true)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-on-surface/45 backdrop-blur-sm"
        >
          <motion.div
            ref={dialogRef}
            key="kottravai-auth-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-heading"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[920px] max-h-[92vh] bg-surface-container-low border border-outline-variant rounded-md overflow-hidden shadow-[0_24px_64px_rgba(47,20,5,0.22)] grid grid-cols-1 md:grid-cols-12"
          >
            {/* LEFT SECTION: SUSTAINABLE GIFTING PHOTOGRAPH */}
            <div className="md:col-span-5 relative h-40 sm:h-48 md:h-auto md:min-h-[580px] bg-surface-container overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.corporateGiftingLifestyle}
                alt="Handcrafted Kottravai sustainable corporate gift hamper in natural woven packaging"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-on-surface/85 via-on-surface/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col gap-1">
                <span className="font-label text-[11px] tracking-[0.14em] uppercase text-secondary-container">
                  Kottravai
                </span>
                <p className="font-display text-title-lg md:text-headline-md text-surface leading-snug text-balance">
                  Handcrafted gifts made to last.
                </p>
              </div>
            </div>

            {/* RIGHT SECTION: AUTHENTICATION FORMS */}
            <div className="md:col-span-7 overflow-y-auto max-h-[calc(92vh-10rem)] md:max-h-[92vh] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 bg-surface-container-low">
              <div className="flex flex-col gap-5">
                {/* Top Header + Close Button */}
                <div className="flex items-center justify-between gap-4">
                  <KottravaiLogo />
                  <button
                    type="button"
                    onClick={() => closeAuthModal(true)}
                    aria-label="Close sign in dialog"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                {/* Protected Feature Context Notice */}
                {authModalReason && (
                  <div className="bg-surface border border-outline-variant rounded-sm px-3.5 py-2.5 flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-title-sm text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      lock
                    </span>
                    <p className="font-body text-body-sm text-on-surface text-pretty">
                      {authModalReason}
                    </p>
                  </div>
                )}

                {/* Segmented Login / Sign Up Tabs */}
                {mode === 'auth' && (
                  <div
                    role="tablist"
                    aria-label="Account authentication mode"
                    className="grid grid-cols-2 gap-1 p-1 bg-surface-container rounded-sm border border-outline-variant"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authModalTab === 'login'}
                      onClick={() => handleSwitchTab('login')}
                      className={`py-2 px-3 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                        authModalTab === 'login'
                          ? 'bg-surface text-on-surface shadow-xs border border-outline-variant'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authModalTab === 'signup'}
                      onClick={() => handleSwitchTab('signup')}
                      className={`py-2 px-3 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                        authModalTab === 'signup'
                          ? 'bg-surface text-on-surface shadow-xs border border-outline-variant'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                )}

                {/* LOGIN FORM */}
                {mode === 'auth' && authModalTab === 'login' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <h2
                        id="auth-modal-heading"
                        className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface"
                      >
                        Welcome Back
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Sign in to your corporate gifting account.
                      </p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3.5">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-on-surface">Email</span>
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.in"
                          className="w-full px-3.5 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-md text-on-surface">Password</span>
                          <button
                            type="button"
                            onClick={() => {
                              setLocalError(null);
                              setStatusMessage(null);
                              clearAuthError();
                              setMode('forgot');
                            }}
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
                            placeholder="Enter your password"
                            className="w-full pl-3.5 pr-11 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:text-on-surface"
                          >
                            <span
                              className="material-symbols-outlined text-title-md"
                              aria-hidden="true"
                            >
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
                        disabled={busy}
                        className="w-full inline-flex items-center justify-center px-5 py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change disabled:opacity-60"
                      >
                        {submitting ? 'Signing In...' : 'Sign In'}
                      </button>
                    </form>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-outline-variant" />
                      <span className="font-label text-label-sm uppercase text-on-surface-variant">
                        or
                      </span>
                      <div className="flex-1 h-px bg-outline-variant" />
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleGoogleAuth()}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
                      >
                        <GoogleMark />
                        <span>{googleBusy ? 'Connecting to Google...' : 'Sign In with Google'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          closeAuthModal(false);
                          navigate('/admin/login');
                        }}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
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
                  </div>
                )}

                {/* SIGN UP FORM */}
                {mode === 'auth' && authModalTab === 'signup' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <h2
                        id="auth-modal-heading"
                        className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface"
                      >
                        Create Account
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Save hampers, request quotes, and track orders.
                      </p>
                    </div>

                    <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-3.5">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-on-surface">Full Name</span>
                        <input
                          type="text"
                          required
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Ananya Krishnan"
                          className="w-full px-3.5 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-on-surface">Email</span>
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.in"
                          className="w-full px-3.5 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-on-surface">Password</span>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            className="w-full pl-3.5 pr-11 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:text-on-surface"
                          >
                            <span
                              className="material-symbols-outlined text-title-md"
                              aria-hidden="true"
                            >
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
                        disabled={busy}
                        className="w-full inline-flex items-center justify-center px-5 py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change disabled:opacity-60"
                      >
                        {submitting ? 'Creating Account...' : 'Create Account'}
                      </button>
                    </form>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-outline-variant" />
                      <span className="font-label text-label-sm uppercase text-on-surface-variant">
                        or
                      </span>
                      <div className="flex-1 h-px bg-outline-variant" />
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleGoogleAuth()}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-surface text-on-surface border border-outline-variant rounded-sm font-label text-label-md hover:bg-surface-container transition-colors duration-state-change disabled:opacity-60"
                    >
                      <GoogleMark />
                      <span>
                        {googleBusy ? 'Connecting to Google...' : 'Continue with Google'}
                      </span>
                    </button>
                  </div>
                )}

                {/* FORGOT PASSWORD VIEW */}
                {mode === 'forgot' && (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase text-on-surface-variant">
                        Account Recovery
                      </span>
                      <h2
                        id="auth-modal-heading"
                        className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface"
                      >
                        Reset Your Password
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Enter your registered email address and we will send you a secure reset
                        link.
                      </p>
                    </div>

                    <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-on-surface">
                          Email Address
                        </span>
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.in"
                          className="w-full px-3.5 py-2.5 bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                        />
                      </label>

                      {visibleError && (
                        <p className="font-body text-body-sm text-error" role="alert">
                          {visibleError}
                        </p>
                      )}
                      {statusMessage && (
                        <p className="font-body text-body-sm text-primary" role="status">
                          {statusMessage}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full inline-flex items-center justify-center px-5 py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change disabled:opacity-60"
                      >
                        {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSwitchTab('login')}
                        className="self-start font-label text-label-md text-secondary hover:underline"
                      >
                        Back to Login
                      </button>
                    </form>
                  </div>
                )}

                {/* POST-SIGNUP EMAIL VERIFICATION VIEW */}
                {mode === 'verify' && (
                  <div className="flex flex-col gap-4 py-2">
                    <div className="w-11 h-11 rounded-full bg-primary-container text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        mark_email_read
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-sm uppercase text-primary">
                        Email Verification Sent
                      </span>
                      <h2
                        id="auth-modal-heading"
                        className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-surface"
                      >
                        Confirm Your Email Address
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                        {statusMessage}
                      </p>
                    </div>

                    {visibleError && (
                      <p className="font-body text-body-sm text-error" role="alert">
                        {visibleError}
                      </p>
                    )}

                    <div className="flex flex-col gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleVerifyContinue()}
                        className="w-full inline-flex items-center justify-center px-5 py-3 bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container transition-colors duration-state-change disabled:opacity-60"
                      >
                        {submitting ? 'Checking Status...' : "I've Verified — Continue"}
                      </button>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleResendVerify()}
                          className="font-label text-label-md text-secondary hover:underline disabled:opacity-60"
                        >
                          Resend Verification Email
                        </button>
                        <button
                          type="button"
                          onClick={handleContinueAfterRegister}
                          className="font-label text-label-md text-primary hover:underline"
                        >
                          Go to Customer Dashboard
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* FOOTER: SWITCH LINK & CONTINUE BROWSING */}
              <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
                {mode === 'auth' ? (
                  <button
                    type="button"
                    onClick={() =>
                      handleSwitchTab(authModalTab === 'login' ? 'signup' : 'login')
                    }
                    className="font-body text-body-sm text-on-surface-variant hover:text-primary"
                  >
                    {authModalTab === 'login' ? (
                      <>
                        New to Kottravai?{' '}
                        <span className="font-label text-label-md text-primary">Sign Up</span>
                      </>
                    ) : (
                      <>
                        Already have an account?{' '}
                        <span className="font-label text-label-md text-primary">Login</span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Kottravai Customer Portal
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => closeAuthModal(true)}
                  className="font-label text-label-md text-secondary hover:text-on-surface underline underline-offset-4"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function GoogleMark() {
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
