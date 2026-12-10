import { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { HAMPER_PIECES } from '../data/catalogue';

interface ProductDetailsPageProps {
  productId?: string;
}

const CUSTOM_OPTIONS = [
  'Custom kraft belly band with company logo',
  'Engraved reclaimed wood gift tag',
  'Printed seed-paper welcome card',
];

export function ProductDetailsPage({ productId }: ProductDetailsPageProps) {
  const {
    navigate,
    liveCatalogue,
    addToCart,
    setQuotePrefill,
    setShopCategoryFilter,
    setHamperInitialItems,
  } = useStore();

  const product = liveCatalogue.find((p) => p.id === productId) ?? liveCatalogue[0];
  const [selectedThumbIdx, setSelectedThumbIdx] = useState(0);
  const [qty, setQty] = useState(product.moq);
  const [selectedCustom, setSelectedCustom] = useState<string[]>([
    CUSTOM_OPTIONS[0],
    CUSTOM_OPTIONS[2],
  ]);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setSelectedThumbIdx(0);
    setQty(product.moq);
    setFeedback(null);
  }, [product.id, product.moq]);

  const activeImage = product.gallery[selectedThumbIdx] ?? product.gallery[0];
  const qtyPresets = Array.from(new Set([product.moq, 50, 100, 250])).sort((a, b) => a - b);
  const cleanQty = Math.max(product.moq, qty || product.moq);
  const estimatedSubtotal = cleanQty * product.price;

  const sameCat = liveCatalogue.filter(
    (p) => p.id !== product.id && p.category === product.category,
  );
  const relatedProducts = (
    sameCat.length >= 4 ? sameCat : liveCatalogue.filter((p) => p.id !== product.id)
  ).slice(0, 4);

  const toggleCustomOption = (opt: string) => {
    setSelectedCustom((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt],
    );
  };

  const handleAddToBag = () => {
    addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      qty: cleanQty,
      moq: product.moq,
      img: product.img,
    });
    setFeedback(
      `Added ${cleanQty} units of ${product.name} to your gifting bag. You can proceed to quotation anytime.`,
    );
  };

  const handleRequestBulkQuote = () => {
    addToCart({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      qty: cleanQty,
      moq: product.moq,
      img: product.img,
    });
    setQuotePrefill({
      productId: product.id,
      productPrice: product.price,
      qty: cleanQty,
      customLabel: selectedCustom.join(', '),
    });
    navigate('/quote');
  };

  const handleAddToHamper = () => {
    const words = product.name
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const matchedPiece =
      HAMPER_PIECES.find((hp) =>
        words.some((w) => hp.name.toLowerCase().includes(w)),
      ) ??
      HAMPER_PIECES.find((hp) => hp.category === product.category) ??
      HAMPER_PIECES[0];

    setHamperInitialItems([
      { id: matchedPiece.id, name: matchedPiece.name, price: matchedPiece.price, qty: 1 },
    ]);
    navigate('/create-hamper');
  };

  const handleRequestSampleKit = () => {
    setQuotePrefill({
      productId: product.id,
      productPrice: product.price,
      qty: product.moq,
      customLabel: 'Sample Kit Evaluation',
    });
    navigate('/quote');
  };

  return (
    <div id="product-top" className="pb-20 lg:pb-0">
      {/* BREADCRUMB */}
      <nav aria-label="Breadcrumb" className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-lg pb-gutter-md">
        <ol className="flex flex-wrap items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant">
          <li>
            <button type="button" onClick={() => navigate('/')} className="hover:text-primary">
              Home
            </button>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <button
              type="button"
              onClick={() => {
                setShopCategoryFilter(product.category);
                navigate('/shop');
              }}
              className="hover:text-primary"
            >
              {product.category}
            </button>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-on-surface" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* PRODUCT GALLERY + DETAILS */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pb-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 7 COLUMNS: GALLERY */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <div className="aspect-[4/3] bg-surface-container rounded-sm overflow-hidden">
              <SafeImage
                key={activeImage.src}
                src={activeImage.src}
                alt={activeImage.alt}
                fetchPriority="high"
                className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover"
              />
            </div>

            <div className="grid grid-cols-4 gap-gutter-md" role="group" aria-label="Product gallery thumbnails">
              {product.gallery.map((thumb, idx) => {
                const isSelected = idx === selectedThumbIdx;
                return (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setSelectedThumbIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={
                      isSelected
                        ? 'aspect-[4/3] rounded-sm overflow-hidden border-2 border-primary bg-surface-container'
                        : 'aspect-[4/3] rounded-sm overflow-hidden border border-outline-variant bg-surface-container hover:border-secondary'
                    }
                  >
                    <SafeImage src={thumb.src} alt={thumb.alt} className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT 5 COLUMNS: PRODUCT INFORMATION */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  {product.category}
                </span>
                <div className="flex items-center gap-gutter-sm">
                  {!product.inStock && (
                    <span className="font-label text-label-sm uppercase px-2 py-0.5 rounded-sm bg-error-container text-on-error-container">
                      Out of Stock
                    </span>
                  )}
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {product.sku}
                  </span>
                </div>
              </div>

              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-gutter-md pt-gutter-xs">
                <span className="font-headline text-headline-md tabular-nums text-on-surface">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  per set · MOQ {product.moq} sets ·{' '}
                  <span className={product.inStock ? 'text-success' : 'text-error'}>
                    {product.inStock ? 'Ready for Batching' : 'Currently Out of Stock'}
                  </span>
                </span>
              </div>
            </div>

            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {product.fullDesc}
            </p>

            {/* Quantity & Volume Tiers */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Select Quantity</span>
                <span className="font-label text-label-md tabular-nums text-primary">
                  Est. ₹{estimatedSubtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                {qtyPresets.map((preset) => {
                  const active = cleanQty === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQty(preset)}
                      className={
                        active
                          ? 'px-gutter-md py-gutter-xs rounded-sm border border-primary bg-primary-container text-on-primary-container font-label text-label-md tabular-nums'
                          : 'px-gutter-md py-gutter-xs rounded-sm border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-md tabular-nums hover:border-secondary'
                      }
                    >
                      {preset}
                    </button>
                  );
                })}

                <label className="sr-only" htmlFor="custom-qty">
                  Custom quantity
                </label>
                <input
                  id="custom-qty"
                  type="number"
                  min={product.moq}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  onBlur={() => setQty((prev) => Math.max(product.moq, prev || product.moq))}
                  className="w-24 px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm tabular-nums text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                Custom volume pricing is provided on quotation for 100+ sets.
              </p>
            </div>

            {/* Customization Options */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Corporate Customization</span>
              <div className="flex flex-col gap-gutter-xs">
                {CUSTOM_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-gutter-sm p-gutter-sm rounded-sm bg-surface-container-low border border-outline-variant cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCustom.includes(opt)}
                      onChange={() => toggleCustomOption(opt)}
                      className="rounded-sm text-primary focus:ring-primary border-outline"
                    />
                    <span className="font-body text-body-sm text-on-surface">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Primary & Secondary B2B Actions */}
            <div id="bulk-enquiry-actions" className="flex flex-col gap-gutter-sm pt-gutter-sm">
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleRequestBulkQuote}
                  className="flex-1 inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {product.inStock ? 'Request Bulk Quote' : 'Currently Unavailable'}
                </button>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAddToBag}
                  className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-surface-container-low text-on-surface border border-outline-variant rounded-sm font-label text-label-lg transition-colors duration-state-change hover:bg-surface-container disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Add to Bag
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleAddToHamper}
                  className="font-label text-label-md text-secondary hover:text-primary underline underline-offset-4 whitespace-nowrap"
                >
                  Add to Custom Hamper
                </button>
                <button
                  type="button"
                  onClick={handleRequestSampleKit}
                  className="font-label text-label-md text-on-surface-variant hover:text-primary underline underline-offset-4 whitespace-nowrap"
                >
                  Request Sample Kit
                </button>
              </div>

              <p className="font-body text-body-sm text-on-surface-variant">
                GST tax invoice included · Pan-India single or multi-address corporate dispatch.
              </p>
            </div>

            {feedback && (
              <div
                className="bg-primary-container text-on-primary-container p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md"
                role="status"
              >
                <p className="font-body text-body-sm">{feedback}</p>
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="font-label text-label-md underline whitespace-nowrap shrink-0"
                >
                  View Bag
                </button>
              </div>
            )}

            {/* Materials & Specifications */}
            <div className="border-t border-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                Materials &amp; Specifications
              </h2>
              <dl className="grid grid-cols-1 gap-gutter-sm divide-y divide-outline-variant">
                <div className="pt-gutter-xs flex justify-between gap-gutter-md">
                  <dt className="font-body text-body-sm text-on-surface-variant">Materials</dt>
                  <dd className="font-body text-body-sm text-on-surface text-right">
                    {product.materials}
                  </dd>
                </div>
                <div className="pt-gutter-sm flex justify-between gap-gutter-md">
                  <dt className="font-body text-body-sm text-on-surface-variant">Set Contents</dt>
                  <dd className="font-body text-body-sm text-on-surface text-right">
                    {product.setContents}
                  </dd>
                </div>
                <div className="pt-gutter-sm flex justify-between gap-gutter-md">
                  <dt className="font-body text-body-sm text-on-surface-variant">Dimensions</dt>
                  <dd className="font-body text-body-sm text-on-surface text-right tabular-nums">
                    {product.dimensions}
                  </dd>
                </div>
                <div className="pt-gutter-sm flex justify-between gap-gutter-md">
                  <dt className="font-body text-body-sm text-on-surface-variant">Lead Time</dt>
                  <dd className="font-body text-body-sm text-on-surface text-right">
                    {product.leadTime}
                  </dd>
                </div>
                <div className="pt-gutter-sm flex justify-between gap-gutter-md">
                  <dt className="font-body text-body-sm text-on-surface-variant">Care</dt>
                  <dd className="font-body text-body-sm text-on-surface text-right">
                    {product.care}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      <section className="bg-surface-container-low border-t border-outline-variant py-section-lg">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-gutter-xl">
            <div>
              <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-sm">
                Pair Together
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Related Pieces
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/create-hamper')}
              className="font-label text-label-lg text-on-surface border-b border-on-surface pb-gutter-xs hover:text-primary hover:border-primary transition-colors duration-state-change whitespace-nowrap self-start md:self-auto"
            >
              Build a Custom Hamper
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {relatedProducts.map((rel) => (
              <article
                key={rel.id}
                className="group bg-surface rounded-sm overflow-hidden flex flex-col h-full border border-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${rel.id}`)}
                  className="aspect-[4/5] bg-surface-container overflow-hidden block w-full text-left"
                >
                  <SafeImage
                    src={rel.img}
                    alt={rel.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
                  />
                </button>
                <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${rel.id}`)}
                      className="text-left hover:text-primary transition-colors"
                    >
                      <h3 className="font-title text-title-md text-on-surface">{rel.name}</h3>
                    </button>
                    <p className="font-body text-body-sm text-on-surface-variant text-balance">
                      {rel.shortDesc}
                    </p>
                  </div>
                  <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
                    <span className="font-label text-label-md tabular-nums text-on-surface">
                      ₹{rel.price.toLocaleString('en-IN')} ·{' '}
                      <span className="text-body-sm font-normal text-on-surface-variant">
                        MOQ {rel.moq}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuotePrefill({
                          productId: rel.id,
                          productPrice: rel.price,
                          qty: Math.max(50, rel.moq),
                        });
                        navigate('/quote');
                      }}
                      className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
                    >
                      Bulk Enquiry
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COMPACT MOBILE STICKY BULK ACTION BAR */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-surface-container-low border-t border-outline-variant px-gutter-md py-2.5 flex items-center justify-between gap-gutter-md shadow-[0_-4px_16px_rgba(47,20,5,0.08)]">
        <div className="min-w-0">
          <div className="font-title text-title-md tabular-nums text-on-surface">
            ₹{product.price.toLocaleString('en-IN')}
            <span className="font-body text-body-sm text-on-surface-variant"> · MOQ {product.moq}</span>
          </div>
        </div>
        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleRequestBulkQuote}
          className="px-gutter-lg py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {product.inStock ? 'Request Bulk Quote' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
