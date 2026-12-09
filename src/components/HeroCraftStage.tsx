import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { STITCH_IMAGES, type ProductCategory } from '../data/catalogue';
import { SafeImage } from './SafeImage';

interface CraftChapter {
  id: string;
  label: string;
  hub: string;
  category: ProductCategory;
  ctaLabel: string;
  mainImg: string;
  mainAlt: string;
  topImg: string;
  topAlt: string;
  bottomImg: string;
  bottomAlt: string;
}

const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: 'cane-fiber',
    label: 'Woven & Fiber',
    hub: 'Sankarankovil Weaving Hub',
    category: 'Textiles',
    ctaLabel: 'Browse Textiles',
    mainImg: STITCH_IMAGES.heroArtisanMain,
    mainAlt: 'Indian artisans weaving natural palm-leaf and cane gift baskets in a sunlit workshop',
    topImg: STITCH_IMAGES.bananaFiberBaskets,
    topAlt: 'Hand-braided Sankarankovil banana stem fiber storage baskets and tote bag',
    bottomImg: STITCH_IMAGES.caneServingTrays,
    bottomAlt: 'Handwoven cane nesting serving trays with brushed brass handles',
  },
  {
    id: 'terracotta',
    label: 'Surandai Clay',
    hub: 'Surandai Pottery Cluster',
    category: 'Home & Living',
    ctaLabel: 'Browse Home & Living',
    mainImg: STITCH_IMAGES.heroTileCraft,
    mainAlt: 'Artisan hands shaping raw terracotta clay on a traditional potter wheel',
    topImg: STITCH_IMAGES.catHomeLiving,
    topAlt: 'Surandai terracotta chai kulhads arranged on a woven palm tray',
    bottomImg: STITCH_IMAGES.terracottaJewelrySet,
    bottomAlt: 'Hand-painted Surandai terracotta jhumka earrings and pendant necklace',
  },
  {
    id: 'coconut-shell',
    label: 'Coconut Craft',
    hub: 'Mathalamparai Coconut Hub',
    category: 'Eco Essentials',
    ctaLabel: 'Browse Eco Essentials',
    mainImg: STITCH_IMAGES.coconutShellCups,
    mainAlt: 'Hand-polished Mathalamparai coconut shell tea cups, bowls, and wooden spoons',
    topImg: STITCH_IMAGES.coconutShellDesk,
    topAlt: 'Carved coconut shell desk pen pot, mobile phone stand, and tealight holders',
    bottomImg: STITCH_IMAGES.coconutSoapHolders,
    bottomAlt: 'Perforated coconut shell soap tray with herbal bath bars and neem comb',
  },
  {
    id: 'hampers',
    label: 'Hampers',
    hub: 'Kottravai Gifting Studio',
    category: 'Corporate Gifts',
    ctaLabel: 'Browse Hampers',
    mainImg: STITCH_IMAGES.heroTileHamper,
    mainAlt: 'Curated corporate gift hamper with woven cane box, stoneware mugs, and cotton towel',
    topImg: STITCH_IMAGES.catCorporateGifts,
    topAlt: 'Festive corporate gift hampers wrapped in unbleached cotton ribbon',
    bottomImg: STITCH_IMAGES.brassUrlisDiyas,
    bottomAlt: 'Hand-cast brass urli floral bowl paired with brass and terracotta diyas',
  },
];

const CYCLE_INTERVAL_MS = 5500;

interface HeroCraftStageProps {
  onSelectCategory: (category: ProductCategory | 'All') => void;
  onExploreRecommendations: () => void;
}

export function HeroCraftStage({
  onSelectCategory,
  onExploreRecommendations,
}: HeroCraftStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 22, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 22, mass: 0.6 });

  const mainShiftX = useTransform(smoothX, [-1, 1], [-8, 8]);
  const mainShiftY = useTransform(smoothY, [-1, 1], [-6, 6]);
  const sideShiftX = useTransform(smoothX, [-1, 1], [10, -10]);
  const sideShiftY = useTransform(smoothY, [-1, 1], [8, -8]);

  useEffect(() => {
    for (const c of CRAFT_CHAPTERS) {
      for (const src of [c.mainImg, c.topImg, c.bottomImg]) {
        const img = new Image();
        img.src = src;
      }
    }
  }, []);

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CRAFT_CHAPTERS.length);
    }, CYCLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(Math.max(-1, Math.min(1, nx)));
    pointerY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    setPaused(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const chapter = CRAFT_CHAPTERS[activeIdx];

  return (
    <section className="max-w-[1360px] mx-auto px-gutter-md md:px-page-margin pt-gutter-xl pb-section-md lg:pt-section-md lg:pb-section-lg overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left Editorial Column (5 cols) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 flex flex-col items-start gap-gutter-lg"
        >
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
              onClick={() => onSelectCategory('All')}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap"
            >
              Explore the Collection
            </button>

            <button
              type="button"
              onClick={onExploreRecommendations}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-secondary border border-secondary rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-secondary hover:text-on-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary whitespace-nowrap"
            >
              Corporate Gifting
            </button>
          </div>
        </motion.div>

        {/* Right Interactive Origin Showcase (7 cols) */}
        <motion.div
          ref={stageRef}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          onPointerEnter={() => setPaused(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="lg:col-span-7 flex flex-col gap-gutter-md"
        >
          {/* Three-Frame Asymmetric Gallery with Pointer Depth */}
          <div className="grid grid-cols-12 gap-gutter-md items-stretch">
            <motion.button
              type="button"
              onClick={() => onSelectCategory(chapter.category)}
              style={prefersReducedMotion ? undefined : { x: mainShiftX, y: mainShiftY }}
              className="col-span-12 sm:col-span-8 group relative rounded-sm overflow-hidden bg-surface-container border border-outline-variant text-left block"
              aria-label={`${chapter.label} — ${chapter.ctaLabel}`}
            >
              <div className="aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={chapter.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full"
                  >
                    <SafeImage
                      src={chapter.mainImg}
                      alt={chapter.mainAlt}
                      className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.button>

            <motion.div
              style={prefersReducedMotion ? undefined : { x: sideShiftX, y: sideShiftY }}
              className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:flex sm:flex-col gap-gutter-md"
            >
              <button
                type="button"
                onClick={() => onSelectCategory(chapter.category)}
                className="group rounded-sm overflow-hidden bg-surface-container border border-outline-variant text-left block"
                aria-label={`${chapter.topAlt} — view collection`}
              >
                <div className="aspect-square sm:aspect-[3/4] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${chapter.id}-top`}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.32, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full"
                    >
                      <SafeImage
                        src={chapter.topImg}
                        alt={chapter.topAlt}
                        className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectCategory(chapter.category)}
                className="group rounded-sm overflow-hidden bg-surface-container border border-outline-variant text-left block"
                aria-label={`${chapter.bottomAlt} — view collection`}
              >
                <div className="aspect-square overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${chapter.id}-bottom`}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                      transition={{ duration: 0.32, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full"
                    >
                      <SafeImage
                        src={chapter.bottomImg}
                        alt={chapter.bottomAlt}
                        className="w-full h-full object-cover transition-transform duration-image-hover ease-image-hover group-hover:scale-105"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </button>
            </motion.div>
          </div>

          {/* Interactive Craft Cluster Switcher */}
          <div className="bg-surface-container-low border border-outline-variant rounded-sm p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
            <div
              className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-gutter-xs w-full sm:w-auto"
              role="tablist"
              aria-label="Explore Kottravai Artisan Craft Hubs"
            >
              {CRAFT_CHAPTERS.map((item, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveIdx(idx)}
                    onFocus={() => setPaused(true)}
                    onBlur={() => setPaused(false)}
                    className={`relative px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap text-center ${
                      active
                        ? 'text-on-secondary'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-craft-active-tab"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 bg-secondary rounded-sm -z-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSelectCategory(chapter.category)}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs font-label text-label-md text-primary hover:underline whitespace-nowrap shrink-0 ml-auto"
            >
              <span>{chapter.ctaLabel}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
