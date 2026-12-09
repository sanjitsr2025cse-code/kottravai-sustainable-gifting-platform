import { useEffect, useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { CATALOGUE } from '../data/catalogue';

const CATEGORIES = [
  'All',
  'Home & Living',
  'Textiles',
  'Wellness',
  'Eco Essentials',
  'Corporate Gifts',
] as const;

const PAGE_SIZE = 20;

export function ShopPage() {
  const {
    navigate,
    shopCategoryFilter,
    setShopCategoryFilter,
    shopSearchQuery,
    setShopSearchQuery,
  } = useStore();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [shopCategoryFilter, shopSearchQuery, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: CATALOGUE.length };
    for (const p of CATALOGUE) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = shopSearchQuery.trim().toLowerCase();
    const list = CATALOGUE.filter((p) => {
      const matchCat = shopCategoryFilter === 'All' || p.category === shopCategoryFilter;
      const haystack = `${p.name} ${p.category} ${p.shortDesc} ${p.materials} ${p.sku}`.toLowerCase();
      const matchQ = !q || haystack.includes(q);
      return matchCat && matchQ;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [shopCategoryFilter, shopSearchQuery, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredProducts.length - visibleProducts.length);

  return (
    <div id="shop-top">
      {/* EDITORIAL CATALOGUE HEADER */}
      <section className="bg-surface-container-low border-b border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Complete Catalogue
              </span>
              <h1 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Discover the Collection
              </h1>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Handcrafted Mathalamparai coconut shell ware, Surandai terracotta pottery and clay
                jewelry, Sankarankovil banana fiber totes, handloom textiles, and corporate hampers.
              </p>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              Showing {visibleProducts.length} of {filteredProducts.length} pieces (
              {CATALOGUE.length} total)
            </span>
          </div>
        </div>
      </section>

      {/* FILTER, SEARCH & SORT BAR */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-xl pb-gutter-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md pb-gutter-lg border-b border-outline-variant">
          <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Product Categories">
            {CATEGORIES.map((cat) => {
              const active = shopCategoryFilter === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setShopCategoryFilter(cat)}
                  className={
                    active
                      ? 'px-gutter-md py-gutter-xs rounded-sm bg-secondary text-on-secondary font-label text-label-md whitespace-nowrap tabular-nums'
                      : 'px-gutter-md py-gutter-xs rounded-sm bg-surface-container text-on-surface font-label text-label-md hover:bg-surface-container-high whitespace-nowrap tabular-nums'
                  }
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
            <label className="relative flex items-center">
              <span
                className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-md pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={shopSearchQuery}
                onChange={(e) => setShopSearchQuery(e.target.value)}
                placeholder="Search coconut, clay, textiles..."
                className="w-full sm:w-64 pl-10 pr-gutter-md py-gutter-xs bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="sr-only" htmlFor="sort-select">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="px-gutter-md py-gutter-xs bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* PRODUCT CATALOGUE GRID */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pb-section-lg">
        {filteredProducts.length === 0 ? (
          <div className="bg-surface-container-low border border-outline-variant rounded-sm p-section-md text-center flex flex-col items-center gap-gutter-md">
            <p className="font-headline text-headline-md text-on-surface">
              No pieces matched your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setShopCategoryFilter('All');
                setShopSearchQuery('');
              }}
              className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container"
            >
              Reset Catalogue Filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {visibleProducts.map((product) => (
                <article
                  key={product.id}
                  className="group bg-surface rounded-sm overflow-hidden flex flex-col h-full border border-outline-variant"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="aspect-[4/5] bg-surface-container overflow-hidden block w-full text-left"
                  >
                    <SafeImage
                      src={product.img}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
                    />
                  </button>
                  <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm uppercase text-on-surface-variant">
                        {product.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${product.id}`)}
                        className="text-left hover:text-primary transition-colors"
                      >
                        <h2 className="font-title text-title-md text-on-surface">{product.name}</h2>
                      </button>
                      <p className="font-body text-body-sm text-on-surface-variant text-balance">
                        {product.shortDesc}
                      </p>
                    </div>
                    <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
                      <span className="font-label text-label-md tabular-nums text-on-surface">
                        ₹{product.price.toLocaleString('en-IN')} ·{' '}
                        <span className="text-body-sm font-normal text-on-surface-variant">
                          MOQ {product.moq}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/product/${product.id}`)}
                        className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-gutter-md pt-gutter-md">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="px-gutter-xl py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container transition-colors whitespace-nowrap"
                >
                  Load {Math.min(PAGE_SIZE, remainingCount)} More Pieces ({remainingCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredProducts.length)}
                  className="px-gutter-lg py-gutter-sm border border-outline bg-surface text-on-surface rounded-sm font-label text-label-md hover:bg-surface-container-low transition-colors whitespace-nowrap"
                >
                  Show All {filteredProducts.length} Pieces
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* BESPOKE HAMPER BANNER */}
      <section className="bg-surface-container-high py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-secondary-container">
              Prefer a Custom Combination?
            </h2>
            <p className="font-body text-body-md text-on-secondary-container">
              Pair any pieces from our catalogue into a branded corporate hamper.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/create-hamper')}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
          >
            Create Your Hamper
          </button>
        </div>
      </section>
    </div>
  );
}
