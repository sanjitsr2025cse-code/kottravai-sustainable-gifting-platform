import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { CATALOGUE } from '../data/catalogue';

export function CartPage() {
  const { cart, updateCartQty, removeFromCart, navigate, setQuotePrefill } = useStore();

  const totalUnits = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleProceedToQuote = () => {
    if (cart.length > 0) {
      const lead = cart[0];
      setQuotePrefill({
        productId: lead.id,
        productPrice: lead.price,
        qty: Math.max(20, totalUnits),
      });
    }
    navigate('/quote');
  };

  return (
    <div id="cart-top">
      {/* HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm uppercase text-on-surface-variant block mb-gutter-xs">
              Gifting Selection
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface">
              Selected Gifts
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="font-label text-label-lg text-on-surface border-b border-on-surface pb-gutter-xs hover:text-primary hover:border-primary whitespace-nowrap self-start sm:self-auto"
          >
            Continue Browsing
          </button>
        </div>
      </section>

      {/* 12-COLUMN CART ITEMS + SUMMARY */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 8 COLUMNS */}
          <div className="lg:col-span-8 flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
            {cart.length === 0 ? (
              <div className="py-section-md text-center flex flex-col items-center gap-gutter-md">
                <p className="font-headline text-headline-md text-on-surface">
                  Your gifting selection bag is currently empty.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container"
                >
                  Browse Catalogue
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="py-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg"
                >
                  <div className="flex items-center gap-gutter-md">
                    <div className="w-24 h-24 rounded-sm overflow-hidden bg-surface-container shrink-0">
                      <SafeImage
                        src={CATALOGUE.find((p) => p.id === item.id)?.img ?? item.img}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm uppercase text-on-surface-variant">
                        {item.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${item.id}`)}
                        className="text-left font-title text-title-md text-on-surface hover:text-primary"
                      >
                        {item.name}
                      </button>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        ₹{item.price.toLocaleString('en-IN')} / unit · MOQ {item.moq}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-gutter-lg">
                    <div className="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -5)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-8 h-8 rounded-sm border border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container flex items-center justify-center"
                      >
                        −
                      </button>
                      <span className="w-12 text-center font-label text-label-md tabular-nums text-on-surface">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 5)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-8 h-8 rounded-sm border border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-title text-title-md tabular-nums text-on-surface w-28 text-right">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-on-surface-variant hover:text-error"
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        close
                      </span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* RIGHT 4 COLUMNS */}
          <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md text-on-surface border-b border-outline-variant pb-gutter-md">
              Selection Summary
            </h2>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">Total Units</span>
                <span className="font-label text-label-md tabular-nums text-on-surface">
                  {totalUnits} units
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-on-surface-variant">
                  Estimated Subtotal
                </span>
                <span className="font-headline text-headline-md tabular-nums text-primary">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant pt-gutter-xs">
                Final volume pricing, custom branding, and freight are confirmed on your formal
                quotation.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                onClick={handleProceedToQuote}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
              >
                Proceed to Quotation
              </button>

              <button
                type="button"
                onClick={() => navigate('/create-hamper')}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary whitespace-nowrap"
              >
                Continue to Hamper Builder
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
