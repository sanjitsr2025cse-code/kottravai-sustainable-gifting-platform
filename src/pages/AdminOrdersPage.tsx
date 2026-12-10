import { useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import type { CatalogueProductRecord, OrderStatus } from '../data/catalogue';

const STATUS_FILTERS: ('All' | OrderStatus)[] = [
  'All',
  'Submitted',
  'Under Review',
  'Artisan Batching',
  'Dispatched',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Submitted',
  'Under Review',
  'Artisan Batching',
  'Dispatched',
];

type AdminTab = 'orders' | 'quotes' | 'catalogue' | 'hampers' | 'enquiries';

const EMPTY_PRODUCT_FORM: CatalogueProductRecord = {
  id: '',
  sku: '',
  name: '',
  category: 'Home & Living',
  price: 1250,
  moq: 25,
  inStock: true,
  shortDesc: '',
  materials: '',
  leadTime: '10–14 business days',
};

export function AdminOrdersPage() {
  const {
    navigate,
    user,
    authReady,
    isAdmin,
    isEvaluator,
    canAccessAdminDashboard,
    orders,
    ordersLoading,
    quotes,
    quotesLoading,
    hampers,
    contacts,
    catalogueProducts,
    updateOrder,
    approveQuote,
    seedCatalogueToFirestore,
    saveCatalogueProduct,
    deleteCatalogueProduct,
    signOutUser,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>(() => {
    const param = new URLSearchParams(window.location.search).get('tab');
    if (
      param === 'quotes' ||
      param === 'catalogue' ||
      param === 'hampers' ||
      param === 'enquiries'
    ) {
      return param;
    }
    return 'orders';
  });

  const handleSelectAdminTab = (next: AdminTab) => {
    setTab(next);
    setErrorMsg(null);
    setStatusMsg(null);
    const url = new URL(window.location.href);
    if (next === 'orders') {
      url.searchParams.delete('tab');
    } else {
      url.searchParams.set('tab', next);
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
  };
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [approvedTotals, setApprovedTotals] = useState<Record<string, string>>({});
  const [productForm, setProductForm] = useState<CatalogueProductRecord>(EMPTY_PRODUCT_FORM);
  const [editingProduct, setEditingProduct] = useState(false);

  const filteredOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  const totalCount = orders.length;
  const pendingQuoteCount = quotes.filter((q) => q.status !== 'Approved').length;
  const batchingCount = orders.filter((o) => o.status === 'Artisan Batching').length;
  const hamperCount = hampers.length;
  const enquiryCount = contacts.length;

  const handleStatusChange = async (id: string, nextStatus: OrderStatus) => {
    setBusyId(id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await updateOrder(id, { status: nextStatus });
      setStatusMsg(`Order ${id} updated to ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update order status');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveOrder = async (id: string) => {
    setBusyId(id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await updateOrder(id, { quoteApproved: true });
      setStatusMsg(`Order ${id} marked Business-Approved.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to approve order');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveQuoteRecord = async (ref: string, fallbackTotal: number) => {
    setBusyId(ref);
    setErrorMsg(null);
    setStatusMsg(null);
    const raw = approvedTotals[ref];
    const finalTotal = raw !== undefined && raw.trim() !== '' ? Number(raw) : fallbackTotal;
    if (!Number.isFinite(finalTotal) || finalTotal < 0) {
      setErrorMsg('Please enter a valid non-negative approved quotation total.');
      setBusyId(null);
      return;
    }

    try {
      await approveQuote(ref, finalTotal);
      setStatusMsg(`Quotation ${ref} approved at ₹${finalTotal.toLocaleString('en-IN')}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to approve quotation');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedCatalogue = async () => {
    setBusyId('seed-catalogue');
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await seedCatalogueToFirestore();
      setStatusMsg('Default Kottravai catalogue synced to Cloud Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sync catalogue');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!productForm.id.trim() || !productForm.name.trim()) {
      setErrorMsg('Product ID and Name are required.');
      return;
    }
    setBusyId('save-product');
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await saveCatalogueProduct(productForm);
      setStatusMsg(`Saved catalogue product ${productForm.name}.`);
      setProductForm(EMPTY_PRODUCT_FORM);
      setEditingProduct(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save catalogue product');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStock = async (product: CatalogueProductRecord) => {
    setBusyId(product.id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await saveCatalogueProduct({ ...product, inStock: !product.inStock });
      setStatusMsg(
        `${product.name} marked ${!product.inStock ? 'In Stock' : 'Out of Stock'}.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update stock status');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusyId(id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await deleteCatalogueProduct(id);
      setStatusMsg(`Removed product ${id} from catalogue.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to remove product');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div id="admin-top">
      {/* HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-xs">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Authorized Operations · Kottravai Admin Console
              </span>
              {canAccessAdminDashboard && (
                <span
                  className={`font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm ${
                    isEvaluator && !isAdmin
                      ? 'bg-primary-container text-on-primary-container border border-primary'
                      : 'bg-secondary text-on-secondary'
                  }`}
                >
                  {isEvaluator && !isAdmin ? 'Evaluator Demo Account' : 'Primary Administrator'}
                </span>
              )}
            </div>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Admin Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="font-label text-label-lg text-on-surface border-b border-on-surface pb-gutter-xs hover:text-primary hover:border-primary whitespace-nowrap"
            >
              Bulk Orders View
            </button>
            {user && (
              <button
                type="button"
                onClick={() => {
                  void signOutUser().then(() => navigate('/admin/login'));
                }}
                className="font-label text-label-md text-on-surface-variant hover:text-primary whitespace-nowrap"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      </section>

      {!authReady ? (
        <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
          <p className="font-body text-body-md text-on-surface-variant">
            Checking administrator authorization...
          </p>
        </section>
      ) : !user ? (
        <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
          <div className="max-w-lg bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
            <span className="font-label text-label-sm uppercase text-primary">
              Protected Route
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Administrator Sign-In Required
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Sign in on the dedicated Admin Login page with your verified Kottravai administrator
              Email &amp; Password credentials.
            </p>
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-secondary text-on-secondary rounded-sm font-label text-label-lg hover:bg-on-surface"
            >
              Go to Admin Login
            </button>
          </div>
        </section>
      ) : !canAccessAdminDashboard ? (
        <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
          <div className="max-w-lg bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
            <span className="font-label text-label-sm uppercase text-error">
              Access Denied · Customer Role
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Authorized Administrator Access Only
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Signed in as {user.email}. Only verified Kottravai administrators or authorized
              evaluators can view all customer quotations, approve totals, manage order fulfillment,
              or edit catalogue data.
            </p>
            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container"
              >
                Go to Customer Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/login')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm border border-outline text-on-surface rounded-sm font-label text-label-lg hover:bg-surface-container"
              >
                Switch to Admin Account
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
          {isEvaluator && !isAdmin && (
            <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-lg">
              <div
                className="bg-primary-container text-on-primary-container border border-primary rounded-sm p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
                role="status"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-md uppercase">
                    Evaluator Demo Account · Scoped Operations Mode
                  </span>
                  <p className="font-body text-body-sm">
                    Signed in as {user.email}. You can review the dashboard overview, manage product
                    catalogue items, update bulk orders, approve quotations, and inspect custom
                    hampers and customer enquiries. Administrator creation, security settings, and
                    customer data deletion remain locked to Primary Administrators.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* SUMMARY METRICS */}
          <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-section-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-lg">
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Total Bulk Orders
                </span>
                <span className="font-display text-display-md-mobile md:text-display-md tabular-nums text-on-surface">
                  {totalCount}
                </span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Pending Quotations
                </span>
                <span className="font-display text-display-md-mobile md:text-display-md tabular-nums text-primary">
                  {pendingQuoteCount}
                </span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  In Artisan Batching
                </span>
                <span className="font-display text-display-md-mobile md:text-display-md tabular-nums text-on-surface">
                  {batchingCount}
                </span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Custom Hampers
                </span>
                <span className="font-display text-display-md-mobile md:text-display-md tabular-nums text-on-surface">
                  {hamperCount}
                </span>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Customer Enquiries
                </span>
                <span className="font-display text-display-md-mobile md:text-display-md tabular-nums text-on-surface">
                  {enquiryCount}
                </span>
              </div>
            </div>
          </section>

          {/* OPERATIONAL TABS */}
          <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-md pb-section-lg">
            <div
              className="flex flex-wrap gap-gutter-sm border-b border-outline-variant pb-gutter-md mb-gutter-lg"
              role="tablist"
              aria-label="Admin sections"
            >
              {(
                [
                  { id: 'orders', label: `Bulk Orders (${orders.length})` },
                  { id: 'quotes', label: `Quotations (${quotes.length})` },
                  { id: 'catalogue', label: `Product Catalogue (${catalogueProducts.length})` },
                  { id: 'hampers', label: `Custom Hampers (${hampers.length})` },
                  { id: 'enquiries', label: `Customer Enquiries (${contacts.length})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => handleSelectAdminTab(item.id)}
                  className={
                    tab === item.id
                      ? 'px-gutter-md py-gutter-xs rounded-sm font-label text-label-md bg-secondary text-on-secondary whitespace-nowrap'
                      : 'px-gutter-md py-gutter-xs rounded-sm font-label text-label-md bg-surface-container text-on-surface hover:bg-surface-container-high whitespace-nowrap'
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>

            {errorMsg && (
              <p className="font-body text-body-sm text-error mb-gutter-md" role="alert">
                {errorMsg}
              </p>
            )}
            {statusMsg && (
              <p className="font-body text-body-sm text-primary mb-gutter-md" role="status">
                {statusMsg}
              </p>
            )}

            {/* TAB 1: BULK ORDERS */}
            {tab === 'orders' && (
              <>
                <div
                  className="flex flex-wrap items-center gap-gutter-sm mb-gutter-lg"
                  role="group"
                  aria-label="Filter orders by status"
                >
                  {STATUS_FILTERS.map((filter) => {
                    const active = statusFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStatusFilter(filter)}
                        className={
                          active
                            ? 'px-gutter-md py-gutter-xs rounded-sm font-label text-label-md bg-primary text-on-primary whitespace-nowrap'
                            : 'px-gutter-md py-gutter-xs rounded-sm font-label text-label-md bg-surface-container text-on-surface hover:bg-surface-container-high whitespace-nowrap'
                        }
                      >
                        {filter === 'All' ? 'All Orders' : filter}
                      </button>
                    );
                  })}
                </div>

                <div className="bg-surface-container-low border border-outline-variant rounded-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container">
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Order &amp; Quote Ref
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Corporate Client
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Items &amp; Qty
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Quotation State
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Value
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Order Status
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {ordersLoading ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-gutter-lg px-gutter-md font-body text-body-sm text-on-surface-variant"
                          >
                            Loading corporate orders...
                          </td>
                        </tr>
                      ) : filteredOrders.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-gutter-lg px-gutter-md font-body text-body-sm text-on-surface-variant"
                          >
                            No orders match the selected status filter.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-surface transition-colors">
                            <td className="py-gutter-md px-gutter-md">
                              <div className="font-mono text-mono-sm tabular-nums text-on-surface">
                                {o.id}
                              </div>
                              <div className="font-mono text-mono-sm tabular-nums text-on-surface-variant">
                                {o.quoteRef}
                              </div>
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              <div className="font-title text-title-md text-on-surface">
                                {o.client}
                              </div>
                              <div className="font-body text-body-sm text-on-surface-variant">
                                {o.city}
                              </div>
                            </td>
                            <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface">
                              {o.items}
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              <span
                                className={`font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm whitespace-nowrap ${
                                  o.quoteApproved
                                    ? 'bg-surface-container text-on-surface'
                                    : 'bg-primary-container text-on-primary-container'
                                }`}
                              >
                                {o.quoteApproved ? 'Business-Approved' : 'Estimated'}
                              </span>
                            </td>
                            <td className="py-gutter-md px-gutter-md font-label text-label-md tabular-nums text-on-surface">
                              ₹{o.total.toLocaleString('en-IN')}
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              <select
                                aria-label={`Order status for ${o.id}`}
                                disabled={busyId === o.id}
                                value={o.status}
                                onChange={(e) =>
                                  handleStatusChange(o.id, e.target.value as OrderStatus)
                                }
                                className="px-gutter-sm py-1 bg-surface border border-outline-variant rounded-sm font-body text-body-sm text-on-surface focus:border-primary"
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              {!o.quoteApproved ? (
                                <button
                                  type="button"
                                  disabled={busyId === o.id}
                                  onClick={() => handleApproveOrder(o.id)}
                                  className="font-label text-label-md text-primary hover:underline whitespace-nowrap disabled:opacity-60"
                                >
                                  Approve Final Quote
                                </button>
                              ) : (
                                <span className="font-body text-body-sm text-on-surface-variant">
                                  Finalized
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* TAB 2: QUOTATIONS REVIEW & APPROVAL */}
            {tab === 'quotes' && (
              <div className="bg-surface-container-low border border-outline-variant rounded-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant bg-surface-container">
                      <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                        Ref &amp; Occasion
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                        Company &amp; Contact
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                        Product &amp; Qty
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                        Calculated Total
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                        Approved Total (INR)
                      </th>
                      <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                        State
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {quotesLoading ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-gutter-lg px-gutter-md font-body text-body-sm text-on-surface-variant"
                        >
                          Loading quotations...
                        </td>
                      </tr>
                    ) : quotes.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-gutter-lg px-gutter-md font-body text-body-sm text-on-surface-variant"
                        >
                          No quotation requests submitted yet.
                        </td>
                      </tr>
                    ) : (
                      quotes.map((q) => {
                        const isApproved = q.status === 'Approved';
                        const inputValue = approvedTotals[q.ref] ?? String(q.approvedTotal ?? q.total);
                        return (
                          <tr key={q.ref} className="hover:bg-surface transition-colors">
                            <td className="py-gutter-md px-gutter-md">
                              <div className="font-mono text-mono-sm text-on-surface">{q.ref}</div>
                              <div className="font-body text-body-sm text-on-surface-variant">
                                {q.occasion}
                              </div>
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              <div className="font-title text-title-md text-on-surface">
                                {q.companyName}
                              </div>
                              <div className="font-body text-body-sm text-on-surface-variant">
                                {q.email} · {q.deliveryCity}
                              </div>
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              <div className="font-body text-body-sm text-on-surface">
                                {q.productName} ({q.qty} units)
                              </div>
                              <div className="font-body text-body-sm text-on-surface-variant">
                                {q.packagingLabel}
                              </div>
                            </td>
                            <td className="py-gutter-md px-gutter-md font-mono text-mono-sm tabular-nums text-on-surface">
                              ₹{q.total.toLocaleString('en-IN')}
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              {isApproved ? (
                                <span className="font-label text-label-md tabular-nums text-primary">
                                  ₹{(q.approvedTotal ?? q.total).toLocaleString('en-IN')}
                                </span>
                              ) : (
                                <input
                                  type="number"
                                  min={0}
                                  aria-label={`Approved total for ${q.ref}`}
                                  value={inputValue}
                                  onChange={(e) =>
                                    setApprovedTotals((prev) => ({
                                      ...prev,
                                      [q.ref]: e.target.value,
                                    }))
                                  }
                                  className="w-28 px-gutter-sm py-1 bg-surface border border-outline-variant rounded-sm font-mono text-mono-sm tabular-nums text-on-surface"
                                />
                              )}
                            </td>
                            <td className="py-gutter-md px-gutter-md">
                              {isApproved ? (
                                <span className="font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm bg-secondary text-on-secondary whitespace-nowrap">
                                  Approved
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={busyId === q.ref}
                                  onClick={() => void handleApproveQuoteRecord(q.ref, q.total)}
                                  className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-sm hover:bg-on-primary-container disabled:opacity-60 whitespace-nowrap"
                                >
                                  {busyId === q.ref ? 'Approving...' : 'Approve Quote'}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: PRODUCT CATALOGUE MANAGEMENT */}
            {tab === 'catalogue' && (
              <div className="flex flex-col gap-gutter-xl">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Authoritative Catalogue Pricing &amp; MOQ
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Quotation prices and MOQs are read strictly from these Firestore product records.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === 'seed-catalogue'}
                    onClick={() => void handleSeedCatalogue()}
                    className="px-gutter-md py-gutter-xs bg-secondary text-on-secondary rounded-sm font-label text-label-md hover:bg-on-surface disabled:opacity-60"
                  >
                    {busyId === 'seed-catalogue'
                      ? 'Syncing Catalogue...'
                      : 'Sync Default Catalogue to Firestore'}
                  </button>
                </div>

                <form
                  onSubmit={handleSaveProduct}
                  className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-title-md text-on-surface">
                      {editingProduct ? `Editing Product: ${productForm.id}` : 'Add / Update Product'}
                    </h3>
                    {editingProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(false);
                          setProductForm(EMPTY_PRODUCT_FORM);
                        }}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
                    <input
                      type="text"
                      required
                      disabled={editingProduct}
                      value={productForm.id}
                      onChange={(e) => setProductForm((p) => ({ ...p, id: e.target.value }))}
                      placeholder="Product ID (e.g. bamboo-tray)"
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-mono text-mono-sm disabled:opacity-60"
                    />
                    <input
                      type="text"
                      required
                      value={productForm.sku}
                      onChange={(e) => setProductForm((p) => ({ ...p, sku: e.target.value }))}
                      placeholder="SKU (e.g. KTV-ECO-09)"
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-mono text-mono-sm"
                    />
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Product Name"
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-body text-body-sm"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, price: Number(e.target.value) || 0 }))
                      }
                      placeholder="Unit Price (INR)"
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-mono text-mono-sm"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      value={productForm.moq}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, moq: Number(e.target.value) || 1 }))
                      }
                      placeholder="MOQ"
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-mono text-mono-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-center">
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-body text-body-sm"
                    >
                      <option value="Home & Living">Home &amp; Living</option>
                      <option value="Textiles">Textiles</option>
                      <option value="Wellness">Wellness</option>
                      <option value="Eco Essentials">Eco Essentials</option>
                      <option value="Corporate Gifts">Corporate Gifts</option>
                    </select>
                    <input
                      type="text"
                      value={productForm.shortDesc || ''}
                      onChange={(e) => setProductForm((p) => ({ ...p, shortDesc: e.target.value }))}
                      placeholder="Short editorial description"
                      className="px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-sm font-body text-body-sm"
                    />
                    <div className="flex items-center justify-between gap-gutter-md">
                      <label className="flex items-center gap-gutter-xs font-body text-body-sm">
                        <input
                          type="checkbox"
                          checked={productForm.inStock}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, inStock: e.target.checked }))
                          }
                        />
                        In Stock
                      </label>
                      <button
                        type="submit"
                        disabled={busyId === 'save-product'}
                        className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container disabled:opacity-60"
                      >
                        {busyId === 'save-product' ? 'Saving...' : 'Save Product'}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="bg-surface-container-low border border-outline-variant rounded-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container">
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          ID / SKU
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Product &amp; Category
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Unit Price
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          MOQ
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Stock
                        </th>
                        <th className="py-gutter-md px-gutter-md font-label text-label-sm uppercase text-on-surface-variant">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {catalogueProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-surface">
                          <td className="py-gutter-sm px-gutter-md">
                            <div className="font-mono text-mono-sm text-on-surface">{p.id}</div>
                            <div className="font-mono text-mono-sm text-on-surface-variant">
                              {p.sku}
                            </div>
                          </td>
                          <td className="py-gutter-sm px-gutter-md">
                            <div className="font-title text-title-md text-on-surface">{p.name}</div>
                            <div className="font-body text-body-sm text-on-surface-variant">
                              {p.category}
                            </div>
                          </td>
                          <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm tabular-nums">
                            ₹{p.price.toLocaleString('en-IN')}
                          </td>
                          <td className="py-gutter-sm px-gutter-md font-mono text-mono-sm tabular-nums">
                            {p.moq}
                          </td>
                          <td className="py-gutter-sm px-gutter-md">
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => void handleToggleStock(p)}
                              className={`font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm ${
                                p.inStock
                                  ? 'bg-surface-container text-on-surface'
                                  : 'bg-error-container text-error'
                              }`}
                            >
                              {p.inStock ? 'In Stock' : 'Out of Stock'}
                            </button>
                          </td>
                          <td className="py-gutter-sm px-gutter-md flex items-center gap-gutter-md">
                            <button
                              type="button"
                              onClick={() => {
                                setProductForm(p);
                                setEditingProduct(true);
                              }}
                              className="font-label text-label-sm text-primary hover:underline"
                            >
                              Edit
                            </button>
                            {isAdmin ? (
                              <button
                                type="button"
                                disabled={busyId === p.id}
                                onClick={() => void handleDeleteProduct(p.id)}
                                className="font-label text-label-sm text-error hover:underline disabled:opacity-60"
                              >
                                Delete
                              </button>
                            ) : (
                              <span className="font-label text-label-sm text-on-surface-variant">
                                Admin Only
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: CUSTOM HAMPERS MANAGEMENT */}
            {tab === 'hampers' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {hampers.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant">
                    No custom corporate hampers submitted yet.
                  </p>
                ) : (
                  hampers.map((h) => (
                    <article
                      key={h.id}
                      className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
                        <span className="font-mono text-mono-sm text-on-surface">{h.id}</span>
                        <span className="font-label text-label-sm uppercase text-primary">
                          {h.occasion}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">
                        {h.boxName} · {h.batchQty} units
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Client / City: {h.companyCity}
                      </p>
                      <p className="font-body text-body-sm text-on-surface">
                        Contents: {h.items.map((i) => `${i.name} (×${i.qty})`).join(', ')}
                      </p>
                      {h.brandingOptions.length > 0 && (
                        <p className="font-body text-body-sm text-on-surface-variant">
                          Branding: {h.brandingOptions.join(', ')}
                        </p>
                      )}
                      {h.giftMessage && (
                        <p className="font-body text-body-sm text-on-surface-variant italic">
                          &ldquo;{h.giftMessage}&rdquo;
                        </p>
                      )}
                      <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          Quote Ref: {h.quoteRef} · ₹{h.perHamper.toLocaleString('en-IN')}/unit
                        </span>
                        <span className="font-headline text-title-lg tabular-nums text-primary">
                          ₹{h.total.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {/* TAB 5: CUSTOMER ENQUIRIES */}
            {tab === 'enquiries' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                {contacts.length === 0 ? (
                  <p className="font-body text-body-md text-on-surface-variant">
                    No customer enquiries received yet.
                  </p>
                ) : (
                  contacts.map((c) => (
                    <article
                      key={c.id}
                      className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          {c.id}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {new Date(c.createdAt).toLocaleDateString('en-GB')}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">{c.subject}</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        From: {c.name} ({c.email})
                      </p>
                      <p className="font-body text-body-md text-on-surface">{c.message}</p>
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
