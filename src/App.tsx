/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminOrdersPage } from './pages/AdminOrdersPage';
import { BulkOrdersPage } from './pages/BulkOrdersPage';
import { CartPage } from './pages/CartPage';
import { ContactPage } from './pages/ContactPage';
import { CreateHamperPage } from './pages/CreateHamperPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { QuoteRequestPage } from './pages/QuoteRequestPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { RegisterPage } from './pages/RegisterPage';
import { ShopPage } from './pages/ShopPage';
import { SustainabilityPage } from './pages/SustainabilityPage';

function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '') || '/';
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
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-primary">
      <Header />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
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
