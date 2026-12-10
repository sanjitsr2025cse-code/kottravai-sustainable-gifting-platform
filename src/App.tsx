/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { HomePage } from './pages/HomePage';

const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal })),
);

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminOrdersPage = lazy(() =>
  import('./pages/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })),
);
const BulkOrdersPage = lazy(() =>
  import('./pages/BulkOrdersPage').then((m) => ({ default: m.BulkOrdersPage })),
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const CreateHamperPage = lazy(() =>
  import('./pages/CreateHamperPage').then((m) => ({ default: m.CreateHamperPage })),
);
const CustomerDashboardPage = lazy(() =>
  import('./pages/CustomerDashboardPage').then((m) => ({ default: m.CustomerDashboardPage })),
);
const CustomerLoginPage = lazy(() =>
  import('./pages/CustomerLoginPage').then((m) => ({ default: m.CustomerLoginPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage })),
);
const QuoteRequestPage = lazy(() =>
  import('./pages/QuoteRequestPage').then((m) => ({ default: m.QuoteRequestPage })),
);
const RecommendationsPage = lazy(() =>
  import('./pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage })),
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const SustainabilityPage = lazy(() =>
  import('./pages/SustainabilityPage').then((m) => ({ default: m.SustainabilityPage })),
);

function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '') || '/';
}

function PageNotFound() {
  const { navigate } = useStore();
  return (
    <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
      <div className="max-w-lg bg-surface-container-low border border-outline-variant rounded-sm p-gutter-xl flex flex-col items-start gap-gutter-md">
        <span className="font-label text-label-sm uppercase text-primary">404 · Page Not Found</span>
        <h1 className="font-display text-display-md-mobile md:text-headline-lg text-on-surface">
          We couldn&#39;t find that page.
        </h1>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          The link may have moved or expired. Explore our sustainable corporate gifting catalogue or
          return to the homepage.
        </p>
        <div className="flex flex-wrap gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-lg hover:bg-on-primary-container"
          >
            Back to Homepage
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-gutter-lg py-gutter-sm border border-secondary text-secondary rounded-sm font-label text-label-lg hover:bg-secondary hover:text-on-secondary"
          >
            Browse Catalogue
          </button>
        </div>
      </div>
    </div>
  );
}

function PageFallback() {
  return (
    <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg min-h-[50vh]">
      <div className="h-8 w-48 bg-surface-container rounded-sm animate-pulse mb-gutter-md" />
      <div className="h-4 w-72 bg-surface-container rounded-sm animate-pulse" />
    </div>
  );
}

function AppShell() {
  const { route } = useStore();
  const cleanRoute = normalizePath(route);

  const renderPage = () => {
    if (cleanRoute === '/') {
      return <HomePage />;
    }
    if (cleanRoute === '/shop') {
      return <ShopPage />;
    }
    if (cleanRoute === '/product') {
      return <ProductDetailsPage />;
    }
    if (cleanRoute.startsWith('/product/')) {
      const productId = decodeURIComponent(cleanRoute.slice('/product/'.length));
      return <ProductDetailsPage productId={productId} />;
    }
    if (cleanRoute === '/recommendations') {
      return <RecommendationsPage />;
    }
    if (cleanRoute === '/create-hamper') {
      return <CreateHamperPage />;
    }
    if (cleanRoute === '/quote') {
      return <QuoteRequestPage />;
    }
    if (cleanRoute === '/cart') {
      return <CartPage />;
    }
    if (cleanRoute === '/orders') {
      return <BulkOrdersPage />;
    }
    if (cleanRoute === '/register') {
      return <RegisterPage />;
    }
    if (cleanRoute === '/login') {
      return <CustomerLoginPage />;
    }
    if (cleanRoute === '/forgot-password') {
      return <ForgotPasswordPage />;
    }
    if (cleanRoute === '/dashboard') {
      return <CustomerDashboardPage />;
    }
    if (cleanRoute === '/admin/login') {
      return <AdminLoginPage />;
    }
    if (cleanRoute === '/admin') {
      return <AdminOrdersPage />;
    }
    if (cleanRoute === '/about') {
      return <AboutPage />;
    }
    if (cleanRoute === '/sustainability') {
      return <SustainabilityPage />;
    }
    if (cleanRoute === '/contact') {
      return <ContactPage />;
    }
    return <PageNotFound />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageFallback />}>{renderPage()}</Suspense>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <AuthModal />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
