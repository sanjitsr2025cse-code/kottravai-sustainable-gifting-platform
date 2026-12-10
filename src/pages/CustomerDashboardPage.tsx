import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

type DashboardTab = 'overview' | 'quotes' | 'orders' | 'hampers' | 'profile';

export function CustomerDashboardPage() {
  const {
    navigate,
    user,
    authReady,
    userProfile,
    isAdmin,
    isEvaluator,
    canAccessAdminDashboard,
    orders,
    quotes,
    hampers,
    sendVerificationEmail,
    refreshCurrentUser,
    updateCustomerProfile,
    signOutUser,
    openAuthModal,
    setBulkOrderPrefill,
    setHamperInitialItems,
  } = useStore();

  const [tab, setTab] = useState<DashboardTab>(() => {
    const param = new URLSearchParams(window.location.search).get('tab');
    if (
      param === 'quotes' ||
      param === 'orders' ||
      param === 'hampers' ||
      param === 'profile'
    ) {
      return param;
    }
    return 'overview';
  });

  const handleSelectTab = (next: DashboardTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === 'overview') {
      url.searchParams.delete('tab');
    } else {
      url.searchParams.set('tab', next);
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
  };
  const [displayName, setDisplayName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const promptedDashboardAuthRef = useRef(false);

  useEffect(() => {
    if (authReady && !user && !promptedDashboardAuthRef.current) {
      promptedDashboardAuthRef.current = true;
      openAuthModal({
        tab: 'login',
        reason: 'Sign in to view your Customer Dashboard, saved hampers, and order tracking.',
        redirectTo: '/dashboard',
      });
    }
  }, [authReady, user, openAuthModal]);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setCompanyName(userProfile.companyName || '');
      setCity(userProfile.city || '');
      setPhone(userProfile.phone || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [userProfile, user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setErrorMsg(null);
    try {
      await updateCustomerProfile({ displayName, companyName, city, phone });
      setProfileMsg('Profile details saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyMsg(null);
    setErrorMsg(null);
    try {
      await sendVerificationEmail();
      setVerifyMsg('Verification link sent to your email. Click Refresh once verified.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send verification email.');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <p className="font-body text-body-md text-on-surface-variant">
          Verifying authentication session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="max-w-lg bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
          <span className="font-label text-label-sm uppercase text-primary">
            Protected Customer Dashboard
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Sign in to view your dashboard
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant text-pretty">
            Your quotations, saved hampers, and bulk order tracking records are private to your
            verified account.
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            <button
              type="button"
              onClick={() =>
                openAuthModal({
                  tab: 'login',
                  reason: 'Sign in to view your Customer Dashboard.',
                  redirectTo: '/dashboard',
                })
              }
              className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container"
            >
              Customer Sign In
            </button>
            <button
              type="button"
              onClick={() =>
                openAuthModal({
                  tab: 'signup',
                  reason: 'Create an account to view your Customer Dashboard.',
                  redirectTo: '/dashboard',
                })
              }
              className="px-gutter-lg py-gutter-sm border border-secondary text-secondary rounded-sm font-label text-label-lg hover:bg-secondary hover:text-on-secondary"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="customer-dashboard-top">
      {/* HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
              Customer Dashboard ·{' '}
              {isAdmin ? 'Administrator Account' : isEvaluator ? 'Evaluator Demo' : 'Corporate Buyer Account'}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Welcome, {user.displayName || user.email}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            {canAccessAdminDashboard && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="px-gutter-md py-gutter-xs bg-secondary text-on-secondary rounded-sm font-label text-label-md"
              >
                Open Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/quote')}
              className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
            >
              New Quotation
            </button>
            <button
              type="button"
              onClick={() => {
                void signOutUser().then(() => navigate('/'));
              }}
              className="font-label text-label-md text-on-surface-variant hover:text-primary"
            >
              Sign Out
            </button>
          </div>
        </div>
      </section>

      {/* EMAIL VERIFICATION BANNER */}
      {!user.emailVerified && !isEvaluator && (
        <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-lg">
          <div
            className="bg-primary-container text-on-primary-container border border-primary rounded-sm p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
            role="status"
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md">Email Verification Required</span>
              <p className="font-body text-body-sm">
                Verify {user.email} to unlock submitting new quotations, custom hampers, and bulk
                orders.
              </p>
              {verifyMsg && <p className="font-body text-body-sm font-medium">{verifyMsg}</p>}
            </div>
            <div className="flex flex-wrap gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => void handleResendVerification()}
                className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
              >
                Resend Verification Email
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
        </section>
      )}

      {/* TABS */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-md pb-section-lg">
        <div
          className="flex flex-wrap gap-gutter-sm border-b border-outline-variant pb-gutter-md mb-gutter-lg"
          role="tablist"
        >
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'quotes', label: `My Quotations (${quotes.length})` },
              { id: 'orders', label: `My Bulk Orders (${orders.length})` },
              { id: 'hampers', label: `Saved Hampers (${hampers.length})` },
              { id: 'profile', label: 'Profile Settings' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => handleSelectTab(item.id)}
              className={
                tab === item.id
                  ? 'px-gutter-md py-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-md whitespace-nowrap'
                  : 'px-gutter-md py-gutter-xs rounded-sm bg-surface-container text-on-surface font-label text-label-md hover:bg-surface-container-high whitespace-nowrap'
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                My Quotations
              </span>
              <span className="font-display text-display-md tabular-nums text-on-surface">
                {quotes.length}
              </span>
              <button
                type="button"
                onClick={() => handleSelectTab('quotes')}
                className="self-start font-label text-label-md text-primary hover:underline mt-1"
              >
                View Quotation History
              </button>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                My Bulk Orders
              </span>
              <span className="font-display text-display-md tabular-nums text-on-surface">
                {orders.length}
              </span>
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="self-start font-label text-label-md text-primary hover:underline mt-1"
              >
                Track Orders &amp; Create Bulk Request
              </button>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Saved Hampers
              </span>
              <span className="font-display text-display-md tabular-nums text-on-surface">
                {hampers.length}
              </span>
              <button
                type="button"
                onClick={() => navigate('/create-hamper')}
                className="self-start font-label text-label-md text-primary hover:underline mt-1"
              >
                Open Hamper Builder
              </button>
            </div>
          </div>
        )}

        {tab === 'quotes' && (
          <div className="flex flex-col gap-gutter-md">
            {quotes.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                No quotations submitted yet. Use Request a Quote to generate a tailored corporate
                estimate.
              </p>
            ) : (
              quotes.map((q) => (
                <article
                  key={q.ref}
                  className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-on-surface">{q.ref}</span>
                      <span
                        className={`font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm ${
                          q.status === 'Approved'
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-primary-container text-on-primary-container'
                        }`}
                      >
                        {q.status === 'Approved' ? 'Approved' : 'Estimated'}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-on-surface">
                      {q.productName} · {q.qty} units
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {q.companyName} · {q.deliveryCity} · {q.packagingLabel}
                    </p>
                    <div className="flex flex-wrap items-center gap-gutter-md pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setBulkOrderPrefill({
                            quoteRef: q.ref,
                            lines: q.productId ? [{ id: q.productId, qty: q.qty }] : [],
                            client: q.companyName,
                            city: q.deliveryCity,
                          });
                          navigate('/orders');
                        }}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        Place Bulk Order
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="font-label text-label-md text-secondary hover:underline"
                      >
                        Print Estimate
                      </button>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="font-headline text-headline-md tabular-nums text-primary">
                      ₹{(q.approvedTotal ?? q.total).toLocaleString('en-IN')}
                    </div>
                    <div className="font-mono text-mono-sm text-on-surface-variant">
                      ₹{q.perGift.toLocaleString('en-IN')} / gift
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'orders' && (
          <div className="flex flex-col gap-gutter-md">
            {orders.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                No bulk orders found for your account yet.
              </p>
            ) : (
              orders.map((o) => (
                <article
                  key={o.id}
                  className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-on-surface">
                      {o.id} · Ref {o.quoteRef}
                    </span>
                    <span className="font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm bg-primary-container text-on-primary-container">
                      {o.status}
                    </span>
                  </div>
                  <p className="font-title text-title-md text-on-surface">{o.items}</p>
                  <div className="flex items-center justify-between font-body text-body-sm text-on-surface-variant">
                    <span>
                      {o.city} · {o.date}
                    </span>
                    <span className="font-headline text-title-lg text-on-surface tabular-nums">
                      ₹{o.total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'hampers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {hampers.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                No saved custom hampers yet.
              </p>
            ) : (
              hampers.map((h) => (
                <article
                  key={h.id}
                  className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-on-surface-variant">{h.id}</span>
                    <span className="font-label text-label-sm uppercase text-primary">
                      {h.occasion}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">
                    {h.boxName} · {h.batchQty} units
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {h.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}
                  </p>
                  <div className="pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      Quote Ref: {h.quoteRef}
                    </span>
                    <div className="flex items-center gap-gutter-md">
                      <button
                        type="button"
                        onClick={() => {
                          setHamperInitialItems(h.items);
                          navigate('/create-hamper');
                        }}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        Re-open in Builder
                      </button>
                      <span className="font-headline text-title-lg tabular-nums text-primary">
                        ₹{h.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-headline-md text-on-surface">Profile Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Account Role</span>
                <input
                  type="text"
                  readOnly
                  value={isAdmin ? 'Administrator' : isEvaluator ? 'Evaluator Demo' : 'Customer'}
                  className="px-gutter-md py-gutter-sm bg-surface-container border border-outline-variant rounded-sm font-mono text-mono-sm text-on-surface-variant"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Company Name</span>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Aarav Sustainable Ventures"
                  className="px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">City</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-md text-on-surface">Phone Number</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface"
                />
              </label>
            </div>

            {errorMsg && (
              <p className="font-body text-body-sm text-error" role="alert">
                {errorMsg}
              </p>
            )}
            {profileMsg && (
              <p className="font-body text-body-sm text-primary" role="status">
                {profileMsg}
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container disabled:opacity-60"
              >
                {savingProfile ? 'Saving Profile...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
