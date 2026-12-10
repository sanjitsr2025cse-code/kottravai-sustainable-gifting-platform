import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { STITCH_IMAGES } from '../data/catalogue';

interface TrailPhoto {
  id: number;
  src: string;
  x: number;
  y: number;
  rotate: number;
}

const TRAIL_IMAGES = [
  STITCH_IMAGES.heroArtisanMain,
  STITCH_IMAGES.heroTileHamper,
  STITCH_IMAGES.catHomeLiving,
  STITCH_IMAGES.catTextiles,
  STITCH_IMAGES.catWellness,
  STITCH_IMAGES.catEcoEssentials,
  STITCH_IMAGES.catCorporateGifts,
  STITCH_IMAGES.caneServingTrays,
  STITCH_IMAGES.indigoCottonThrow,
  STITCH_IMAGES.blockprintTotePouch,
  STITCH_IMAGES.nilgiriTeaRitual,
  STITCH_IMAGES.vetiverCandleTrio,
  STITCH_IMAGES.bambooFlaskSleeve,
  STITCH_IMAGES.aboutArtisanStory,
  STITCH_IMAGES.hamperBuilderFlatlay,
  STITCH_IMAGES.corporateGiftingLifestyle,
  STITCH_IMAGES.sustainabilityMaterials,
  STITCH_IMAGES.heroTileCraft,
  STITCH_IMAGES.coconutShellCups,
  STITCH_IMAGES.coconutShellDesk,
  STITCH_IMAGES.terracottaJewelrySet,
  STITCH_IMAGES.bananaFiberBaskets,
  STITCH_IMAGES.coconutSoapHolders,
  STITCH_IMAGES.brassUrlisDiyas,
  STITCH_IMAGES.terracottaCarafeSet,
  STITCH_IMAGES.khadiLinenStole,
  STITCH_IMAGES.herbalAyurvedicElixir,
  STITCH_IMAGES.corkBrassDeskKit,
  STITCH_IMAGES.festiveBrassHamper,
  STITCH_IMAGES.palmFiberTote,
];

const MIN_SPAWN_DISTANCE = 84;
const MAX_ACTIVE_TRAIL = 7;
const LIFETIME_MS = 950;

export function PhotoTrailSection({
  id,
  className = '',
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [trail, setTrail] = useState<TrailPhoto[]>([]);
  const containerRef = useRef<HTMLElement | null>(null);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const nextIdRef = useRef(0);
  const imgIdxRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;

    const target = containerRef.current;
    if (!target) return;

    let cancelled = false;
    const preloadTrailImages = () => {
      if (cancelled) return;
      for (const src of TRAIL_IMAGES) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    };

    if (typeof IntersectionObserver === 'undefined') {
      const timer = window.setTimeout(preloadTrailImages, 3000);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          preloadTrailImages();
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );

    observer.observe(target);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [prefersReducedMotion]);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType !== 'mouse') return;
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const last = lastPosRef.current;
      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        if (Math.hypot(dx, dy) < MIN_SPAWN_DISTANCE) {
          return;
        }
      }

      lastPosRef.current = { x, y };
      const idNum = ++nextIdRef.current;
      const src = TRAIL_IMAGES[imgIdxRef.current % TRAIL_IMAGES.length];
      imgIdxRef.current += 1;
      const rotate = ((idNum % 5) - 2) * 3.5;

      setTrail((prev) => [...prev.slice(-(MAX_ACTIVE_TRAIL - 1)), { id: idNum, src, x, y, rotate }]);

      window.setTimeout(() => {
        setTrail((prev) => prev.filter((item) => item.id !== idNum));
      }, LIFETIME_MS);
    },
    [prefersReducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    lastPosRef.current = null;
  }, []);

  return (
    <section
      ref={containerRef}
      id={id}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <AnimatePresence>
          {trail.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.72, rotate: item.rotate - 4 }}
              animate={{ opacity: 0.92, scale: 1, rotate: item.rotate }}
              exit={{ opacity: 0, scale: 0.84, y: -14 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{
                left: item.x,
                top: item.y,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-28 sm:w-36 aspect-[3/4] p-1 bg-surface-container-low border border-outline-variant rounded-sm shadow-md"
            >
              <img
                src={item.src}
                alt=""
                loading="eager"
                className="w-full h-full object-cover rounded-[1px]"
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative z-10">{children}</div>
    </section>
  );
}
