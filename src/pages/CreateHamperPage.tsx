import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import {
  HAMPER_BOX_OPTIONS,
  HAMPER_PIECES,
  STITCH_IMAGES,
  type CustomHamperRecord,
} from '../data/catalogue';

const OCCASIONS = [
  'Employee Welcome',
  'Client Appreciation',
  'Festive Gifting',
  'Executive Summit',
] as const;

const PIECE_CATEGORIES = [
  'All',
  'Home & Living',
  'Textiles',
  'Wellness',
  'Eco Essentials',
] as const;

const BRANDING_OPTIONS = [
  { id: 'Kraft Belly Band', title: 'Kraft Belly Band', subtitle: 'Logo printed in soy ink' },
  { id: 'Wooden Logo Tag', title: 'Wooden Logo Tag', subtitle: 'Engraved reclaimed wood' },
  { id: 'Seed-Paper Card', title: 'Seed-Paper Card', subtitle: 'Custom greeting message' },
] as const;

interface SelectedPiece {
  id: string;
  name: string;
  price: number;
  qty: number;
}

const DEFAULT_ITEMS: SelectedPiece[] = [
  { id: 'kulhad', name: 'Terracotta Kulhad Pair', price: 480, qty: 1 },
  { id: 'wellness', name: 'Herbal Soap & Diffuser', price: 540, qty: 1 },
  { id: 'journal', name: 'Cotton-Rag Journal', price: 590, qty: 1 },
];

export function CreateHamperPage() {
  const {
    navigate,
    user,
    submitCustomHamper,
    hamperInitialItems,
    setHamperInitialItems,
    openAuthModal,
    refreshCurrentUser,
    sendVerificationEmail,
  } = useStore();

  const [occasion, setOccasion] = useState<string>('Employee Welcome');
  const [boxId, setBoxId] = useState<string>(HAMPER_BOX_OPTIONS[0].id);
  const [catFilter, setCatFilter] = useState<string>('All');
  const [items, setItems] = useState<SelectedPiece[]>(DEFAULT_ITEMS);
  const [batchQty, setBatchQty] = useState<number>(50);
  const [companyCity, setCompanyCity] = useState<string>('');
  const [branding, setBranding] = useState<string[]>(['Kraft Belly Band', 'Seed-Paper Card']);
  const [giftMessage, setGiftMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedHamper, setConfirmedHamper] = useState<CustomHamperRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (hamperInitialItems && hamperInitialItems.length > 0) {
      setItems(hamperInitialItems);
      setHamperInitialItems(null);
    }
  }, [hamperInitialItems, setHamperInitialItems]);

  const selectedBox = HAMPER_BOX_OPTIONS.find((b) => b.id === boxId) ?? HAMPER_BOX_OPTIONS[0];
  const visiblePieces =
    catFilter === 'All'
      ? HAMPER_PIECES
      : HAMPER_PIECES.filter((piece) => piece.category === catFilter);

  const totalItemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const itemsSubtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const basePerHamper = selectedBox.price + itemsSubtotal;
  const cleanBatchQty = Math.max(20, batchQty || 20);
  let discountRate = 0;
  if (cleanBatchQty >= 300) discountRate = 0.15;
  else if (cleanBatchQty >= 150) discountRate = 0.1;
  else if (cleanBatchQty >= 50) discountRate = 0.05;
  const grossBatchSubtotal = basePerHamper * cleanBatchQty;
  const discountAmount = Math.round(grossBatchSubtotal * discountRate);
  const batchTotal = grossBatchSubtotal - discountAmount;
  const netPerHamper = Math.round(batchTotal / cleanBatchQty);

  const addPiece = (piece: (typeof HAMPER_PIECES)[number]) => {
    setConfirmedHamper(null);
    setErrorMsg(null);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === piece.id);
      if (existing) {
        return prev.map((i) => (i.id === piece.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { id: piece.id, name: piece.name, price: piece.price, qty: 1 }];
    });
  };

  const adjustPieceQty = (id: string, delta: number) => {
    setConfirmedHamper(null);
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const toggleBranding = (id: string) => {
    setBranding((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]));
  };

  const executeSubmitHamper = async (activeUser: User) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const hamper = await submitCustomHamper({
        occasion,
        boxId,
        batchQty: cleanBatchQty,
        companyCity: companyCity.trim() || activeUser.displayName || 'Corporate Client',
        brandingOptions: branding,
        giftMessage,
        items: items.map((item) => ({ id: item.id, qty: item.qty })),
      });
      setConfirmedHamper(hamper);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit hamper quotation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestQuote = async () => {
    if (items.length === 0) {
      setErrorMsg('Please select at least one handcrafted piece for your custom hamper.');
      return;
    }

    if (!user) {
      setErrorMsg(null);
      openAuthModal({
        tab: 'signup',
        reason: 'Sign in or create an account to save your custom hamper quotation.',
        redirectTo: '/create-hamper',
        onAuthenticated: async (signedInUser) => {
          if (signedInUser.emailVerified) {
            await executeSubmitHamper(signedInUser);
          } else {
            setErrorMsg(
              'Please verify your email address to complete saving your custom hamper quotation.',
            );
          }
        },
      });
      return;
    }

    if (!user.emailVerified) {
      setErrorMsg('Please verify your email address before saving your custom hamper.');
      return;
    }

    await executeSubmitHamper(user);
  };

  return (
    <div id="builder-top" className="pb-20 lg:pb-0">
      {/* EDITORIAL INTRO & PROGRESS BAR */}
      <section className="bg-surface-container-low border-b border-outline-variant py-gutter-xl lg:py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-end">
            <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Bespoke B2B Hamper Builder
              </span>
              <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Curate a Gift That Feels Personal.
              </h1>
              <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
                Select your occasion, pair sustainable handcrafted pieces, and add subtle corporate
                branding. Request a formal quotation once your curation is ready.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-4 gap-gutter-md border-t border-outline-variant pt-gutter-md lg:border-t-0 lg:pt-0">
              <div className="flex flex-col gap-gutter-xs border-t-2 border-primary pt-gutter-xs">
                <span className="font-label text-label-md tabular-nums text-primary">01</span>
                <span className="font-label text-label-md text-on-surface">Occasion</span>
              </div>
              <div className="flex flex-col gap-gutter-xs border-t-2 border-primary pt-gutter-xs">
                <span className="font-label text-label-md tabular-nums text-primary">02</span>
                <span className="font-label text-label-md text-on-surface">Products</span>
              </div>
              <div
                className={`flex flex-col gap-gutter-xs border-t-2 pt-gutter-xs ${
                  branding.length > 0 || companyCity.trim()
                    ? 'border-primary'
                    : 'border-outline-variant'
                }`}
              >
                <span
                  className={`font-label text-label-md tabular-nums ${
                    branding.length > 0 || companyCity.trim()
                      ? 'text-primary'
                      : 'text-on-surface-variant'
                  }`}
                >
                  03
                </span>
                <span className="font-label text-label-md text-on-surface">Branding</span>
              </div>
              <div
                className={`flex flex-col gap-gutter-xs border-t-2 pt-gutter-xs ${
                  confirmedHamper ? 'border-primary' : 'border-outline-variant'
                }`}
              >
                <span
                  className={`font-label text-label-md tabular-nums ${
                    confirmedHamper ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  04
                </span>
                <span
                  className={`font-label text-label-md ${
                    confirmedHamper ? 'text-on-surface' : 'text-on-surface-variant'
                  }`}
                >
                  Quotation
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN 12-COLUMN HAMPER BUILDER WORKSPACE */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 8 COLUMNS: STEPS 1, 2, 3 */}
          <div className="lg:col-span-8 flex flex-col gap-section-md">
            {/* STEP 1 */}
            <div className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-outline-variant">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
                  Step 01
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Occasion &amp; Presentation
                </h2>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">Gifting Occasion</span>
                <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Gifting Occasion">
                  {OCCASIONS.map((occ) => {
                    const active = occasion === occ;
                    return (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setOccasion(occ)}
                        className={
                          active
                            ? 'px-gutter-md py-gutter-sm rounded-sm border border-primary bg-primary-container text-on-primary-container font-label text-label-md transition-colors duration-state-change whitespace-nowrap'
                            : 'px-gutter-md py-gutter-sm rounded-sm border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-md hover:border-secondary transition-colors duration-state-change whitespace-nowrap'
                        }
                      >
                        {occ}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Select Keepsake Packaging
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
                  {HAMPER_BOX_OPTIONS.map((box) => {
                    const active = box.id === boxId;
                    return (
                      <button
                        key={box.id}
                        type="button"
                        onClick={() => setBoxId(box.id)}
                        className={
                          active
                            ? 'text-left p-gutter-md rounded-sm border-2 border-primary bg-surface-container-low flex flex-col justify-between gap-gutter-sm h-full transition-colors duration-state-change'
                            : 'text-left p-gutter-md rounded-sm border border-outline-variant bg-surface-container-low flex flex-col justify-between gap-gutter-sm h-full hover:border-secondary transition-colors duration-state-change'
                        }
                      >
                        <div>
                          <span className="font-title text-title-md text-on-surface block mb-gutter-xs">
                            {box.shortName}
                          </span>
                          <p className="font-body text-body-sm text-on-surface-variant">{box.desc}</p>
                        </div>
                        <span
                          className={`font-label text-label-md tabular-nums ${
                            active ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          +₹{box.price} / unit
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* STEP 2 */}
            <div className="flex flex-col gap-gutter-lg pb-gutter-xl border-b border-outline-variant">
              <div className="flex flex-col gap-gutter-md">
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
                    Step 02
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                    Select Handcrafted Pieces
                  </h2>
                </div>

                <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Filter products by category">
                  {PIECE_CATEGORIES.map((cat) => {
                    const active = catFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCatFilter(cat)}
                        className={
                          active
                            ? 'px-gutter-md py-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-md whitespace-nowrap'
                            : 'px-gutter-md py-gutter-xs rounded-sm bg-surface-container text-on-surface font-label text-label-md hover:bg-surface-container-high whitespace-nowrap'
                        }
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                {visiblePieces.map((piece) => {
                  const selectedItem = items.find((i) => i.id === piece.id);
                  const currentQty = selectedItem?.qty ?? 0;
                  return (
                    <article
                      key={piece.id}
                      className={`bg-surface rounded-sm overflow-hidden flex flex-col h-full border ${
                        currentQty > 0 ? 'border-primary' : 'border-outline-variant'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-surface-container overflow-hidden">
                        <SafeImage src={piece.img} alt={piece.name} loading="lazy" className="w-full h-full object-cover" />
                      </div>
                      <div className="p-gutter-md flex-1 flex flex-col justify-between gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <div className="flex items-center justify-between gap-gutter-xs">
                            <span className="font-label text-label-sm uppercase text-on-surface-variant">
                              {piece.category}
                            </span>
                            {currentQty > 0 && (
                              <span className="font-label text-label-sm text-primary tabular-nums">
                                In Hamper · ×{currentQty}
                              </span>
                            )}
                          </div>
                          <h3 className="font-title text-title-md text-on-surface">{piece.name}</h3>
                          <p className="font-body text-body-sm text-on-surface-variant">{piece.desc}</p>
                        </div>
                        <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-md tabular-nums text-on-surface">
                            ₹{piece.price.toLocaleString('en-IN')}
                          </span>
                          {currentQty > 0 ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => adjustPieceQty(piece.id, -1)}
                                aria-label={`Decrease quantity for ${piece.name}`}
                                className="w-9 h-9 rounded-sm border border-outline-variant text-on-surface hover:bg-surface-container flex items-center justify-center font-label text-label-md"
                              >
                                −
                              </button>
                              <span className="w-7 text-center font-label text-label-md tabular-nums text-on-surface">
                                {currentQty}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustPieceQty(piece.id, 1)}
                                aria-label={`Increase quantity for ${piece.name}`}
                                className="w-9 h-9 rounded-sm border border-outline-variant text-on-surface hover:bg-surface-container flex items-center justify-center font-label text-label-md"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addPiece(piece)}
                              className="px-gutter-md py-gutter-xs rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container transition-colors duration-state-change"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* STEP 3 */}
            <div className="flex flex-col gap-gutter-lg">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
                  Step 03
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Personalization &amp; Batch Details
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Estimated Hamper Quantity (MOQ 20)
                  </span>
                  <input
                    type="number"
                    min={20}
                    value={batchQty}
                    onChange={(e) => setBatchQty(Number(e.target.value))}
                    onBlur={() => setBatchQty((prev) => Math.max(20, prev || 20))}
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md tabular-nums text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Volume discounts apply automatically (50+: 5%, 150+: 10%, 300+: 15%).
                  </span>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">
                    Company Name &amp; Delivery City
                  </span>
                  <input
                    type="text"
                    value={companyCity}
                    onChange={(e) => setCompanyCity(e.target.value)}
                    placeholder="e.g. Studio Prakriti, Bengaluru"
                    className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Used for freight estimation and formal quotation.
                  </span>
                </label>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Branding &amp; Finish Options
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  {BRANDING_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-start gap-gutter-sm p-gutter-md rounded-sm bg-surface-container-low border border-outline-variant cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={branding.includes(opt.id)}
                        onChange={() => toggleBranding(opt.id)}
                        className="mt-0.5 rounded-sm text-primary focus:ring-primary border-outline"
                      />
                      <div>
                        <span className="font-title text-title-md text-on-surface block">
                          {opt.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {opt.subtitle}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Gift Card Message</span>
                <textarea
                  rows={3}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Write a warm note for your recipients..."
                  className="w-full px-gutter-md py-gutter-sm bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: STICKY SUMMARY */}
          <aside
            id="hamper-summary"
            className="lg:col-span-4 lg:sticky lg:top-28 bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden"
          >
            <div className="aspect-[16/9] bg-surface-container overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.hamperBuilderFlatlay}
                alt="Custom hamper preview flatlay"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="border-b border-outline-variant pb-gutter-md">
                <span className="font-label text-label-sm uppercase text-primary block mb-gutter-xs">
                  {occasion}
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">Your Custom Hamper</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
                  {selectedBox.name} (₹{selectedBox.price})
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface">Included Pieces</span>
                  <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
                {items.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant py-gutter-sm">
                    Select handcrafted pieces from Step 02 to assemble your hamper.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-gutter-sm divide-y divide-outline-variant">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="pt-gutter-sm flex items-center justify-between gap-gutter-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-body text-body-sm text-on-surface truncate">
                            {item.name}
                          </p>
                          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                            ₹{item.price.toLocaleString('en-IN')} × {item.qty}
                          </span>
                        </div>
                        <div className="flex items-center gap-gutter-xs shrink-0">
                          <button
                            type="button"
                            onClick={() => adjustPieceQty(item.id, -1)}
                            aria-label={`Decrease quantity for ${item.name}`}
                            className="w-9 h-9 rounded-sm border border-outline-variant text-on-surface hover:bg-surface-container flex items-center justify-center font-label text-label-md"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustPieceQty(item.id, 1)}
                            aria-label={`Increase quantity for ${item.name}`}
                            className="w-9 h-9 rounded-sm border border-outline-variant text-on-surface hover:bg-surface-container flex items-center justify-center font-label text-label-md"
                          >
                            +
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-surface-container p-gutter-md rounded-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Per-Hamper Net Estimate
                  </span>
                  <span className="font-title text-title-md tabular-nums text-on-surface">
                    ₹{netPerHamper.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Batch Quantity
                  </span>
                  <span className="font-label text-label-md tabular-nums text-on-surface">
                    {cleanBatchQty} units
                  </span>
                </div>
                {discountRate > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-sm text-on-surface-variant">
                      Volume Tier Discount ({Math.round(discountRate * 100)}%)
                    </span>
                    <span className="font-label text-label-md tabular-nums text-primary">
                      -₹{discountAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="pt-gutter-sm mt-gutter-xs border-t border-outline-variant flex items-baseline justify-between">
                  <span className="font-label text-label-lg text-on-surface">Estimated Total</span>
                  <span className="font-headline text-headline-md tabular-nums text-primary">
                    ₹{batchTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {!user ? (
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        tab: 'login',
                        reason: 'Sign in to save your custom hamper quotation.',
                        redirectTo: '/create-hamper',
                      })
                    }
                    className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-secondary text-on-secondary rounded-sm font-label text-label-md hover:bg-on-surface"
                  >
                    Sign In to Save Hamper Quote
                  </button>
                ) : !user.emailVerified ? (
                  <div className="flex flex-col gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyFeedback(null);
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
                      className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-primary-container text-on-primary-container border border-primary rounded-sm font-label text-label-md"
                    >
                      Resend Verification Email
                    </button>
                    <div className="grid grid-cols-2 gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => void refreshCurrentUser()}
                        className="w-full inline-flex items-center justify-center px-gutter-sm py-gutter-xs border border-outline-variant rounded-sm font-label text-label-sm text-secondary hover:bg-surface-container"
                      >
                        Refresh Status
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="w-full inline-flex items-center justify-center px-gutter-sm py-gutter-xs border border-outline-variant rounded-sm font-label text-label-sm text-on-surface hover:bg-surface-container"
                      >
                        Customer Dashboard
                      </button>
                    </div>
                    {verifyFeedback && (
                      <p className="font-body text-body-sm text-primary" role="status">
                        {verifyFeedback}
                      </p>
                    )}
                  </div>
                ) : null}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleRequestQuote}
                  className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container disabled:opacity-60"
                >
                  {submitting ? 'Submitting Quotation...' : 'Request Hamper Quotation'}
                </button>

                {errorMsg && (
                  <p className="font-body text-body-sm text-error text-center" role="alert">
                    {errorMsg}
                  </p>
                )}

                {confirmedHamper && (
                  <div
                    className="bg-primary-container text-on-primary-container rounded-sm p-gutter-md flex flex-col gap-1"
                    role="status"
                  >
                    <span className="font-label text-label-md">
                      Hamper Quotation Saved · Ref{' '}
                      <span className="font-mono">{confirmedHamper.quoteRef}</span>
                    </span>
                    <p className="font-body text-body-sm">
                      Hamper specification prepared. Our B2B team responds within 24 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/orders')}
                      className="self-start font-label text-label-md underline mt-1"
                    >
                      Track in Bulk Orders
                    </button>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
      {/* COMPACT MOBILE STICKY SUMMARY BAR */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-surface-container-low border-t border-outline-variant px-gutter-md py-2.5 flex items-center justify-between gap-gutter-md shadow-[0_-4px_16px_rgba(47,20,5,0.08)]">
        <div className="min-w-0">
          <div className="font-title text-title-md tabular-nums text-on-surface">
            ₹{batchTotal.toLocaleString('en-IN')}
          </div>
          <div className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {totalItemCount} pcs · ₹{netPerHamper.toLocaleString('en-IN')}/hamper
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            document.getElementById('hamper-summary')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="px-gutter-lg py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container whitespace-nowrap shrink-0"
        >
          Review &amp; Quote
        </button>
      </div>
    </div>
  );
}
