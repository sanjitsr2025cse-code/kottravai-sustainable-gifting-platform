import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { STITCH_IMAGES } from '../data/catalogue';

export function SustainabilityPage() {
  const { navigate } = useStore();

  return (
    <div id="sustainability-top">
      {/* EDITORIAL HERO */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">
              Responsible Gifting
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Thoughtful Materials. Lasting Utility.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              We focus on honest, earth-derived materials, traditional craft skills, and reusable
              packaging so corporate gifts are kept and used—never discarded.
            </p>
          </div>
          <div className="lg:col-span-7 rounded-sm overflow-hidden bg-surface-container">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.sustainabilityMaterials}
                alt="Raw sustainable materials including unbleached organic cotton, clay, and natural fibers"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 PILLARS */}
      <section className="bg-surface-container-low border-y border-outline-variant py-section-lg">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
            <div className="border-t-2 border-tertiary pt-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                Sustainable Materials
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Our collections prioritize natural, biodegradable, and durable materials—terracotta
                clay, unbleached organic cotton, bamboo, palm leaf, and cotton-rag handmade paper.
              </p>
            </div>

            <div className="border-t-2 border-outline-variant pt-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                Responsible Sourcing
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Pieces are sourced directly from regional craft clusters across India, favoring
                small-batch production and locally abundant natural fibers.
              </p>
            </div>

            <div className="border-t-2 border-outline-variant pt-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                Plastic-Free Packaging
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Hampers are presented in woven palm-leaf boxes, handloom drawstring pouches, or
                recycled kraft board tied with unbleached cotton ribbon.
              </p>
            </div>

            <div className="border-t-2 border-outline-variant pt-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">Artisan Practices</h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Traditional hand-throwing, natural dyeing, and hand-weaving preserve low-energy
                studio methods passed down through generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT-LEVEL SUSTAINABILITY CTA */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 rounded-sm overflow-hidden bg-surface-container">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.catEcoEssentials}
                alt="Bamboo deskware and handmade cotton-rag paper journal"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
            <h2 className="font-editorial text-headline-lg-mobile md:text-headline-lg font-normal text-on-surface text-balance">
              Explore Products <em className="italic font-normal">Built to Be Kept.</em>
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Browse our full catalogue to inspect materials, origins, and care details for every
              piece.
            </p>
            <div className="flex flex-wrap gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
              >
                Explore the Collection
              </button>
              <button
                type="button"
                onClick={() => navigate('/quote')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary whitespace-nowrap"
              >
                Request a Quote
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
