import { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import {
  HAMPER_PIECES,
  scoreProduct,
  type RecommendationBrief,
  type ScoredRecommendation,
} from '../data/catalogue';

const DEFAULT_BRIEF: RecommendationBrief = {
  occasion: 'Client Appreciation',
  budget: 1800,
  qty: 50,
  recipient: 'Leadership & VIP Clients',
  category: 'Any',
  sustainability: 'Handcrafted Natural',
  custom: 'Logo Belly Band',
  notes: '',
};

interface AiBriefResponse {
  curationSummary: string;
  packagingTip: string;
  productInsights: { productId: string; aiNote: string }[];
}

export function RecommendationsPage() {
  const { navigate, liveCatalogue, setQuotePrefill, setHamperInitialItems } = useStore();
  const [brief, setBrief] = useState<RecommendationBrief>(DEFAULT_BRIEF);
  const [ranked, setRanked] = useState<ScoredRecommendation[]>(() =>
    liveCatalogue
      .filter((p) => p.inStock)
      .map((p) => scoreProduct(p, DEFAULT_BRIEF))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5),
  );
  const [aiResult, setAiResult] = useState<AiBriefResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const pool = liveCatalogue.filter((p) => p.inStock);
    const localRanked = pool
      .map((p) => scoreProduct(p, brief))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    setRanked(localRanked);

    fetch('/api/recommendations/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(brief),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ranked?: ScoredRecommendation[] } | null) => {
        if (!cancelled && data?.ranked?.length) {
          setRanked(data.ranked);
        }
      })
      .catch(() => {
        // Local weighted score remains active if backend poll fails
      });

    return () => {
      cancelled = true;
    };
  }, [brief, liveCatalogue]);

  const handleCombineInHamper = () => {
    const pickedIds = new Set<string>();
    const pieces: { id: string; name: string; price: number; qty: number }[] = [];
    for (const rec of ranked.slice(0, 3)) {
      const words = rec.product.name
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const match =
        HAMPER_PIECES.find(
          (hp) => !pickedIds.has(hp.id) && words.some((w) => hp.name.toLowerCase().includes(w)),
        ) ?? HAMPER_PIECES.find((hp) => !pickedIds.has(hp.id) && hp.category === rec.product.category);
      if (match) {
        pickedIds.add(match.id);
        pieces.push({ id: match.id, name: match.name, price: match.price, qty: 1 });
      }
    }
    if (pieces.length > 0) {
      setHamperInitialItems(pieces);
    }
    navigate('/create-hamper');
  };

  const handleGenerateAiNotes = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/recommendations/ai-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(brief),
      });
      const data = (await res.json()) as AiBriefResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI recommendation');
      }
      setAiResult(data);
    } catch (err) {
      setAiResult(null);
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI gifting curator');
    } finally {
      setAiLoading(false);
    }
  };

  const handleReset = () => {
    setBrief(DEFAULT_BRIEF);
    setAiResult(null);
    setAiError(null);
  };

  const getAiNote = (productId: string) => {
    return aiResult?.productInsights.find((ins) => ins.productId === productId)?.aiNote;
  };

  return (
    <div id="rec-top">
      {/* EDITORIAL HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="max-w-2xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Corporate Gift Finder
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Find Gifts Matched to Your Brief
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Share your occasion, budget, quantity, and material priorities to compare handcrafted
              corporate gift sets curated for your team.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change hover:bg-secondary hover:text-on-secondary whitespace-nowrap self-start lg:self-auto"
          >
            Browse Full Catalogue
          </button>
        </div>
      </section>

      {/* 12-COLUMN BRIEF + RANKED RECOMMENDATIONS */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 4 COLUMNS: CUSTOMER REQUIREMENTS */}
          <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="border-b border-outline-variant pb-gutter-md flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Gifting Brief</h2>
              <button
                type="button"
                onClick={handleReset}
                className="font-label text-label-md text-primary hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Gifting Occasion</span>
                <select
                  value={brief.occasion}
                  onChange={(e) => setBrief((prev) => ({ ...prev, occasion: e.target.value }))}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="Employee Onboarding">Employee Onboarding</option>
                  <option value="Client Appreciation">Client Appreciation</option>
                  <option value="Festive Gifting">Festive Gifting</option>
                  <option value="Corporate Events">Corporate Events &amp; Conferences</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface">
                    Budget per Gift (INR)
                  </span>
                  <span className="font-label text-label-md tabular-nums text-primary">
                    ₹{brief.budget.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={800}
                  max={5000}
                  step={100}
                  value={brief.budget}
                  onChange={(e) =>
                    setBrief((prev) => ({ ...prev, budget: Number(e.target.value) }))
                  }
                  className="w-full accent-primary"
                />
                <div className="flex justify-between font-body text-body-sm text-on-surface-variant tabular-nums">
                  <span>₹800</span>
                  <span>₹5,000</span>
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Required Quantity</span>
                <input
                  type="number"
                  min={15}
                  max={1000}
                  value={brief.qty}
                  onChange={(e) =>
                    setBrief((prev) => ({ ...prev, qty: Math.max(1, Number(e.target.value) || 25) }))
                  }
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md tabular-nums text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Recipient Type</span>
                <select
                  value={brief.recipient}
                  onChange={(e) => setBrief((prev) => ({ ...prev, recipient: e.target.value }))}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="Leadership & VIP Clients">Leadership &amp; VIP Clients</option>
                  <option value="New Hires">New Hires &amp; Remote Teams</option>
                  <option value="All-Hands Employees">All-Hands Employees</option>
                  <option value="Event Attendees">Event &amp; Conference Guests</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Product Category Preference
                </span>
                <select
                  value={brief.category}
                  onChange={(e) => setBrief((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="Any">Open to All Categories</option>
                  <option value="Home & Living">Home &amp; Living</option>
                  <option value="Textiles">Textiles</option>
                  <option value="Wellness">Wellness</option>
                  <option value="Eco Essentials">Eco Essentials</option>
                  <option value="Corporate Gifts">Corporate Gifts &amp; Hampers</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Sustainability Priority
                </span>
                <select
                  value={brief.sustainability}
                  onChange={(e) =>
                    setBrief((prev) => ({ ...prev, sustainability: e.target.value }))
                  }
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="Plastic-Free">Plastic-Free Packaging &amp; Zero-Waste</option>
                  <option value="Handcrafted Natural">
                    Handcrafted Clay, Cane &amp; Natural Fibers
                  </option>
                  <option value="Organic Cotton">Unbleached Organic Textiles</option>
                  <option value="Upcycled Paper">Tree-Free Cotton-Rag &amp; Bamboo</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Customization Requirement
                </span>
                <select
                  value={brief.custom}
                  onChange={(e) => setBrief((prev) => ({ ...prev, custom: e.target.value }))}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="Logo Belly Band">Custom Kraft Belly Band + Logo</option>
                  <option value="Greeting Card">Printed Corporate Greeting Card</option>
                  <option value="Wooden Tag">Engraved Wooden Brand Tag</option>
                  <option value="None">No Branding Required</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Additional Brief Notes (Optional)
                </span>
                <textarea
                  rows={2}
                  value={brief.notes || ''}
                  onChange={(e) => setBrief((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="e.g. Regional craft theme, multi-city remote team dispatch..."
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGenerateAiNotes}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change hover:bg-on-primary-container disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>{aiLoading ? 'Analyzing Gifting Brief...' : 'Generate AI Curation Note'}</span>
            </button>

            <div className="pt-gutter-sm border-t border-outline-variant">
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                Recommendations re-rank automatically as you adjust any criterion. Weights: Budget
                fit (35%), Material &amp; Sustainability (25%), Occasion &amp; Recipient (25%), MOQ
                &amp; Branding (15%).
              </p>
            </div>
          </aside>

          {/* RIGHT 8 COLUMNS: RANKED RECOMMENDATIONS */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
              <div>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Ranked Matches for Your Team
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  Showing ranked matches for {brief.occasion} · {brief.qty} units · up to ₹
                  {brief.budget.toLocaleString('en-IN')}/gift
                </p>
              </div>
              <button
                type="button"
                onClick={handleCombineInHamper}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary whitespace-nowrap self-start sm:self-auto"
              >
                Combine in Hamper
              </button>
            </div>

            {aiError && (
              <div
                className="bg-surface-container-low border border-error rounded-sm p-gutter-md flex items-start gap-gutter-sm"
                role="alert"
              >
                <span className="material-symbols-outlined text-error text-title-md shrink-0" aria-hidden="true">
                  error_outline
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-error">
                    AI Curation Unavailable
                  </span>
                  <p className="font-body text-body-sm text-on-surface">{aiError}</p>
                </div>
              </div>
            )}

            {aiResult && (
              <div className="bg-primary-container text-on-primary-container border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span className="font-label text-label-sm uppercase">
                    Kottravai AI Curator Summary
                  </span>
                </div>
                <p className="font-body text-body-md">{aiResult.curationSummary}</p>
                {aiResult.packagingTip && (
                  <p className="font-body text-body-sm border-t border-outline-variant/60 pt-gutter-sm">
                    <strong>Packaging &amp; Branding Tip:</strong> {aiResult.packagingTip}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col gap-gutter-lg">
              {ranked.map((item, idx) => {
                const aiNote = getAiNote(item.product.id);
                return (
                  <article
                    key={item.product.id}
                    className="bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden grid grid-cols-1 md:grid-cols-12"
                  >
                    <div className="md:col-span-4 aspect-[4/3] md:aspect-auto bg-surface-container overflow-hidden">
                      <SafeImage
                        src={item.product.img}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="md:col-span-8 p-gutter-lg flex flex-col justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-md text-on-surface-variant">
                            #{idx + 1} · {item.product.category}
                          </span>
                          <span className="font-label text-label-md tabular-nums text-primary">
                            {item.score}% match
                          </span>
                        </div>
                        <h3 className="font-headline text-headline-md text-on-surface">
                          {item.product.name}
                        </h3>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {item.product.shortDesc}
                        </p>
                      </div>

                      <div className="bg-surface border border-outline-variant rounded-sm p-gutter-sm flex flex-col gap-1">
                        <span className="font-label text-label-md text-on-surface-variant">
                          Why it fits
                        </span>
                        <p className="font-body text-body-sm text-on-surface">
                          {item.reasons.join(' · ')}
                        </p>
                        {aiNote && (
                          <p className="font-body text-body-sm text-primary border-t border-outline-variant pt-1 mt-1">
                            <strong>Curator Note:</strong> {aiNote}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs border-t border-outline-variant">
                        <span className="font-label text-label-md tabular-nums text-on-surface">
                          ₹{item.product.price.toLocaleString('en-IN')} / unit ·{' '}
                          <span className="text-body-sm font-normal text-on-surface-variant">
                            MOQ {item.product.moq}
                          </span>
                        </span>
                        <div className="flex items-center gap-gutter-md">
                          <button
                            type="button"
                            onClick={() => navigate(`/product/${item.product.id}`)}
                            className="font-label text-label-md text-on-surface hover:text-primary underline whitespace-nowrap"
                          >
                            Inspect Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setQuotePrefill({
                                productId: item.product.id,
                                productPrice: item.product.price,
                                qty: Math.max(20, brief.qty),
                                occasion: brief.occasion,
                                customLabel: brief.custom,
                              });
                              navigate('/quote');
                            }}
                            className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
                          >
                            Estimate Quote
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
