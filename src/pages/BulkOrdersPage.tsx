import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { useStore } from '../context/StoreContext';

interface OrderLineSelection {
  id: string;
  name: string;
  price: number;
  moq: number;
  checked: boolean;
  qty: number;
}

export function BulkOrdersPage() {
  const {
    navigate,
    user,
    authReady,
    isAdmin,
    isEvaluator,
    authBusy,
    liveCatalogue,
    orders,
    ordersLoading,
    submitBulkOrder,
    seedSampleOrders,
    openAuthModal,
    refreshCurrentUser,
    bulkOrderPrefill,
    setBulkOrderPrefill,
  } = useStore();

  const [lines, setLines] = useState<OrderLineSelection[]>(() =>
    liveCatalogue.slice(0, 4).map((p, idx) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      moq: p.moq,
      checked: idx === 0,
      qty: Math.max(p.moq, idx === 0 ? 50 : p.moq),
    })),
  );
  const [selectedAddId, setSelectedAddId] = useState<string>('');
  const [quoteRef, setQuoteRef] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!bulkOrderPrefill) return;
    if (bulkOrderPrefill.quoteRef) {
      setQuoteRef(bulkOrderPrefill.quoteRef);
    }
    if (bulkOrderPrefill.city) {
      setCity(bulkOrderPrefill.city);
    }
    if (bulkOrderPrefill.lines.length > 0) {
      const nextLines: OrderLineSelection[] = [];
      for (const item of bulkOrderPrefill.lines) {
        const prod = liveCatalogue.find((p) => p.id === item.id);
        if (prod) {
          nextLines.push({
            id: prod.id,
            name: prod.name,
            price: prod.price,
            moq: prod.moq,
            checked: true,
            qty: Math.max(prod.moq, item.qty),
          });
        }
      }
      if (nextLines.length > 0) {
        setLines(nextLines);
      }
    }
    setBulkOrderPrefill(null);
  }, [bulkOrderPrefill, setBulkOrderPrefill, liveCatalogue]);

  const availableToAdd = liveCatalogue.filter(
    (p) => p.inStock && !lines.some((l) => l.id === p.id),
  );

  const estimatedTotal = lines.reduce(
    (sum, line) => (line.checked ? sum + line.price * (line.qty || 0) : sum),
    0,
  );

  const toggleLine = (id: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, checked: !l.checked } : l)));
  };

  const updateLineQty = (id: string, nextQty: number) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: nextQty } : l)));
  };

  const clampLineQty = (id: string, minMoq: number) => {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, qty: Math.max(minMoq, l.qty || minMoq) } : l)),
    );
  };

  const handleAddProductLine = () => {
    const targetId = selectedAddId || availableToAdd[0]?.id;
    const prod = liveCatalogue.find((p) => p.id === targetId);
    if (!prod) return;
    setLines((prev) => [
      ...prev,
      {
        id: prod.id,
        name: prod.name,
        price: prod.price,
        moq: prod.moq,
        checked: true,
        qty: prod.moq,
      },
    ]);
    setSelectedAddId('');
  };

  const executeSubmitBulkOrder = async (activeUser: User) => {
    const chosen = lines.filter((l) => l.checked && l.qty > 0);
    if (chosen.length === 0) {
      setErrorMsg('Please select at least one product and specify a valid quantity.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSubmitMsg(null);
    try {
      const created = await submitBulkOrder({
        lines: chosen.map((l) => ({ id: l.id, qty: l.qty })),
        items: chosen.map((l) => `${l.name} (${l.qty} units)`).join(', '),
        total: estimatedTotal,
        city: city.trim() || 'Bengaluru',
        quoteRef: quoteRef.trim() || 'Direct Request',
        client: activeUser.displayName || 'Aarav Ventures',
      });
      setSubmitMsg(`Bulk order ${created.id} submitted for processing.`);
      setQuoteRef('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit bulk order');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const chosen = lines.filter((l) => l.checked && l.qty > 0);
    if (chosen.length === 0) {
      setErrorMsg('Please select at least one product and specify a valid quantity.');
      return;
    }

    if (!user) {
      setErrorMsg(null);
      openAuthModal({
        tab: 'login',
        reason: 'Sign in or create an account to place and track your corporate bulk order.',
        redirectTo: '/orders',
        onAuthenticated: async (signedInUser) => {
          if (signedInUser.emailVerified) {
            await executeSubmitBulkOrder(signedInUser);
          } else {
            setErrorMsg('Please verify your email address before submitting a bulk order.');
          }
        },
      });
      return;
    }

    if (!user.emailVerified && !isEvaluator) {
      setErrorMsg('Please verify your email address before submitting a bulk order.');
      return;
    }

    await executeSubmitBulkOrder(user);
  };

  const handleSeedSamples = async () => {
    setSeeding(true);
    setErrorMsg(null);
    try {
      await seedSampleOrders();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load sample corporate orders');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div id="orders-top">
      {/* HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
              Corporate Account · {user?.displayName || 'Sign In Required'}
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Bulk Orders &amp; Tracking
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!user) {
                openAuthModal({
                  tab: 'login',
                  reason: 'Sign in to view your Customer Dashboard.',
                  redirectTo: '/dashboard',
                });
              } else {
                navigate(isAdmin || isEvaluator ? '/admin' : '/dashboard');
              }
            }}
            className="font-label text-label-lg text-on-surface border-b border-on-surface pb-gutter-xs hover:text-primary hover:border-primary whitespace-nowrap self-start sm:self-auto"
          >
            {isAdmin || isEvaluator ? 'Admin Dashboard' : 'Customer Dashboard'}
          </button>
        </div>
      </section>

      {/* 12-COLUMN ORDER PLACEMENT + ORDER HISTORY */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 5 COLUMNS: CREATE BULK ORDER REQUEST */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-lg"
          >
            <div className="border-b border-outline-variant pb-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                Create Bulk Order Request
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Select multiple products, specify quantities, and submit for business processing.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">
                Select Products &amp; Quantities
              </span>

              {lines.map((line) => (
                <div
                  key={line.id}
                  className="bg-surface border border-outline-variant rounded-sm p-gutter-sm flex items-center justify-between gap-gutter-sm"
                >
                  <label className="flex items-center gap-gutter-sm cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={line.checked}
                      onChange={() => toggleLine(line.id)}
                      className="accent-primary rounded-sm shrink-0"
                    />
                    <span className="font-body text-body-sm text-on-surface truncate">
                      {line.name} (₹{line.price.toLocaleString('en-IN')})
                    </span>
                  </label>
                  <input
                    type="number"
                    min={line.moq}
                    value={line.qty}
                    onChange={(e) => updateLineQty(line.id, Number(e.target.value))}
                    onBlur={() => clampLineQty(line.id, line.moq)}
                    aria-label={`Quantity for ${line.name}`}
                    className="w-20 px-gutter-sm py-1 bg-surface-container-low border border-outline-variant rounded-sm font-mono text-mono-sm tabular-nums text-on-surface shrink-0"
                  />
                </div>
              ))}

              {availableToAdd.length > 0 && (
                <div className="flex items-center gap-gutter-xs pt-1">
                  <select
                    aria-label="Add another product from catalogue"
                    value={selectedAddId || availableToAdd[0].id}
                    onChange={(e) => setSelectedAddId(e.target.value)}
                    className="flex-1 min-w-0 px-gutter-sm py-1.5 bg-surface border border-outline-variant rounded-sm font-body text-body-sm text-on-surface"
                  >
                    {availableToAdd.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.price.toLocaleString('en-IN')} · MOQ {p.moq})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddProductLine}
                    className="px-gutter-md py-1.5 border border-secondary text-secondary rounded-sm font-label text-label-sm hover:bg-secondary hover:text-on-secondary whitespace-nowrap shrink-0"
                  >
                    + Add Product
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Quotation Ref (Optional)
                </span>
                <input
                  type="text"
                  value={quoteRef}
                  onChange={(e) => setQuoteRef(e.target.value)}
                  placeholder="e.g. QT-2026-4819"
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Delivery City</span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <div className="bg-surface border border-outline-variant rounded-sm p-gutter-md flex items-center justify-between">
              <span className="font-body text-body-md text-on-surface-variant">
                Estimated Order Value
              </span>
              <span className="font-headline text-headline-md tabular-nums text-primary">
                ₹{estimatedTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || authBusy}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container disabled:opacity-60 whitespace-nowrap"
            >
              {submitting
                ? 'Submitting Request...'
                : user
                  ? 'Submit Bulk Order Request'
                  : 'Sign In & Submit Bulk Order'}
            </button>

            {errorMsg && (
              <p className="font-body text-body-sm text-error" role="alert">
                {errorMsg}
              </p>
            )}
            {submitMsg && (
              <p className="font-body text-body-sm text-primary" role="status">
                {submitMsg}
              </p>
            )}
          </form>

          {/* RIGHT 7 COLUMNS: ORDER HISTORY & STATUS TRACKING */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                Corporate Order History
              </h2>
              <span className="font-mono text-mono-sm tabular-nums text-on-surface-variant">
                {user ? `${orders.length} active requests` : 'Sign in to view'}
              </span>
            </div>

            {!authReady || ordersLoading ? (
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg font-body text-body-sm text-on-surface-variant">
                Loading corporate order history...
              </div>
            ) : !user ? (
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
                <h3 className="font-headline text-headline-md text-on-surface">
                  Sign in to track your corporate orders
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  Your bulk orders and quotation statuses are private and securely scoped to your
                  verified Kottravai customer account.
                </p>
                <div className="flex flex-wrap gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        tab: 'login',
                        reason: 'Sign in to track your personal bulk orders and fulfillment status.',
                        redirectTo: '/orders',
                      })
                    }
                    className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container"
                  >
                    Sign In to Track Orders
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        tab: 'signup',
                        reason: 'Create an account to place and track corporate bulk orders.',
                        redirectTo: '/orders',
                      })
                    }
                    className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm border border-secondary text-secondary rounded-sm font-label text-label-lg hover:bg-secondary hover:text-on-secondary"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            ) : !user.emailVerified && !isEvaluator && orders.length === 0 ? (
              <div className="bg-primary-container text-on-primary-container border border-primary rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
                <h3 className="font-headline text-headline-md">Email Verification Required</h3>
                <p className="font-body text-body-sm text-pretty">
                  Verify {user.email} to unlock placing bulk orders and loading corporate tracking
                  records.
                </p>
                <div className="flex flex-wrap gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => void refreshCurrentUser()}
                    className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
                  >
                    Refresh Status
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="px-gutter-md py-gutter-xs border border-on-primary-container rounded-sm font-label text-label-md"
                  >
                    Verify on Dashboard
                  </button>
                </div>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
                <h3 className="font-headline text-headline-md text-on-surface">
                  No bulk orders yet
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  Submit your first bulk order request using the form on the left, or explore our
                  catalogue to select handcrafted collections.
                </p>
                <div className="flex flex-wrap gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => navigate('/shop')}
                    className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container"
                  >
                    Browse Catalogue
                  </button>
                  {(isAdmin || isEvaluator) && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedSamples}
                      className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg hover:bg-secondary hover:text-on-secondary disabled:opacity-60"
                    >
                      {seeding ? 'Loading Sample Orders...' : 'Load Sample Corporate Orders (4)'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                {orders.map((o) => (
                  <article
                    key={o.id}
                    className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                      <div className="flex items-center gap-gutter-md">
                        <span className="font-mono text-mono-sm tabular-nums text-on-surface">
                          {o.id}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {o.date} · {o.city}
                        </span>
                      </div>
                      <span className="font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm bg-primary-container text-on-primary-container">
                        {o.status}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                      <div className="flex flex-col gap-1">
                        <p className="font-title text-title-md text-on-surface">{o.items}</p>
                        <p className="font-mono text-mono-sm text-on-surface-variant">
                          Ref: {o.quoteRef} ·{' '}
                          {o.quoteApproved
                            ? 'Business-Approved Final Quotation'
                            : 'Estimated Quotation'}
                        </p>
                      </div>
                      <span className="font-headline text-headline-md tabular-nums text-on-surface">
                        ₹{o.total.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-gutter-xs pt-gutter-xs">
                      <div className="border-t-2 border-primary pt-1 font-label text-label-sm text-on-surface">
                        Submitted
                      </div>
                      <div
                        className={`border-t-2 pt-1 font-label text-label-sm ${
                          ['Under Review', 'Artisan Batching', 'Dispatched'].includes(o.status)
                            ? 'border-primary text-on-surface'
                            : 'border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        Under Review
                      </div>
                      <div
                        className={`border-t-2 pt-1 font-label text-label-sm ${
                          ['Artisan Batching', 'Dispatched'].includes(o.status)
                            ? 'border-primary text-on-surface'
                            : 'border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        Artisan Batching
                      </div>
                      <div
                        className={`border-t-2 pt-1 font-label text-label-sm ${
                          o.status === 'Dispatched'
                            ? 'border-primary text-on-surface'
                            : 'border-outline-variant text-on-surface-variant'
                        }`}
                      >
                        Dispatched
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
