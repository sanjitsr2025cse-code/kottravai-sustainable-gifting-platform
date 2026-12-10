import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

export function ContactPage() {
  const {
    navigate,
    user,
    submitContact,
    openAuthModal,
    sendVerificationEmail,
    refreshCurrentUser,
  } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const executeContactSubmit = async () => {
    setSubmitting(true);
    try {
      await submitContact({ name, email, subject, message });
      setConfirmed(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setConfirmed(false);
    setErrorMsg(null);
    setVerifyFeedback(null);

    if (!user) {
      openAuthModal({
        tab: 'login',
        reason: 'Sign in to submit your corporate enquiry.',
        redirectTo: '/contact',
        onAuthenticated: async (signedInUser) => {
          if (signedInUser.emailVerified) {
            await executeContactSubmit();
          } else {
            setErrorMsg('Please verify your email address before sending an enquiry.');
          }
        },
      });
      return;
    }
    if (!user.emailVerified) {
      setErrorMsg('Please verify your email address before sending an enquiry.');
      return;
    }

    await executeContactSubmit();
  };

  return (
    <div id="contact-top">
      {/* EDITORIAL HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="max-w-2xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Get in Touch
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              We&#39;d Love to Hear From You.
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Whether you are exploring sustainable gifts for your team or collaborating with our
              artisan network, reach out anytime.
            </p>
          </div>
        </div>
      </section>

      {/* 12-COLUMN CONTACT DETAILS + ENQUIRY FORM */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 5 COLUMNS */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-outline-variant">
              <h2 className="font-headline text-headline-md text-on-surface">Direct Contact</h2>
              <dl className="flex flex-col gap-gutter-md">
                <div>
                  <dt className="font-label text-label-md text-on-surface-variant">Email</dt>
                  <dd className="font-body text-body-md text-on-surface">hello@kottravai.in</dd>
                </div>
                <div>
                  <dt className="font-label text-label-md text-on-surface-variant">Website</dt>
                  <dd className="font-body text-body-md text-on-surface">www.kottravai.in</dd>
                </div>
                <div>
                  <dt className="font-label text-label-md text-on-surface-variant">Studio Hours</dt>
                  <dd className="font-body text-body-md text-on-surface">
                    Monday – Saturday, 9:30 AM – 6:30 PM IST
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-surface-container p-gutter-lg rounded-sm flex flex-col items-start gap-gutter-md">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Bulk &amp; B2B Orders
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                Planning a Corporate Gifting Order?
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Use our structured quotation form to share quantities, budgets, and delivery
                timelines directly with our corporate desk.
              </p>
              <button
                type="button"
                onClick={() => navigate('/quote')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
              >
                Open Corporate Quotation
              </button>
            </div>
          </div>

          {/* RIGHT 7 COLUMNS: GENERAL ENQUIRY FORM */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <h2 className="font-headline text-headline-md text-on-surface">Send a Message</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Your Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Email Address</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-md pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.in"
                    className="w-full pl-10 pr-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we help?"
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Message</span>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            {!user && (
              <div className="bg-surface-container border border-outline-variant rounded-sm p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                <p className="font-body text-body-sm text-on-surface">
                  Sign in to submit a verified enquiry to our team.
                </p>
                <div className="flex gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        tab: 'login',
                        reason: 'Sign in to submit a verified enquiry to our team.',
                        redirectTo: '/contact',
                      })
                    }
                    className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        tab: 'signup',
                        reason: 'Create an account to submit a verified enquiry.',
                        redirectTo: '/contact',
                      })
                    }
                    className="px-gutter-md py-gutter-xs border border-secondary text-secondary rounded-sm font-label text-label-md"
                  >
                    Register
                  </button>
                </div>
              </div>
            )}

            {user && !user.emailVerified && (
              <div className="bg-primary-container text-on-primary-container border border-primary rounded-sm p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                <p className="font-body text-body-sm">
                  Verify {user.email} to unlock submitting corporate enquiries.
                </p>
                <div className="flex flex-wrap gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      void sendVerificationEmail()
                        .then(() =>
                          setVerifyFeedback(`Verification email sent to ${user.email}.`),
                        )
                        .catch((err) =>
                          setErrorMsg(
                            err instanceof Error ? err.message : 'Unable to resend email.',
                          ),
                        );
                    }}
                    className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
                  >
                    Resend Email
                  </button>
                  <button
                    type="button"
                    onClick={() => void refreshCurrentUser()}
                    className="px-gutter-md py-gutter-xs border border-on-primary-container rounded-sm font-label text-label-md"
                  >
                    Refresh Status
                  </button>
                </div>
              </div>
            )}

            {verifyFeedback && (
              <p className="font-body text-body-sm text-primary" role="status">
                {verifyFeedback}
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center px-gutter-xl py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container disabled:opacity-60 whitespace-nowrap"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>

            {errorMsg && (
              <p className="font-body text-body-sm text-error" role="alert">
                {errorMsg}
              </p>
            )}

            {confirmed && (
              <p className="font-body text-body-sm text-primary" role="status">
                Message noted. Our team will reply to your email shortly.
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
