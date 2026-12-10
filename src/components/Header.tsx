import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';

export function KottravaiLogo({ dark = false }: { dark?: boolean }) {
  if (dark) {
    return (
      <span className="inline-flex flex-col leading-none">
        <span className="font-display text-headline-md tracking-tight text-surface">
          Kottravai
        </span>
        <span className="font-label text-[10px] tracking-[0.14em] uppercase text-secondary-container mt-0.5">
          Sustainable Craft
        </span>
      </span>
    );
  }
  return (
    <img
      src="/assets/aistudio/image_a0f93f3f.png"
      alt="Kottravai"
      className="h-9 md:h-10 w-auto object-contain mix-blend-multiply"
    />
  );
}

export function Header() {
  const {
    route,
    navigate,
    totalCartItems,
    setShopSearchQuery,
    setShopCategoryFilter,
    user,
    authReady,
    isAdmin,
    isEvaluator,
    canAccessAdminDashboard,
    authBusy,
    signOutUser,
    openAuthModal,
  } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [accountMenuOpen]);

  const isNavActive = (paths: string[]) =>
    paths.some((p) => (p === '/' ? route === '/' : route.startsWith(p)));

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    setShopCategoryFilter('All');
    setShopSearchQuery(quickQuery.trim());
    setSearchOpen(false);
    navigate('/shop');
  };

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        {/* Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="flex items-center shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="Kottravai Home"
        >
          <KottravaiLogo />
        </a>

        {/* Minimal Editorial Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-gutter-lg xl:gap-gutter-xl"
        >
          {[
            { label: 'Shop', to: '/shop', active: isNavActive(['/shop', '/product']) },
            {
              label: 'Gift Finder',
              to: '/recommendations',
              active: isNavActive(['/recommendations']),
            },
            {
              label: 'Create a Hamper',
              to: '/create-hamper',
              active: isNavActive(['/create-hamper']),
            },
            { label: 'Bulk Orders', to: '/orders', active: isNavActive(['/orders']) },
            { label: 'About', to: '/about', active: isNavActive(['/about']) },
            { label: 'Contact', to: '/contact', active: isNavActive(['/contact']) },
          ].map((item) => (
            <a
              key={item.to}
              href={item.to}
              onClick={(e) => {
                e.preventDefault();
                navigate(item.to);
              }}
              aria-current={item.active ? 'page' : undefined}
              className={`font-body text-body-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                item.active
                  ? 'text-primary border-b border-primary pb-0.5'
                  : 'text-on-surface hover:text-primary'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Utility Icons & Request a Quote CTA */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search catalogue"
            aria-expanded={searchOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              search
            </span>
          </button>

          {/* Account Menu / Customer Login */}
          <div ref={accountMenuRef} className="relative">
            {user ? (
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-label="Corporate account menu"
                aria-expanded={accountMenuOpen}
                className={`inline-flex items-center gap-1.5 h-10 px-2 rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isNavActive(['/orders', '/admin', '/dashboard'])
                    ? 'bg-primary-container text-primary'
                    : 'text-on-surface hover:bg-surface-container'
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-sm flex items-center justify-center uppercase">
                  {(user.displayName || user.email || 'K').slice(0, 1)}
                </span>
                <span className="hidden xl:inline font-label text-label-md max-w-[96px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!authReady || authBusy}
                onClick={() => openAuthModal({ tab: 'login' })}
                aria-label="Customer sign in"
                className="inline-flex items-center gap-1 h-10 px-2.5 rounded-full text-on-surface hover:bg-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  person
                </span>
                <span className="hidden xl:inline font-label text-label-md whitespace-nowrap">
                  Sign In
                </span>
              </button>
            )}

            {accountMenuOpen && user && (
              <div className="absolute right-0 mt-2 w-60 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-sm flex flex-col gap-1 z-50">
                <div className="px-gutter-sm py-gutter-xs border-b border-outline-variant">
                  <p className="font-title text-title-md text-on-surface truncate">
                    {user.displayName || 'Corporate Buyer'}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">
                    {user.email}
                  </p>
                  {isEvaluator && !isAdmin && (
                    <span className="inline-block mt-1 font-label text-label-sm uppercase px-1.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container">
                      Evaluator Demo Account
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    navigate('/dashboard');
                  }}
                  className="text-left px-gutter-sm py-gutter-xs rounded-sm font-body text-body-sm text-on-surface hover:bg-surface-container"
                >
                  Customer Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    navigate('/orders');
                  }}
                  className="text-left px-gutter-sm py-gutter-xs rounded-sm font-body text-body-sm text-on-surface hover:bg-surface-container"
                >
                  Bulk Orders &amp; Tracking
                </button>
                {canAccessAdminDashboard && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="text-left px-gutter-sm py-gutter-xs rounded-sm font-body text-body-sm text-primary hover:bg-surface-container"
                  >
                    Admin Dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    void signOutUser().then(() => navigate('/'));
                  }}
                  className="text-left px-gutter-sm py-gutter-xs rounded-sm font-body text-body-sm text-on-surface-variant hover:bg-surface-container"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>

          <a
            href="/cart"
            onClick={(e) => {
              e.preventDefault();
              navigate('/cart');
            }}
            aria-label={`Selected gifting bag (${totalCartItems} items)`}
            aria-current={isNavActive(['/cart']) ? 'page' : undefined}
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isNavActive(['/cart'])
                ? 'bg-primary-container text-primary'
                : 'text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              shopping_bag
            </span>
            {totalCartItems > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-primary text-on-primary font-label text-[10px] font-semibold leading-4 text-center tabular-nums">
                {totalCartItems}
              </span>
            )}
          </a>

          <a
            href="/quote"
            onClick={(e) => {
              e.preventDefault();
              navigate('/quote');
            }}
            className="hidden sm:inline-flex ml-gutter-sm items-center justify-center px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap shrink-0"
          >
            <span>Request a Quote</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-on-surface hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-outline-variant bg-surface-container-low">
          <form
            onSubmit={handleQuickSearch}
            className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-gutter-sm flex flex-col sm:flex-row sm:items-center gap-gutter-sm"
          >
            <span
              className="material-symbols-outlined text-on-surface-variant text-title-md"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search handcrafted gifts, terracotta, cotton runners, hampers..."
              autoFocus
              className="w-full min-w-0 flex-1 bg-transparent border-0 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-0 focus:outline-none"
            />
            <button
              type="submit"
              className="self-end sm:self-auto px-gutter-md py-gutter-xs bg-primary text-on-primary rounded-sm font-label text-label-md whitespace-nowrap"
            >
              Search Catalogue
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-outline-variant bg-surface-container-low px-gutter-md py-gutter-md flex flex-col gap-gutter-sm"
        >
          {[
            { label: 'Shop Catalogue', to: '/shop' },
            { label: 'AI Gift Recommendations', to: '/recommendations' },
            { label: 'Create a Hamper', to: '/create-hamper' },
            ...(user ? [{ label: 'Customer Dashboard', to: '/dashboard' }] : []),
            { label: 'Bulk Orders & Tracking', to: '/orders' },
            ...(canAccessAdminDashboard ? [{ label: 'Admin Dashboard', to: '/admin' }] : []),
            { label: 'About Kottravai', to: '/about' },
            { label: 'Sustainability', to: '/sustainability' },
            { label: 'Contact', to: '/contact' },
            { label: 'Request a Quote', to: '/quote' },
          ].map((item) => (
            <a
              key={item.to}
              href={item.to}
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigate(item.to);
              }}
              className="py-gutter-xs font-body text-body-md text-on-surface hover:text-primary"
            >
              {item.label}
            </a>
          ))}
          {!user ? (
            <div className="flex items-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal({ tab: 'login' });
                }}
                className="text-left py-gutter-xs font-label text-label-md text-primary"
              >
                Customer Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal({ tab: 'signup' });
                }}
                className="text-left py-gutter-xs font-label text-label-md text-secondary"
              >
                Register
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                void signOutUser().then(() => navigate('/'));
              }}
              className="text-left py-gutter-xs font-label text-label-md text-on-surface-variant"
            >
              Sign Out ({user.displayName || user.email})
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
