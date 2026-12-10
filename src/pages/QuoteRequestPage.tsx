import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { useStore } from '../context/StoreContext';
import { CATALOGUE, type QuotationRecord } from '../data/catalogue';

type PackagingOptionId = 'kraft' | 'linen' | 'palm';
type CustomOptionId = 'none' | 'card' | 'band' | 'tag';

const PACKAGING_OPTIONS: { id: PackagingOptionId; price: number; label: string }[] = [
  { id: 'kraft', price: 0, label: 'Recycled Kraft Box (Included)' },
  { id: 'linen', price: 140, label: 'Handloom Linen Pouch (+₹140/unit)' },
  { id: 'palm', price: 220, label: 'Woven Palm-Leaf Box (+₹220/unit)' },
];

const CUSTOM_OPTIONS: { id: CustomOptionId; price: number; label: string }[] = [
  { id: 'none', price: 0, label: 'No Custom Branding (₹0/unit)' },
  { id: 'card', price: 45, label: 'Printed Corporate Greeting Card (+₹45/unit)' },
  { id: 'band', price: 65, label: 'Custom Kraft Belly Band + Logo (+₹65/unit)' },
  { id: 'tag', price: 95, label: 'Engraved Wooden Tag + Greeting Card (+₹95/unit)' },
];

const OCCASION_OPTIONS = [
  'Employee Onboarding / Appreciation',
  'Client Gifting & Partnerships',
  'Festive Gifting (Diwali / New Year)',
  'Corporate Events & Conferences',
  'Custom / Multiple Occasions',
] as const;

function mapOccasion(occ?: string): string {
  if (!occ) return OCCASION_OPTIONS[0];
  if (occ.includes('Client')) return OCCASION_OPTIONS[1];
  if (occ.includes('Festive')) return OCCASION_OPTIONS[2];
  if (occ.includes('Event')) return OCCASION_OPTIONS[3];
  return OCCASION_OPTIONS[0];
}

function mapCustomOption(customLabel?: string): CustomOptionId {
  if (!customLabel) return 'band';
  const lower = customLabel.toLowerCase();
  if (lower.includes('none')) return 'none';
  if (lower.includes('wooden') || lower.includes('tag')) return 'tag';
  if (lower.includes('greeting') && !lower.includes('belly')) return 'card';
  return 'band';
}

export function QuoteRequestPage() {
  const {
    navigate,
    user,
    userProfile,
    isEvaluator,
    catalogueProducts,
    submitQuote,
    quotePrefill,
    setQuotePrefill,
    openAuthModal,
    refreshCurrentUser,
  } = useStore();

  const availableProducts =
    catalogueProducts.length > 0
      ? catalogueProducts
      : CATALOGUE.map((p) => ({
          id: p.id,
          sku: p.sku,
          name: p.name,
          category: p.category,
          price: p.price,
          moq: p.moq,
          inStock: true,
          shortDesc: p.shortDesc,
          materials: p.materials,
          leadTime: p.leadTime,
        }));

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState<string>(OCCASION_OPTIONS[0]);
  const [productId, setProductId] = useState<string>('festive-hamper');
  const [qty, setQty] = useState<number>(100);
  const [packagingOptionId, setPackagingOptionId] = useState<PackagingOptionId>('palm');
  const [customizationOptionId, setCustomizationOptionId] = useState<CustomOptionId>('band');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [bagItemsSummary, setBagItemsSummary] = useState<
    { id: string; name: string; price: number; qty: number }[] | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedQuote, setConfirmedQuote] = useState<QuotationRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setEmail((prev) => prev || user.email || '');
      setContactPerson((prev) => prev || userProfile?.displayName || user.displayName || '');
      setCompanyName((prev) => prev || userProfile?.companyName || '');
      setPhone((prev) => prev || userProfile?.phone || '');
      setDeliveryCity((prev) => prev || userProfile?.city || '');
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (!quotePrefill) return;
    if (quotePrefill.productId && availableProducts.some((p) => p.id === quotePrefill.productId)) {
      setProductId(quotePrefill.productId);
    }
    if (typeof quotePrefill.qty === 'number') {
      setQty(Math.max(20, quotePrefill.qty));
    }
    if (quotePrefill.occasion) {
      setOccasion(mapOccasion(quotePrefill.occasion));
    }
    if (quotePrefill.customLabel !== undefined) {
      setCustomizationOptionId(mapCustomOption(quotePrefill.customLabel));
    }
    if (quotePrefill.cartItems && quotePrefill.cartItems.length > 0) {
      setBagItemsSummary(quotePrefill.cartItems);
      const summaryText = quotePrefill.cartItems
        .map((ci) => `${ci.name} (${ci.qty} units @ ₹${ci.price})`)
        .join('; ');
      setNotes((prev) => prev || `Selected bag items: ${summaryText}`);
    }
    setQuotePrefill(null);
  }, [quotePrefill, setQuotePrefill, availableProducts]);

  const selectedProduct =
    availableProducts.find((p) => p.id === productId) ?? availableProducts[0];
  const selectedPackaging =
    PACKAGING_OPTIONS.find((p) => p.id === packagingOptionId) ?? PACKAGING_OPTIONS[2];
  const selectedCustom =
    CUSTOM_OPTIONS.find((c) => c.id === customizationOptionId) ?? CUSTOM_OPTIONS[2];

  const minOrderQty = selectedProduct?.moq ?? 20;
  const cleanQty = Math.max(minOrderQty, qty || minOrderQty);
  const baseSubtotal = (selectedProduct?.price ?? 0) * cleanQty;
  let discountRate = 0;
  if (cleanQty >= 300) discountRate = 0.15;
  else if (cleanQty >= 150) discountRate = 0.1;
  else if (cleanQty >= 50) discountRate = 0.05;

  const discountAmount = Math.round(baseSubtotal * discountRate);
  const packTotal = selectedPackaging.price * cleanQty;
  const customTotal = selectedCustom.price * cleanQty;
  const estimatedTotal = baseSubtotal - discountAmount + packTotal + customTotal;
  const perGift = Math.round(estimatedTotal / cleanQty);

  const executeSubmitQuote = async (activeUser: User) => {
    if (!selectedProduct) {
      setErrorMsg('Please select a catalogue product.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const quote = await submitQuote({
        productId: selectedProduct.id,
        qty: cleanQty,
        packagingOptionId,
        customizationOptionId,
        companyName,
        contactPerson: contactPerson.trim() || activeUser.displayName || 'Corporate Buyer',
        email: email.trim() || activeUser.email || '',
        phone,
        occasion,
        deliveryCity: deliveryCity.trim() || 'Bengaluru',
        expectedDate,
        notes,
      });
      setConfirmedQuote(quote);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save quotation request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct) {
      setErrorMsg('Please select a catalogue product.');
      return;
    }

    if (!user) {
      openAuthModal({
        tab: 'login',
        reason: 'Sign in or create an account to submit your official quotation request.',
        redirectTo: '/quote',
        onAuthenticated: async (signedInUser) => {
          if (signedInUser.emailVerified) {
            await executeSubmitQuote(signedInUser);
          } else {
            setErrorMsg(
              'Please verify your email address to submit your official quotation request.',
            );
          }
        },
      });
      return;
    }

    if (!user.emailVerified && !isEvaluator) {
      setErrorMsg(
        'Please verify your email address before submitting an official quotation.',
      );
      return;
    }

    await executeSubmitQuote(user);
  };

  return (
    <div id="quote-form-top">
      {/* EDITORIAL INTRO */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="max-w-2xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              B2B Corporate Enquiry
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Request a Tailored Quotation
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Share your gifting occasion, approximate quantity, and timeline. Calculated with live
              catalogue pricing and automatic volume tier discounts upon submission.
            </p>
          </div>
        </div>
      </section>

      {/* 12-COLUMN FORM + AUTOMATED QUOTATION SUMMARY */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 8 COLUMNS: QUOTATION FORM */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 flex flex-col gap-gutter-xl">
            {/* Group 1: Company & Contact Details */}
            <div className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-outline-variant">
              <h2 className="font-headline text-headline-md text-on-surface">
                Company &amp; Contact Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Company Name</span>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Aarav Sustainable Ventures"
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Contact Person</span>
                  <input
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Business Email</span>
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
                      placeholder="procurement@company.in"
                      className="w-full pl-10 pr-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Phone Number</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>
            </div>

            {/* Group 2: Gifting Requirements */}
            <div className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-outline-variant">
              <h2 className="font-headline text-headline-md text-on-surface">
                Gifting Requirements
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Gifting Occasion</span>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {OCCASION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Preferred Collection or Product
                  </span>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {availableProducts.map((p) => (
                      <option key={p.id} value={p.id} disabled={!p.inStock}>
                        {p.name} (₹{p.price.toLocaleString('en-IN')} · MOQ {p.moq}
                        {!p.inStock ? ' · Out of Stock' : ''})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Required Quantity (MOQ {minOrderQty})
                  </span>
                  <input
                    type="number"
                    min={minOrderQty}
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    onBlur={() => setQty((prev) => Math.max(minOrderQty, prev || minOrderQty))}
                    placeholder={`e.g. ${minOrderQty} units`}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md tabular-nums text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Packaging Option</span>
                  <select
                    value={packagingOptionId}
                    onChange={(e) => setPackagingOptionId(e.target.value as PackagingOptionId)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {PACKAGING_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                  <span className="font-label text-label-md text-on-surface">
                    Customization &amp; Branding
                  </span>
                  <select
                    value={customizationOptionId}
                    onChange={(e) => setCustomizationOptionId(e.target.value as CustomOptionId)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    {CUSTOM_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Group 3: Delivery & Notes */}
            <div className="flex flex-col gap-gutter-lg">
              <h2 className="font-headline text-headline-md text-on-surface">
                Delivery &amp; Branding Notes
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Delivery City / Locations
                  </span>
                  <input
                    type="text"
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    placeholder="e.g. Bengaluru & Mumbai"
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Expected Delivery Date
                  </span>
                  <input
                    type="date"
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Additional Requirements
                </span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share logo branding needs, multi-address dispatch details, or specific material preferences..."
                  className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              {!user ? (
                <div className="bg-surface-container border border-outline-variant rounded-sm p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                  <p className="font-body text-body-sm text-on-surface">
                    Sign in to submit your quotation and track approval status.
                  </p>
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() =>
                        openAuthModal({
                          tab: 'login',
                          reason: 'Sign in to submit your quotation and track approval status.',
                          redirectTo: '/quote',
                        })
                      }
                      className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
                    >
                      Customer Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openAuthModal({
                          tab: 'signup',
                          reason: 'Create an account to submit quotations and track approvals.',
                          redirectTo: '/quote',
                        })
                      }
                      className="px-gutter-md py-gutter-xs border border-secondary text-secondary rounded-sm font-label text-label-md"
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              ) : !user.emailVerified && !isEvaluator ? (
                <div className="bg-primary-container text-on-primary-container border border-primary rounded-sm p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                  <p className="font-body text-body-sm">
                    Verify your email ({user.email}) before submitting an official quotation.
                  </p>
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => void refreshCurrentUser()}
                      className="px-gutter-md py-gutter-xs border border-primary text-primary rounded-sm font-label text-label-md"
                    >
                      Refresh Status
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md"
                    >
                      Verify on Dashboard
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center px-gutter-xl py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container disabled:opacity-60 whitespace-nowrap"
                >
                  {submitting ? 'Calculating & Submitting...' : 'Generate & Submit Quotation'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      openAuthModal({
                        tab: 'login',
                        reason: 'Sign in to view your saved quotations in your Customer Dashboard.',
                        redirectTo: '/dashboard',
                      });
                    } else {
                      navigate('/dashboard');
                    }
                  }}
                  className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary whitespace-nowrap"
                >
                  View My Quotations
                </button>
              </div>

              {errorMsg && (
                <p className="font-body text-body-sm text-error" role="alert">
                  {errorMsg}
                </p>
              )}

              {confirmedQuote && (
                <div
                  className="bg-primary-container text-on-primary-container rounded-sm p-gutter-md flex flex-col gap-2"
                  role="status"
                >
                  <span className="font-label text-label-md">
                    Estimated Quotation Confirmed · Ref{' '}
                    <span className="font-mono">{confirmedQuote.ref}</span>
                  </span>
                  <p className="font-body text-body-sm">
                    Estimated total: ₹{confirmedQuote.total.toLocaleString('en-IN')}. Our corporate
                    desk will issue your Business-Approved Final Quotation within 24 business hours.
                  </p>
                  <div className="flex flex-wrap items-center gap-gutter-md pt-1">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="font-label text-label-md underline"
                    >
                      Print / Save Estimate
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard?tab=quotes')}
                      className="font-label text-label-md underline"
                    >
                      View in Dashboard
                    </button>
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* RIGHT 4 COLUMNS: AUTOMATED QUOTATION SUMMARY */}
          <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
              <span className="font-label text-label-sm uppercase px-gutter-sm py-0.5 rounded-sm bg-primary-container text-on-primary-container">
                Estimated Quotation
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-on-surface-variant">
                {confirmedQuote ? confirmedQuote.ref : 'PREVIEW'}
              </span>
            </div>

            <h3 className="font-headline text-headline-md text-on-surface">
              Automated Cost Summary
            </h3>

            <dl className="flex flex-col gap-gutter-sm border-b border-outline-variant pb-gutter-md">
              <div className="flex items-center justify-between">
                <dt className="font-body text-body-sm text-on-surface-variant">
                  Base Product Subtotal
                </dt>
                <dd className="font-mono text-mono-sm tabular-nums text-on-surface">
                  ₹{baseSubtotal.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-body text-body-sm text-on-surface-variant">
                  Bulk Tier Discount ({Math.round(discountRate * 100)}%)
                </dt>
                <dd className="font-mono text-mono-sm tabular-nums text-primary">
                  -₹{discountAmount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-body text-body-sm text-on-surface-variant">Packaging</dt>
                <dd className="font-mono text-mono-sm tabular-nums text-on-surface">
                  ₹{packTotal.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-body text-body-sm text-on-surface-variant">
                  Customization &amp; Branding
                </dt>
                <dd className="font-mono text-mono-sm tabular-nums text-on-surface">
                  ₹{customTotal.toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>

            <div className="flex items-baseline justify-between">
              <span className="font-title text-title-md text-on-surface">Estimated Total</span>
              <span className="font-headline text-headline-lg tabular-nums text-primary">
                ₹{estimatedTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="font-body text-body-sm">Estimated Per-Gift Cost</span>
              <span className="font-mono text-mono-sm tabular-nums">
                ₹{perGift.toLocaleString('en-IN')} / gift
              </span>
            </div>

            {bagItemsSummary && bagItemsSummary.length > 1 && (
              <div className="bg-surface border border-outline-variant rounded-sm p-gutter-sm flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-primary">
                  Included Bag Items ({bagItemsSummary.length})
                </span>
                <ul className="font-body text-body-sm text-on-surface-variant space-y-0.5">
                  {bagItemsSummary.map((ci) => (
                    <li key={ci.id} className="flex justify-between gap-2 tabular-nums">
                      <span className="truncate">{ci.name}</span>
                      <span>×{ci.qty}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-surface border border-outline-variant rounded-sm p-gutter-md flex flex-col gap-1 mt-gutter-xs">
              <span className="font-label text-label-sm uppercase text-on-surface">
                Estimate vs. Final Quotation
              </span>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Quotations are calculated from live catalogue prices with automatic volume tiers
                (50+: 5%, 150+: 10%, 300+: 15%).
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
