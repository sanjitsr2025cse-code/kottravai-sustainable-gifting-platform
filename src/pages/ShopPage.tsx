import { useEffect, useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';

const CATEGORIES = [
  'All',
  'Home & Living',
  'Textiles',
  'Wellness',
  'Eco Essentials',
  'Corporate Gifts',
] as const;

type MoqFilter = 'all' | '25' | '50' | '100plus';
type BudgetFilter = 'all' | 'under1000' | '1000to2000' | 'over2000';

const ITEMS_PER_PAGE = 24;

export function ShopPage() {
  const {
    navigate,
    liveCatalogue,
    shopCategoryFilter,
    setShopCategoryFilter,
    shopSearchQuery,
    setShopSearchQuery,
  } = useStore();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [moqFilter, setMoqFilter] = useState<MoqFilter>('all');
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  // Read URL ?cat= and ?q= on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlCat = params.get('cat');
    const urlQ = params.get('q');
    if (urlCat && CATEGORIES.includes(urlCat as (typeof CATEGORIES)[number])) {
      setShopCategoryFilter(urlCat);
    }
    if (urlQ !== null) {
      setShopSearchQuery(urlQ);
    }
  }, [setShopCategoryFilter, setShopSearchQuery]);

  // Keep URL search params synced with category and search query
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.pathname !== '/shop') return;
    if (shopCategoryFilter && shopCategoryFilter !== 'All') {
      url.searchParams.set('cat', shopCategoryFilter);
    } else {
      url.searchParams.delete('cat');
    }
    if (shopSearchQuery.trim()) {
      url.searchParams.set('q', shopSearchQuery.trim());
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
  }, [shopCategoryFilter, shopSearchQuery]);

  // Reset pagination whenever filters/search/sort change
  useEffect(() => {
    setPage(1);
  }, [shopCategoryFilter, shopSearchQuery, moqFilter, budgetFilter, inStockOnly, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: liveCatalogue.length };
    for (const p of liveCatalogue) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [liveCatalogue]);

  const filteredProducts = useMemo(() => {
    const q = shopSearchQuery.trim().toLowerCase();
    const list = liveCatalogue.filter((p) => {
      const matchCat = shopCategoryFilter === 'All' || p.category === shopCategoryFilter;
      const haystack = `${p.name} ${p.category} ${p.shortDesc} ${p.materials} ${p.sku}`.toLowerCase();
      const matchQ = !q || haystack.includes(q);

      let matchMoq = true;
      if (moqFilter === '25') matchMoq = p.moq <= 25;
      else if (moqFilter === '50') matchMoq = p.moq <= 50;
      else if (moqFilter === '100plus') matchMoq = p.moq >= 100;

      let matchBudget = true;
      if (budgetFilter === 'under1000') matchBudget = p.price < 1000;
      else if (budgetFilter === '1000to2000') matchBudget = p.price >= 1000 && p.price <= 2000;
      else if (budgetFilter === 'over2000') matchBudget = p.price > 2000;

      const matchStock = !inStockOnly || p.inStock;
      return matchCat && matchQ && matchMoq && matchBudget && matchStock;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [
    liveCatalogue,
    shopCategoryFilter,
    shopSearchQuery,
    moqFilter,
    budgetFilter,
    inStockOnly,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const hasActiveFilters =
    shopCategoryFilter !== 'All' ||
    shopSearchQuery.trim().length > 0 ||
    moqFilter !== 'all' ||
    budgetFilter !== 'all' ||
    inStockOnly ||
    sortBy !== 'featured';

  const resetAllFilters = () => {
    setShopCategoryFilter('All');
    setShopSearchQuery('');
    setMoqFilter('all');
    setBudgetFilter('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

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
              Showing {paginatedProducts.length} of {filteredProducts.length} pieces
            </span>
          </div>
        </div>
      </section>

      {/* CLEAN EDITORIAL FILTER & SEARCH TOOLBAR */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-xl pb-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          {/* Category Tab Rail (Single horizontal hairline row) */}
          <div
            role="tablist"
            aria-label="Product Categories"
            className="flex items-center gap-gutter-lg overflow-x-auto border-b border-outline-variant"
          >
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
                  className={`relative pb-3 pt-1 font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change border-b-2 -mb-px ${
                    active
                      ? 'border-primary text-on-surface'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span>{cat}</span>{' '}
                  <span className="text-body-sm text-on-surface-variant/80 tabular-nums">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Unified Search + Filter Controls Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-sm pb-gutter-sm">
            <label className="relative flex items-center w-full lg:w-80">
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
                placeholder="Search craft, material, or SKU..."
                className="w-full h-10 pl-10 pr-8 bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm">
              <label className="sr-only" htmlFor="moq-filter">
                Filter by Minimum Order Quantity
              </label>
              <select
                id="moq-filter"
                value={moqFilter}
                onChange={(e) => setMoqFilter(e.target.value as MoqFilter)}
                className="h-10 px-3 bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">MOQ: All</option>
                <option value="25">MOQ ≤ 25</option>
                <option value="50">MOQ ≤ 50</option>
                <option value="100plus">MOQ 100+</option>
              </select>

              <label className="sr-only" htmlFor="budget-filter">
                Filter by Price Range
              </label>
              <select
                id="budget-filter"
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value as BudgetFilter)}
                className="h-10 px-3 bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">Budget: All</option>
                <option value="under1000">Under ₹1,000</option>
                <option value="1000to2000">₹1,000 – ₹2,000</option>
                <option value="over2000">₹2,000+</option>
              </select>

              <label className="sr-only" htmlFor="sort-select">
                Sort products
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                className="h-10 px-3 bg-surface-container-low border border-outline-variant rounded-sm font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>

              <button
                type="button"
                aria-pressed={inStockOnly}
                onClick={() => setInStockOnly((prev) => !prev)}
                className={`h-10 px-3.5 border rounded-sm font-body text-body-sm inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  inStockOnly
                    ? 'bg-secondary text-on-secondary border-secondary'
                    : 'bg-surface-container-low text-on-surface border-outline-variant hover:bg-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {inStockOnly ? 'check_box' : 'check_box_outline_blank'}
                </span>
                <span>In Stock</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="h-10 px-2 font-label text-label-sm text-primary hover:underline whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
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
              onClick={resetAllFilters}
              className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container"
            >
              Reset Catalogue Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {paginatedProducts.map((product) => (
                <article
                  key={product.id}
                  className="group bg-surface rounded-sm overflow-hidden flex flex-col h-full border border-outline-variant"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${product.id}`)}
                    className="aspect-[4/5] bg-surface-container overflow-hidden block w-full text-left relative"
                  >
                    <SafeImage
                      src={product.img}
                      alt={product.name}
                      loading="lazy"
                      className={`w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105 ${
                        !product.inStock ? 'opacity-75' : ''
                      }`}
                    />
                    {!product.inStock && (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-error-container text-on-error-container font-label text-label-sm uppercase">
                        Out of Stock
                      </span>
                    )}
                  </button>
                  <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span className="font-label text-label-sm uppercase text-on-surface-variant">
                          {product.category}
                        </span>
                        <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                          {product.sku.replace(/^SKU\s*/i, '')}
                        </span>
                      </div>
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
                    <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-xs">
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

            {totalPages > 1 && (
              <nav
                aria-label="Catalogue pagination"
                className="mt-section-md pt-gutter-lg border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Page {safePage} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-9 px-3 rounded-sm border border-outline-variant bg-surface font-label text-label-sm text-on-surface hover:bg-surface-container disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        setPage(pageNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                      className={`w-9 h-9 rounded-sm font-label text-label-sm tabular-nums transition-colors ${
                        pageNum === safePage
                          ? 'bg-secondary text-on-secondary'
                          : 'border border-outline-variant bg-surface text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-9 px-3 rounded-sm border border-outline-variant bg-surface font-label text-label-sm text-on-surface hover:bg-surface-container disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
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
