import { useStore } from '../context/StoreContext';
import { KottravaiLogo } from './Header';

export function Footer() {
  const { navigate, setShopCategoryFilter, user, isAdmin } = useStore();

  const goCategory = (cat: string) => {
    setShopCategoryFilter(cat);
    navigate('/shop');
  };

  return (
    <footer id="footer-contact" className="bg-secondary text-on-secondary py-section-md">
      <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl pb-section-md border-b border-outline">
          {/* Brand Column */}
          <div className="md:col-span-4 flex flex-col gap-gutter-md">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              aria-label="Kottravai Home"
              className="self-start"
            >
              <KottravaiLogo dark />
            </a>
            <p className="font-body text-body-sm text-secondary-container max-w-xs text-pretty">
              Sustainable handcrafted corporate gifting and bespoke artisan hampers crafted in India.
            </p>
          </div>

          {/* Shop Links */}
          <div className="md:col-span-2 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md uppercase text-secondary-container mb-gutter-xs">
              Shop
            </h3>
            {['Home & Living', 'Textiles', 'Wellness', 'Eco Essentials'].map((cat) => (
              <a
                key={cat}
                href="/shop"
                onClick={(e) => {
                  e.preventDefault();
                  goCategory(cat);
                }}
                className="font-body text-body-sm text-on-secondary hover:underline"
              >
                {cat}
              </a>
            ))}
          </div>

          {/* Corporate Gifting Links */}
          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md uppercase text-secondary-container mb-gutter-xs">
              Corporate Gifting
            </h3>
            <a
              href="/create-hamper"
              onClick={(e) => {
                e.preventDefault();
                navigate('/create-hamper');
              }}
              className="font-body text-body-sm text-on-secondary hover:underline"
            >
              Create a Hamper
            </a>
            <a
              href="/recommendations"
              onClick={(e) => {
                e.preventDefault();
                navigate('/recommendations');
              }}
              className="font-body text-body-sm text-on-secondary hover:underline"
            >
              Gift Recommendations
            </a>
            <a
              href="/orders"
              onClick={(e) => {
                e.preventDefault();
                navigate('/orders');
              }}
              className="font-body text-body-sm text-on-secondary hover:underline"
            >
              Bulk Orders &amp; Tracking
            </a>
            <a
              href="/quote"
              onClick={(e) => {
                e.preventDefault();
                navigate('/quote');
              }}
              className="font-body text-body-sm text-on-secondary hover:underline"
            >
              Request a Quote
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
              }}
              className="font-body text-body-sm text-on-secondary hover:underline"
            >
              About &amp; Sustainability
            </a>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md uppercase text-secondary-container mb-gutter-xs">
              Contact
            </h3>
            <p className="font-body text-body-sm text-on-secondary">www.kottravai.in</p>
            <p className="font-body text-body-sm text-on-secondary">hello@kottravai.in</p>
            <p className="font-body text-body-sm text-secondary-container">
              Mon–Sat, 9:30 AM – 6:30 PM IST
            </p>
          </div>
        </div>

        <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-gutter-sm gap-y-gutter-xs font-body text-body-sm text-secondary-container">
            <span>© 2026 Kottravai. All rights reserved.</span>
            <span aria-hidden="true">·</span>
            <span>
              Developed by{' '}
              <a
                href="https://www.linkedin.com/in/sanjitsr2025cse"
                target="_blank"
                rel="noopener noreferrer"
                className="text-on-secondary hover:underline underline-offset-4"
              >
                Sanjit SR
              </a>{' '}
              (
              <a
                href="https://github.com/sanjitsr2025cse-code"
                target="_blank"
                rel="noopener noreferrer"
                className="text-on-secondary hover:underline underline-offset-4"
              >
                GitHub
              </a>
              )
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <a
              href={user ? '/dashboard' : '/login'}
              onClick={(e) => {
                e.preventDefault();
                navigate(user ? '/dashboard' : '/login');
              }}
              className="font-body text-body-sm text-secondary-container hover:text-on-secondary"
            >
              {user ? 'Customer Dashboard' : 'Customer Login'}
            </a>
            <a
              href={isAdmin ? '/admin' : '/admin/login'}
              onClick={(e) => {
                e.preventDefault();
                navigate(isAdmin ? '/admin' : '/admin/login');
              }}
              className="font-body text-body-sm text-secondary-container hover:text-on-secondary"
            >
              Admin Portal
            </a>
            <a
              href="/sustainability"
              onClick={(e) => {
                e.preventDefault();
                navigate('/sustainability');
              }}
              className="font-body text-body-sm text-secondary-container hover:text-on-secondary"
            >
              Sustainability Charter
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate('/contact');
              }}
              className="font-body text-body-sm text-secondary-container hover:text-on-secondary"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
