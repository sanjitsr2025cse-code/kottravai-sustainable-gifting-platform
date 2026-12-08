import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

export function AdminLoginPage() {
  const {
    navigate,
    user,
    authReady,
    isAdmin,
    loginWithEmail,
    sendVerificationEmail,
    refreshCurrentUser,
    signOutUser,
    authBusy,
  } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      navigate('/admin');
    }
  }, [authReady, user, isAdmin, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setVerifyNotice(null);
    setSubmitting(true);

    try {
      const result = await loginWithEmail({ email, password });
      if (!result.user.emailVerified) {
        setErrorMsg(
          'Your administrator email is not verified yet. Please send a verification link below before accessing the Admin Dashboard.',
        );
        return;
      }
      if (!result.isAdmin) {
        await signOutUser();
        setErrorMsg(
          'Access denied: This account does not hold verified administrator permissions.',
        );
        return;
      }
      navigate('/admin');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Administrator sign-in failed.');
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
    if (updated?.emailVerified) {
      navigate('/admin');
    } else {
      setErrorMsg('Email is still unverified. Please click the verification link in your email.');
    }
  };

  return (
    <div id="admin-login-top" className="py-section-md md:py-section-lg">
      <div className="max-w-[500px] mx-auto px-gutter-md">
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
            <span className="font-label text-label-sm uppercase text-primary">
              Restricted Access · Corporate Desk
            </span>
            <h1 className="font-display text-display-md-mobile md:text-headline-lg text-on-surface">
              Administrator Sign In
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Sign in with your verified Kottravai administrator Email and Password credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Administrator Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kottravai.in"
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
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            {errorMsg && (
              <p className="font-body text-body-sm text-error" role="alert">
                {errorMsg}
              </p>
            )}
            {verifyNotice && (
              <p className="font-body text-body-sm text-primary" role="status">
                {verifyNotice}
              </p>
            )}

            {user && !user.emailVerified && (
              <div className="bg-surface-container p-gutter-md rounded-sm flex flex-wrap gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => void handleSendVerify()}
                  className="px-gutter-md py-gutter-xs bg-secondary text-on-secondary rounded-sm font-label text-label-md"
                >
                  Send Verification Email
                </button>
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  className="px-gutter-md py-gutter-xs border border-outline text-on-surface rounded-sm font-label text-label-md"
                >
                  Refresh Status
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || authBusy}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-secondary text-on-secondary rounded-sm font-label text-label-lg hover:bg-on-surface disabled:opacity-60"
            >
              {submitting ? 'Verifying Admin Credentials...' : 'Sign In to Admin Console'}
            </button>
          </form>

          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between font-body text-body-sm">
            <span className="text-on-surface-variant">Customer account?</span>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Go to Customer Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
