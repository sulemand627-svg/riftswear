import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  HERO_ATHLETE_IMAGE,
  UNIT_PRICE_PKR,
  formatPKR,
  type ColorId,
  type CompressionColor,
  type LightingPresetId,
  type SleeveType,
} from '../data/products';
import { AtmosphericCanvas } from './AtmosphericCanvas';
import { CinematicHeadline } from './CinematicHeadline';
import { GoldBorderButton } from './GoldBorderButton';
import { ProductStage3D } from './ProductStage3D';

interface HeroSectionProps {
  selectedColorId: ColorId;
  onSelectColor: (id: ColorId) => void;
  sleeve: SleeveType;
  onSelectSleeve: (sleeve: SleeveType) => void;
  lightingPreset: LightingPresetId;
  onQuickAdd: (color: CompressionColor, sleeve: SleeveType) => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function HeroSection({
  selectedColorId,
  onSelectColor,
  sleeve,
  onSelectSleeve,
  lightingPreset,
  onQuickAdd,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  // Scroll-linked parallax for background, text, and product stage
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgScrollY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScrollScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const copyScrollY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0]);
  const stageScrollY = useTransform(scrollYProgress, [0, 1], ['0%', '9%']);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);

  // Subtle pointer parallax on the background athlete image (desktop)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 50, damping: 24 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 50, damping: 24 });
  const bgParallaxX = useTransform(smoothMouseX, [-0.5, 0.5], [14, -14]);
  const bgParallaxY = useTransform(smoothMouseY, [-0.5, 0.5], [8, -8]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#060608] pt-20 pb-14 lg:pt-24 lg:pb-16"
    >
      {/* 1. Full-screen Cinematic Background with Athletic Male Model */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: bgScrollY,
                scale: bgScrollScale,
              }
        }
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { x: bgParallaxX, y: bgParallaxY }
          }
          className="h-full w-full"
        >
          {!bgFailed ? (
            <img
              src={HERO_ATHLETE_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="animate-hero-breath h-full w-full object-cover object-[48%_20%] brightness-[0.72] contrast-[1.12] saturate-[0.82]"
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(ellipse_at_45%_25%,#1f1d18_0%,#0b0b0e_55%,#060608_100%)]" />
          )}
        </motion.div>

        {/* Measured multi-directional cinema scrim for high contrast while showcasing the athlete */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#060608]/94 via-[#060608]/54 to-[#060608]/88" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060608]/82 via-transparent to-[#060608]" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 48% 36%, transparent 25%, rgba(6, 6, 8, 0.66) 100%)',
          }}
        />
      </motion.div>

      {/* 2. Dramatic Overhead Volumetric Gym Spotlight Beams */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        <div
          className="animate-spotlight absolute -top-24 left-[34%] h-[85vh] w-[42vw] -translate-x-1/2 rotate-[-10deg] blur-[68px]"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 0%, transparent 152deg, rgba(226, 192, 79, 0.16) 178deg, rgba(255, 240, 195, 0.09) 186deg, transparent 212deg)',
          }}
        />
        <div
          className="animate-spotlight absolute -top-16 right-[10%] h-[78vh] w-[36vw] rotate-[12deg] blur-[76px]"
          style={{
            background:
              'conic-gradient(from 180deg at 50% 0%, transparent 156deg, rgba(212, 175, 55, 0.11) 182deg, transparent 208deg)',
            animationDelay: '-4s',
          }}
        />
      </div>

      {/* 3. Subtle Volumetric Drifting Smoke Layers (CSS GPU composited) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        <div
          className="animate-smoke-a absolute -bottom-24 -left-1/4 h-[62vh] w-[95vw] rounded-full blur-[95px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(160, 160, 175, 0.17) 0%, rgba(70, 70, 82, 0.08) 45%, transparent 72%)',
          }}
        />
        <div
          className="animate-smoke-b absolute bottom-4 -right-1/4 h-[54vh] w-[85vw] rounded-full blur-[105px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(212, 175, 55, 0.09) 0%, rgba(120, 120, 132, 0.11) 42%, transparent 74%)',
          }}
        />
      </div>

      {/* 4. Floating Chalk & Gold Ember Particles */}
      <div className="pointer-events-none absolute inset-0 z-[3]">
        <AtmosphericCanvas />
      </div>

      {/* 5. Main Foreground Content Grid */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Letter-by-letter Headline + CTAs + Quiet Proof Strip */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: copyScrollY, opacity: copyOpacity }
            }
            className="lg:col-span-7 will-change-transform"
          >
            <CinematicHeadline />

            {/* Dual Animated Gold-Border CTA Buttons */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 1.28, ease: EASE_CINEMATIC }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <GoldBorderButton
                variant="primary"
                showArrow
                onClick={() => scrollToSection('collection')}
              >
                SHOP NOW
              </GoldBorderButton>

              <GoldBorderButton
                variant="secondary"
                onClick={() => scrollToSection('studio')}
              >
                EXPLORE COLLECTION
              </GoldBorderButton>
            </motion.div>

            {/* Unboxed Architectural Spec Strip (Zero Pills, Tabular Numbers) */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 1.44, ease: EASE_CINEMATIC }}
              className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/[0.1] pt-6 max-w-lg"
            >
              <div>
                <p className="font-display text-xl font-bold tracking-[0.04em] text-zinc-50 tabular-nums">
                  {formatPKR(UNIT_PRICE_PKR)}
                </p>
                <p className="text-[11px] tracking-[0.12em] text-zinc-400 uppercase">
                  Half &amp; Full Sleeve
                </p>
              </div>
              <div aria-hidden="true" className="hidden h-7 w-px bg-white/[0.1] sm:block" />
              <div>
                <p className="font-display text-xl font-bold tracking-[0.04em] text-zinc-50 tabular-nums">
                  4-Way
                </p>
                <p className="text-[11px] tracking-[0.12em] text-zinc-400 uppercase">
                  Sweat-Wick Knit
                </p>
              </div>
              <div aria-hidden="true" className="hidden h-7 w-px bg-white/[0.1] sm:block" />
              <div>
                <p className="font-display text-xl font-bold tracking-[0.04em] text-zinc-50 tabular-nums">
                  48h
                </p>
                <p className="text-[11px] tracking-[0.12em] text-zinc-400 uppercase">
                  Nationwide Dispatch
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column: Interactive 3D Compression Shirt Showcase */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: stageScrollY, opacity: stageOpacity }
            }
            className="lg:col-span-5 will-change-transform"
          >
            <ProductStage3D
              selectedColorId={selectedColorId}
              onSelectColor={onSelectColor}
              sleeve={sleeve}
              onSelectSleeve={onSelectSleeve}
              lightingPreset={lightingPreset}
              onQuickAdd={onQuickAdd}
            />
          </motion.div>
        </div>
      </div>

      {/* 6. Subtle Scroll Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollToSection('collection')}
        initial={prefersReducedMotion ? { opacity: 0.7 } : { opacity: 0 }}
        animate={{ opacity: 0.75 }}
        transition={{ delay: 1.7, duration: 0.8 }}
        aria-label="Scroll to featured compression collection"
        className="group absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-medium tracking-[0.26em] text-zinc-400 uppercase cursor-pointer transition-colors hover:text-[#E8C96A] lg:flex"
      >
        <span>Scroll</span>
        <span className="relative h-8 w-px overflow-hidden bg-white/15">
          <motion.span
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? undefined
                : { y: ['-100%', '100%'] }
            }
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-[#D4AF37] to-transparent"
          />
        </span>
      </motion.button>
    </section>
  );
}
