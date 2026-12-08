import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { STITCH_IMAGES } from '../data/catalogue';

export function AboutPage() {
  const { navigate } = useStore();

  return (
    <div id="about-top">
      {/* EDITORIAL HERO */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Our Story
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Rooted in Craft. Made with Purpose.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Kottravai bridges regional Indian artisan traditions with thoughtful corporate
              gifting—turning everyday business gestures into lasting support for craft communities.
            </p>
          </div>
          <div className="lg:col-span-7 rounded-sm overflow-hidden bg-surface-container">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.aboutArtisanStory}
                alt="Master craftswoman weaving a natural fiber basket in her sunlit studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY & CRAFT */}
      <section className="bg-surface-container-low border-y border-outline-variant py-section-lg">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 rounded-sm overflow-hidden bg-surface-container">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={STITCH_IMAGES.heroArtisanMain}
                  alt="Women artisans weaving palm-leaf baskets together in a sunlit workshop"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Artisan Craftsmanship
              </span>
              <h2 className="font-editorial text-display-md-mobile md:text-display-md font-normal text-on-surface text-balance">
                Every Piece Carries <em className="italic font-normal">a Maker&#39;s Hand.</em>
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Rather than mass-produced novelty items, Kottravai curates objects shaped by
                hand—terracotta thrown on traditional wheels, handloom cotton woven in small batches,
                and palm-leaf hampers braided with care.
              </p>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                We work directly with artisan clusters so every corporate order values skill, fair
                collaboration, and natural materials that remain useful long after the occasion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY KOTTRAVAI */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Why Kottravai
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Designed for Modern Teams &amp; Lasting Impressions.
            </h2>
            <ul className="flex flex-col gap-gutter-md border-t border-outline-variant pt-gutter-lg">
              <li className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface">
                  Authentic Craft, Reliable Scale
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Structured B2B workflows that respect artisan timelines while meeting corporate
                  delivery schedules.
                </p>
              </li>
              <li className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface">
                  Thoughtful Personalization
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Subtle branding options—kraft belly bands, wooden tags, and custom greeting
                  notes—without overwhelming the craft.
                </p>
              </li>
            </ul>
            <div className="pt-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
              >
                Connect With Our Team
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-sm overflow-hidden bg-surface-container">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.heroTileCraft}
                alt="Artisan hands shaping clay on a pottery wheel"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
