import { useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

export function ForgotPasswordPage() {
  const { navigate, sendPasswordReset, authBusy } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentMsg, setSentMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSentMsg(null);
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setSentMsg(
        'Password reset link sent. Please check your inbox (and spam folder) to reset your password.',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send password reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="forgot-password-top" className="py-section-md md:py-section-lg">
      <div className="max-w-[480px] mx-auto px-gutter-md">
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Account Recovery
            </span>
            <h1 className="font-display text-display-md-mobile md:text-headline-lg text-on-surface">
              Reset Your Password
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Enter your registered email address and we will send you a secure password reset
              link.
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

            {errorMsg && (
              <p className="font-body text-body-sm text-error" role="alert">
                {errorMsg}
              </p>
            )}
            {sentMsg && (
              <p className="font-body text-body-sm text-primary" role="status">
                {sentMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || authBusy}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container disabled:opacity-60"
            >
              {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between font-body text-body-sm">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-label text-label-md text-primary hover:underline"
            >
              Back to Customer Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="font-label text-label-md text-secondary hover:underline"
            >
              Admin Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
