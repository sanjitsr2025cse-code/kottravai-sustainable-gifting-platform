import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { STITCH_IMAGES, type ProductCategory } from '../data/catalogue';

interface CraftChapter {
  id: string;
  label: string;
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
    label: 'Woven & Cane',
    category: 'Textiles',
    ctaLabel: 'Browse Woven & Handloom',
    mainImg: STITCH_IMAGES.heroArtisanMain,
    mainAlt: 'Indian artisans weaving natural palm-leaf and cane gift baskets in a sunlit workshop',
    topImg: STITCH_IMAGES.bananaFiberBaskets,
    topAlt: 'Hand-braided Sankarankovil banana stem fiber storage baskets and tote bag',
    bottomImg: STITCH_IMAGES.caneServingTrays,
    bottomAlt: 'Handwoven cane nesting serving trays with brushed brass handles',
  },
  {
    id: 'terracotta',
    label: 'Terracotta',
    category: 'Home & Living',
    ctaLabel: 'Browse Terracotta Ware',
    mainImg: STITCH_IMAGES.heroTileCraft,
    mainAlt: 'Artisan hands shaping raw terracotta clay on a traditional potter wheel',
    topImg: STITCH_IMAGES.catHomeLiving,
    topAlt: 'Surandai terracotta chai kulhads arranged on a woven palm tray',
    bottomImg: STITCH_IMAGES.terracottaJewelrySet,
    bottomAlt: 'Hand-painted Surandai terracotta jhumka earrings and pendant necklace',
  },
  {
    id: 'coconut-shell',
    label: 'Coconut Shell',
    category: 'Eco Essentials',
    ctaLabel: 'Browse Coconut Craft',
    mainImg: STITCH_IMAGES.coconutShellCups,
    mainAlt: 'Hand-polished Mathalamparai coconut shell tea cups, bowls, and wooden spoons',
    topImg: STITCH_IMAGES.coconutShellDesk,
    topAlt: 'Carved coconut shell desk pen pot, mobile phone stand, and tealight holders',
    bottomImg: STITCH_IMAGES.coconutSoapHolders,
    bottomAlt: 'Perforated coconut shell soap tray with herbal bath bars and neem comb',
  },
  {
    id: 'hampers',
    label: 'Corporate Hampers',
    category: 'Corporate Gifts',
    ctaLabel: 'Browse Corporate Hampers',
    mainImg: STITCH_IMAGES.heroTileHamper,
    mainAlt: 'Curated corporate gift hamper with woven cane box, stoneware mugs, and cotton towel',
    topImg: STITCH_IMAGES.catCorporateGifts,
    topAlt: 'Festive corporate gift hampers wrapped in unbleached cotton ribbon',
    bottomImg: STITCH_IMAGES.brassUrlisDiyas,
    bottomAlt: 'Hand-cast brass urli floral bowl paired with brass and terracotta diyas',
  },
];

const CYCLE_INTERVAL_MS = 5000;

interface HeroCrossfadeFrameProps {
  slides: { id: string; src: string; alt: string }[];
  activeIdx: number;
  prevIdx: number;
  delay?: number;
  prefersReducedMotion: boolean | null;
}

function HeroCrossfadeFrame({
  slides,
  activeIdx,
  prevIdx,
  delay = 0,
  prefersReducedMotion,
}: HeroCrossfadeFrameProps) {
  return (
    <div className="relative w-full h-full transition-transform duration-image-hover ease-image-hover group-hover:scale-105">
      {slides.map((slide, idx) => {
        const isActive = idx === activeIdx;
        const isPrev = idx === prevIdx && !isActive;
        const zIndex = isActive ? 2 : isPrev ? 1 : 0;
        const targetOpacity = isActive || isPrev ? 1 : 0;

        return (
          <motion.img
            key={slide.id}
            src={slide.src}
            alt={slide.alt}
            aria-hidden={!isActive}
            loading={idx === 0 || isActive || isPrev ? 'eager' : 'lazy'}
            fetchPriority={idx === 0 ? 'high' : 'low'}
            decoding="async"
            initial={false}
            animate={{
              opacity: targetOpacity,
              scale: prefersReducedMotion ? 1 : isActive ? 1 : 1.025,
            }}
            transition={
              prefersReducedMotion || isPrev
                ? { duration: 0 }
                : {
                    opacity: { duration: 0.75, delay: isActive ? delay : 0, ease: [0.22, 1, 0.36, 1] },
                    scale: { duration: 0.9, delay: isActive ? delay : 0, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            className="absolute inset-0 w-full h-full object-cover will-change-[opacity,transform]"
            style={{ zIndex }}
          />
        );
      })}
    </div>
  );
}

const MAIN_SLIDES = CRAFT_CHAPTERS.map((c) => ({
  id: `${c.id}-main`,
  src: c.mainImg,
  alt: c.mainAlt,
}));

const TOP_SLIDES = CRAFT_CHAPTERS.map((c) => ({
  id: `${c.id}-top`,
  src: c.topImg,
  alt: c.topAlt,
}));

const BOTTOM_SLIDES = CRAFT_CHAPTERS.map((c) => ({
  id: `${c.id}-bottom`,
  src: c.bottomImg,
  alt: c.bottomAlt,
}));

interface HeroCraftStageProps {
  onSelectCategory: (category: ProductCategory | 'All') => void;
  onExploreRecommendations: () => void;
}

export function HeroCraftStage({
  onSelectCategory,
  onExploreRecommendations,
}: HeroCraftStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [{ activeIdx, prevIdx }, setSlideState] = useState({ activeIdx: 0, prevIdx: 0 });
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
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setSlideState((prev) => ({
        prevIdx: prev.activeIdx,
        activeIdx: (prev.activeIdx + 1) % CRAFT_CHAPTERS.length,
      }));
    }, CYCLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const selectChapter = (idx: number) => {
    setSlideState((prev) => ({
      prevIdx: prev.activeIdx,
      activeIdx: idx,
    }));
  };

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
              Gift Finder
            </button>
          </div>
        </motion.div>

        {/* Right Dynamic Asymmetric Gallery (7 cols) */}
        <motion.div
          ref={stageRef}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="lg:col-span-7 grid grid-cols-12 gap-gutter-md items-stretch"
        >
          <motion.button
            type="button"
            onClick={() => onSelectCategory(chapter.category)}
            style={prefersReducedMotion ? undefined : { x: mainShiftX, y: mainShiftY }}
            className="col-span-12 sm:col-span-8 group relative rounded-sm overflow-hidden bg-surface-container border border-outline-variant text-left block"
            aria-label={chapter.ctaLabel}
          >
            <div className="aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden relative">
              <HeroCrossfadeFrame
                slides={MAIN_SLIDES}
                activeIdx={activeIdx}
                prevIdx={prevIdx}
                delay={0}
                prefersReducedMotion={prefersReducedMotion}
              />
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
              <div className="aspect-square sm:aspect-[3/4] overflow-hidden relative">
                <HeroCrossfadeFrame
                  slides={TOP_SLIDES}
                  activeIdx={activeIdx}
                  prevIdx={prevIdx}
                  delay={0.1}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectCategory(chapter.category)}
              className="group rounded-sm overflow-hidden bg-surface-container border border-outline-variant text-left block"
              aria-label={`${chapter.bottomAlt} — view collection`}
            >
              <div className="aspect-square overflow-hidden relative">
                <HeroCrossfadeFrame
                  slides={BOTTOM_SLIDES}
                  activeIdx={activeIdx}
                  prevIdx={prevIdx}
                  delay={0.2}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>
            </button>
          </motion.div>

          {/* Chapter Switcher */}
          <div className="col-span-12 flex flex-wrap items-center gap-gutter-xs pt-gutter-xs" role="tablist" aria-label="Craft chapters">
            {CRAFT_CHAPTERS.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectChapter(idx)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
