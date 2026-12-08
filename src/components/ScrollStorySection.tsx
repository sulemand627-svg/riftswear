import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  COMPRESSION_COLORS,
  STORY_CHAPTERS,
  type ColorId,
} from '../data/products';

interface ScrollStorySectionProps {
  onSelectColorAndJump: (colorId: ColorId, targetSection: 'studio' | 'collection') => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function ScrollStorySection({
  onSelectColorAndJump,
}: ScrollStorySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(
      STORY_CHAPTERS.length - 1,
      Math.max(0, Math.floor(latest * STORY_CHAPTERS.length))
    );
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  });

  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.96, 1.05, 1.0]);
  const imageRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-2.5, 0, 2.5]);
  const progressBarScale = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const activeChapter = STORY_CHAPTERS[activeIndex] ?? STORY_CHAPTERS[0];
  const activeColor =
    COMPRESSION_COLORS.find((c) => c.id === activeChapter.colorId) ??
    COMPRESSION_COLORS[0];

  return (
    <section
      id="story"
      ref={containerRef}
      className="relative z-10 border-t border-white/[0.07] bg-[#07070A]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Pinned Editorial Garment Frame */}
          <div className="pt-16 lg:col-span-6 lg:py-0">
            <div className="lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-5rem)] lg:flex-col lg:justify-center">
              <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-sm border border-white/[0.09] bg-[#0B0B0E] shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
                {/* Dynamic color-tuned radial aura */}
                <motion.div
                  aria-hidden="true"
                  animate={{ backgroundColor: activeColor.glowRgba }}
                  transition={{ duration: 0.7 }}
                  className="pointer-events-none absolute inset-12 rounded-full blur-[90px] opacity-75"
                />

                {/* Top slim scroll-progress gold line */}
                <div className="absolute inset-x-0 top-0 z-20 h-[2px] bg-white/[0.07]">
                  <motion.div
                    style={
                      prefersReducedMotion
                        ? { scaleX: (activeIndex + 1) / STORY_CHAPTERS.length }
                        : { scaleX: progressBarScale }
                    }
                    className="h-full w-full origin-left bg-gradient-to-r from-[#D4AF37] via-[#F5E199] to-[#D4AF37]"
                  />
                </div>

                {/* Chapter counter */}
                <div className="absolute top-4 left-5 z-20 flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-zinc-400 uppercase tabular-nums">
                  <span className="text-[#D4AF37]">
                    {activeChapter.number} / 0{STORY_CHAPTERS.length}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span>{activeColor.displayName}</span>
                </div>

                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { scale: imageScale, rotate: imageRotate }
                  }
                  className="relative flex h-full w-full items-center justify-center p-8 sm:p-10 will-change-transform"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={activeColor.id}
                      src={activeColor.image}
                      alt={`Rifts Wear ${activeColor.displayName} compression shirt detail`}
                      referrerPolicy="no-referrer"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.94, y: 14 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 1.04, y: -12 }
                      }
                      transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                      className="h-full w-full object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.85)]"
                    />
                  </AnimatePresence>
                </motion.div>

                {/* Bottom subtle scrim & spec callout */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/75 to-transparent" />
                <div className="absolute right-5 bottom-4 left-5 z-20 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-3xl font-bold tracking-[0.03em] text-[#E8C96A] tabular-nums">
                      {activeChapter.statValue}
                    </p>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-zinc-400 uppercase">
                      {activeChapter.statLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectColorAndJump(activeColor.id, 'studio')}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 bg-[#0e0e13]/90 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-zinc-200 uppercase whitespace-nowrap cursor-pointer transition-colors hover:border-[#D4AF37] hover:text-[#F5E199]"
                  >
                    <span>Inspect in 3D</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Scroll-Triggered Narrative Beats */}
          <div className="space-y-12 pb-20 lg:col-span-6 lg:space-y-0 lg:py-16">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <motion.div
                  key={chapter.number}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer border-b border-white/[0.08] py-8 transition-opacity duration-300 last:border-b-0 lg:flex lg:min-h-[62svh] lg:flex-col lg:justify-center lg:py-16 ${
                    isActive ? 'opacity-100' : 'lg:opacity-35 lg:hover:opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3 text-xs font-medium tracking-[0.2em] uppercase">
                    <span className="font-display text-lg font-bold text-[#D4AF37] tabular-nums">
                      {chapter.number}.
                    </span>
                    <span className="text-zinc-400">{chapter.kicker}</span>
                  </div>

                  <h2 className="font-display mt-4 text-[clamp(2.2rem,4vw,3.85rem)] font-extrabold leading-[0.94] tracking-[-0.01em] text-zinc-50 uppercase [text-wrap:balance]">
                    {chapter.title}
                  </h2>

                  <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-zinc-300/90 sm:text-base">
                    {chapter.body}
                  </p>

                  <div className="mt-7 flex items-center gap-6">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectColorAndJump(chapter.colorId, 'collection');
                      }}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#E8C96A] uppercase underline-offset-8 hover:underline cursor-pointer"
                    >
                      <span>Shop {chapter.colorId === 'black' ? 'Obsidian Black' : chapter.colorId === 'olive' ? 'Olive Green' : 'Midnight Blue'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
