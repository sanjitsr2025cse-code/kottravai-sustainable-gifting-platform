import { useState } from 'react';
import { PhotoTrailSection } from '../components/PhotoTrailSection';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { CATALOGUE, STITCH_IMAGES, type ProductCategory } from '../data/catalogue';

export function HomePage() {
  const { navigate, setShopCategoryFilter, setQuotePrefill } = useStore();
  const [filmOpen, setFilmOpen] = useState(false);

  const featuredProducts = [
    CATALOGUE.find((p) => p.id === 'kulhad-set'),
    CATALOGUE.find((p) => p.id === 'indigo-cotton-throw'),
    CATALOGUE.find((p) => p.id === 'wellness-box'),
    CATALOGUE.find((p) => p.id === 'festive-hamper'),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));

  const goToCategory = (category: ProductCategory | 'All') => {
    setShopCategoryFilter(category);
    navigate('/shop');
  };

  return (
    <div id="top">
      {/* SECTION 2: HERO */}
      <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-xl pb-section-md lg:pt-section-md lg:pb-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left Editorial Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-start gap-gutter-lg">
            <span className="font-label text-label-sm uppercase text-on-surface-variant border-b border-tertiary pb-gutter-xs">
              Sustainable B2B Corporate Gifting
            </span>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Gifts with meaning. Made to be remembered.
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
              Thoughtfully curated sustainable gifts for teams, clients and moments that matter.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onClick={() => goToCategory('All')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap"
              >
                Explore the Collection
              </button>

              <button
                type="button"
                onClick={() => navigate('/recommendations')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap"
              >
                Corporate Gifting
              </button>
            </div>
          </div>

          {/* Right Hybrid Visual Composition (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-gutter-md items-end">
            <div className="col-span-8 relative rounded-sm overflow-hidden bg-surface-container">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={STITCH_IMAGES.heroArtisanMain}
                  alt="Indian artisans weaving natural palm-leaf and cane gift baskets in a sunlit workshop"
                  className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-105"
                />
              </div>
              <button
                type="button"
                onClick={() => setFilmOpen(true)}
                className="w-full p-gutter-md bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-gutter-md text-left hover:bg-surface-container transition-colors duration-state-change"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                    play_circle
                  </span>
                  <span className="font-body text-body-sm text-on-surface">
                    Studio Film: Weaving Natural Cane Hampers
                  </span>
                </div>
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  01:18
                </span>
              </button>
            </div>

            <div className="col-span-4 flex flex-col gap-gutter-md">
              <div className="rounded-sm overflow-hidden bg-surface-container">
                <div className="aspect-[3/4] overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.heroTileHamper}
                    alt="Curated corporate gift hamper with woven box, handloom textile, and ceramic cups"
                    className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-105"
                  />
                </div>
              </div>
              <div className="rounded-sm overflow-hidden bg-surface-container">
                <div className="aspect-square overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.heroTileCraft}
                    alt="Artisan hands shaping raw terracotta clay on a traditional potter wheel"
                    className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: BRAND BENEFITS */}
      <section className="bg-surface-container-low border-y border-outline-variant py-section-md">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm border-t-2 border-tertiary pt-gutter-md">
              <h2 className="font-title text-title-lg text-on-surface">Thoughtfully Sustainable</h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Natural fibers, unbleached textiles, and reusable packaging chosen for lasting everyday utility.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm border-t-2 border-outline-variant pt-gutter-md">
              <h2 className="font-title text-title-lg text-on-surface">Crafted with Care</h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Handcrafted in small batches by skilled Indian artisans using time-honored regional techniques.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm border-t-2 border-outline-variant pt-gutter-md">
              <h2 className="font-title text-title-lg text-on-surface">Personalized Hampers</h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Combine products across categories with custom greeting notes and subtle corporate branding.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm border-t-2 border-outline-variant pt-gutter-md">
              <h2 className="font-title text-title-lg text-on-surface">Corporate Gifting Solutions</h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Structured bulk enquiries, dedicated account coordination, and reliable pan-India dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: SHOP BY CATEGORY */}
      <section id="shop-categories" className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-gutter-xl">
          <div>
            <span className="font-label text-label-md uppercase text-on-surface-variant block mb-gutter-sm">
              Curated Categories
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Discover the Collection
            </h2>
          </div>
          <button
            type="button"
            onClick={() => goToCategory('All')}
            className="font-label text-label-lg text-on-surface border-b border-on-surface pb-gutter-xs hover:text-primary hover:border-primary transition-colors duration-state-change whitespace-nowrap self-start md:self-auto"
          >
            Browse Full Catalogue
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
          <button
            type="button"
            onClick={() => goToCategory('Home & Living')}
            className="md:col-span-7 group block text-left bg-surface-container-low rounded-sm overflow-hidden"
          >
            <div className="aspect-[4/3] overflow-hidden bg-surface-container">
              <SafeImage
                src={STITCH_IMAGES.catHomeLiving}
                alt="Handcrafted terracotta vessels and woven cane trays"
                className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
              />
            </div>
            <header className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">Home &amp; Living</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Handcrafted terracotta, woven cane trays, and brass accents
                </p>
              </div>
              <span
                className="material-symbols-outlined text-on-surface transition-transform duration-state-change group-hover:translate-x-1"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </header>
          </button>

          <button
            type="button"
            onClick={() => goToCategory('Textiles')}
            className="md:col-span-5 group block text-left bg-surface-container-low rounded-sm overflow-hidden"
          >
            <div className="aspect-[3/4] md:aspect-auto md:h-[380px] overflow-hidden bg-surface-container">
              <SafeImage
                src={STITCH_IMAGES.catTextiles}
                alt="Handloom organic cotton table runners and natural-dyed napkins"
                className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
              />
            </div>
            <header className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">Textiles</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Handloom runners, cotton throws, and natural-dyed linens
                </p>
              </div>
              <span
                className="material-symbols-outlined text-on-surface transition-transform duration-state-change group-hover:translate-x-1"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </header>
          </button>

          <button
            type="button"
            onClick={() => goToCategory('Wellness')}
            className="md:col-span-4 group block text-left bg-surface-container-low rounded-sm overflow-hidden"
          >
            <div className="aspect-[3/4] overflow-hidden bg-surface-container">
              <SafeImage
                src={STITCH_IMAGES.catWellness}
                alt="Handmade herbal soaps, brass incense holder, and clay oil diffuser"
                className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
              />
            </div>
            <header className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">Wellness</h3>
                <p className="font-body text-body-sm text-on-surface-variant text-balance">
                  Botanical bath bars, clay diffusers, and calm rituals
                </p>
              </div>
              <span
                className="material-symbols-outlined text-on-surface transition-transform duration-state-change group-hover:translate-x-1"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </header>
          </button>

          <button
            type="button"
            onClick={() => goToCategory('Eco Essentials')}
            className="md:col-span-4 group block text-left bg-surface-container-low rounded-sm overflow-hidden"
          >
            <div className="aspect-[3/4] overflow-hidden bg-surface-container">
              <SafeImage
                src={STITCH_IMAGES.catEcoEssentials}
                alt="Bamboo desk organizer, cotton-rag paper journal, and brass pen"
                className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
              />
            </div>
            <header className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">Eco Essentials</h3>
                <p className="font-body text-body-sm text-on-surface-variant text-balance">
                  Bamboo deskware, cotton-rag journals, and everyday reusables
                </p>
              </div>
              <span
                className="material-symbols-outlined text-on-surface transition-transform duration-state-change group-hover:translate-x-1"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </header>
          </button>

          <button
            type="button"
            onClick={() => goToCategory('Corporate Gifts')}
            className="md:col-span-4 group block text-left bg-surface-container-low rounded-sm overflow-hidden"
          >
            <div className="aspect-[3/4] overflow-hidden bg-surface-container">
              <SafeImage
                src={STITCH_IMAGES.catCorporateGifts}
                alt="Curated corporate gift hampers tied with unbleached cotton ribbon"
                className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
              />
            </div>
            <header className="p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <h3 className="font-headline text-headline-md text-on-surface">Corporate Gifts</h3>
                <p className="font-body text-body-sm text-on-surface-variant text-balance">
                  Ready-to-ship and bespoke hampers for teams &amp; clients
                </p>
              </div>
              <span
                className="material-symbols-outlined text-on-surface transition-transform duration-state-change group-hover:translate-x-1"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </header>
          </button>
        </div>
      </section>

      {/* SECTION 5: FEATURED COLLECTIONS */}
      <section
        id="featured-collections"
        className="bg-surface-container-low py-section-lg border-y border-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-gutter-xl">
            <div>
              <span className="font-label text-label-md uppercase text-on-surface-variant block mb-gutter-sm">
                Selected Pieces &amp; Sets
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Thoughtfully Curated
              </h2>
            </div>
            <button
              type="button"
              onClick={() => goToCategory('All')}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap self-start md:self-auto"
            >
              View Collection
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {featuredProducts.map((product) => (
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
                    className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
                  />
                </button>
                <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${product.id}`)}
                      className="text-left hover:text-primary transition-colors"
                    >
                      <h3 className="font-title text-title-md text-on-surface">{product.name}</h3>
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
                      onClick={() => {
                        setQuotePrefill({
                          productId: product.id,
                          productPrice: product.price,
                          qty: Math.max(50, product.moq),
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

      {/* SECTION 6: ABOUT KOTTRAVAI */}
      <section id="about-kottravai" className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 rounded-sm overflow-hidden bg-surface-container">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.aboutArtisanStory}
                alt="Indian master craftswoman weaving a natural fiber basket in her sunlit studio"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start gap-gutter-lg">
            <span className="font-label text-label-md uppercase text-on-surface-variant">
              About Kottravai
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Rooted in Craft. Made with Purpose.
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Kottravai brings together regional Indian craftsmanship and contemporary corporate
              gifting. Each piece is shaped, woven, or finished by skilled artisan communities using
              natural, thoughtfully sourced materials.
            </p>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              When businesses choose handcrafted gifts, they carry forward living traditions while
              offering recipients objects made with intention and lasting utility.
            </p>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="inline-flex items-center gap-gutter-sm py-gutter-xs text-on-surface border-b border-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:text-primary hover:border-primary"
            >
              <span>Our Story</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 7: CUSTOM HAMPER CREATION */}
      <section id="create-hamper" className="bg-surface-container py-section-lg">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col items-start gap-gutter-lg order-2 lg:order-1">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                Bespoke Curation
              </span>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
                Make It Personal.
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Combine handcrafted homeware, textiles, and wellness pieces into a custom hamper
                tailored to your occasion, budget, and company identity.
              </p>

              <ol className="flex flex-col gap-gutter-md w-full border-t border-outline-variant pt-gutter-lg">
                <li className="flex items-baseline gap-gutter-md">
                  <span className="font-label text-label-md tabular-nums text-on-surface-variant">01</span>
                  <span className="font-body text-body-md text-on-surface">
                    Choose your woven box, linen pouch, or kraft presentation
                  </span>
                </li>
                <li className="flex items-baseline gap-gutter-md">
                  <span className="font-label text-label-md tabular-nums text-on-surface-variant">02</span>
                  <span className="font-body text-body-md text-on-surface">
                    Mix and match sustainable products across our catalogue
                  </span>
                </li>
                <li className="flex items-baseline gap-gutter-md">
                  <span className="font-label text-label-md tabular-nums text-on-surface-variant">03</span>
                  <span className="font-body text-body-md text-on-surface">
                    Add custom greeting cards, sleeves, and subtle logo branding
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => navigate('/create-hamper')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  redeem
                </span>
                <span>Create Your Hamper</span>
              </button>
            </div>

            <div className="lg:col-span-7 rounded-sm overflow-hidden bg-surface-container-low order-1 lg:order-2">
              <div className="aspect-[16/9] overflow-hidden">
                <SafeImage
                  src={STITCH_IMAGES.hamperBuilderFlatlay}
                  alt="Overhead arrangement of sustainable gift items ready for custom hamper assembly"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: CORPORATE GIFTING */}
      <section id="corporate-gifting" className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin py-section-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 rounded-sm overflow-hidden bg-surface-container">
            <div className="aspect-[4/3] overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.corporateGiftingLifestyle}
                alt="Woven sustainable corporate gift hamper in a sunlit modern office"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
            <span className="font-label text-label-md uppercase text-on-surface-variant">
              B2B Solutions
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-on-surface text-balance">
              Corporate Gifting, With a Difference.
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              From employee appreciation to meaningful client relationships, discover sustainable
              gifting solutions designed around your business.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-gutter-xl gap-y-gutter-md w-full py-gutter-md border-y border-outline-variant">
              <span className="font-title text-title-md text-on-surface">Employee Gifting</span>
              <span className="font-title text-title-md text-on-surface">Client Appreciation</span>
              <span className="font-title text-title-md text-on-surface">Festive Gifting</span>
              <span className="font-title text-title-md text-on-surface">Corporate Events</span>
              <span className="font-title text-title-md text-on-surface">Bulk Gifting</span>
              <span className="font-title text-title-md text-on-surface">Customized Gift Hampers</span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('/quote')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container whitespace-nowrap"
              >
                Request a Quote
              </button>

              <button
                type="button"
                onClick={() => navigate('/recommendations')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary whitespace-nowrap"
              >
                Gift Finder
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: SUSTAINABILITY */}
      <section id="sustainability" className="bg-surface-container-low border-t border-outline-variant py-section-lg">
        <div className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                Our Approach
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Responsible Choices in Every Material &amp; Stitch
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                We prioritize natural, biodegradable, and long-wearing materials—organic cotton,
                terracotta clay, bamboo, palm leaf, and handmade paper—paired with traditional craft
                skills.
              </p>

              <ul className="flex flex-col gap-gutter-sm text-on-surface">
                <li className="flex items-center gap-gutter-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">
                    Responsible product choices designed for daily reuse
                  </span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">
                    Direct collaboration with regional artisan clusters
                  </span>
                </li>
                <li className="flex items-center gap-gutter-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md">
                    Plastic-free kraft and woven packaging options
                  </span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => navigate('/sustainability')}
                className="self-start inline-flex items-center gap-gutter-sm py-gutter-xs text-on-surface border-b border-on-surface font-label text-label-lg transition-colors duration-state-change hover:text-primary hover:border-primary"
              >
                <span>Read Sustainability Report</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>

            <div className="lg:col-span-7 rounded-sm overflow-hidden bg-surface-container">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={STITCH_IMAGES.sustainabilityMaterials}
                  alt="Raw sustainable materials including unbleached cotton yarn, clay, and woven natural fibers"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: FINAL CTA WITH CURSOR PHOTO TRAIL */}
      <PhotoTrailSection id="final-cta" className="bg-surface-container-high py-section-lg">
        <div className="max-w-[820px] mx-auto px-gutter-md text-center flex flex-col items-center gap-gutter-lg py-gutter-lg">
          <h2 className="font-display text-display-md-mobile md:text-display-md text-on-secondary-container text-balance">
            Give Better. Gift Thoughtfully.
          </h2>
          <p className="font-body text-body-lg text-on-secondary-container text-pretty">
            Discover thoughtful corporate gifting solutions with Kottravai. Share your quantity,
            occasion, and timeline for a tailored proposal.
          </p>
          <button
            type="button"
            onClick={() => navigate('/quote')}
            className="inline-flex items-center justify-center px-gutter-xl py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container"
          >
            Start Your Gifting Journey
          </button>
        </div>
      </PhotoTrailSection>

      {/* STUDIO FILM PREVIEW MODAL */}
      {filmOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/75 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-film-title"
          onClick={() => setFilmOpen(false)}
        >
          <div
            className="bg-surface border border-outline-variant rounded-sm max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-gutter-md border-b border-outline-variant flex items-center justify-between">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                  Artisan Cluster Documentary · Tamil Nadu &amp; Karnataka
                </span>
                <h3 id="studio-film-title" className="font-headline text-headline-md text-on-surface">
                  Weaving Natural Cane Hampers
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFilmOpen(false)}
                aria-label="Close studio film preview"
                className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="aspect-[16/9] bg-surface-container relative">
              <SafeImage
                src={STITCH_IMAGES.heroArtisanMain}
                alt="Artisans weaving palm-leaf and cane hampers"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-on-surface/85 text-surface p-gutter-md flex items-center justify-between gap-gutter-md">
                <p className="font-body text-body-sm">
                  00:00 Sun-dried palmyra strips · 00:34 Hand-braided frames · 01:02 Unbleached cotton finishing
                </p>
                <span className="font-label text-label-md tabular-nums shrink-0">01:18</span>
              </div>
            </div>
            <div className="p-gutter-md bg-surface-container-low flex flex-wrap items-center justify-between gap-gutter-md">
              <p className="font-body text-body-sm text-on-surface-variant">
                Every woven hamper box sustains 6–8 hours of regional handcraft.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilmOpen(false);
                  navigate('/create-hamper');
                }}
                className="px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-sm font-label text-label-md hover:bg-on-primary-container whitespace-nowrap"
              >
                Build a Cane Hamper
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
