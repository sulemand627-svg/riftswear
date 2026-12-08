import { motion, useReducedMotion } from 'motion/react';

interface AnimatedWordProps {
  word: string;
  startDelay: number;
  highlightGold?: boolean;
  className?: string;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

function AnimatedWord({
  word,
  startDelay,
  highlightGold = false,
  className = '',
}: AnimatedWordProps) {
  const prefersReducedMotion = useReducedMotion();
  const letters = Array.from(word);

  return (
    <span className={`inline-flex whitespace-nowrap ${className}`}>
      {letters.map((char, index) => {
        const delay = startDelay + index * 0.032;
        return (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden align-bottom pb-[0.04em]"
          >
            <motion.span
              className={`inline-block will-change-transform ${
                highlightGold ? 'text-gold-shimmer' : 'text-zinc-50'
              }`}
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: '108%', rotateX: -28 }
              }
              animate={{ opacity: 1, y: '0%', rotateX: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.72,
                delay: prefersReducedMotion ? 0 : delay,
                ease: EASE_CINEMATIC,
              }}
            >
              {char}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export function CinematicHeadline() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative select-none">
      {/* Subtle quiet unboxed editorial metadata line (zero pills) */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.06, ease: EASE_CINEMATIC }}
        className="mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-[0.22em] text-zinc-400 uppercase"
      >
        <span className="text-[#D4AF37]">Pro Compression Series</span>
        <span aria-hidden="true" className="text-zinc-600">
          ·
        </span>
        <span>Drop 01</span>
        <span aria-hidden="true" className="text-zinc-600">
          ·
        </span>
        <span>5 Colorways</span>
      </motion.div>

      <h1
        className="font-display font-extrabold uppercase leading-[0.88] tracking-[-0.015em] [text-wrap:balance]"
        aria-label="BUILT DIFFERENT. WEAR THE GRIND."
      >
        {/* Line 1: BUILT DIFFERENT. */}
        <span className="block text-[clamp(3.35rem,6.8vw,6.25rem)]" aria-hidden="true">
          <AnimatedWord word="BUILT" startDelay={0.14} />
          <span className="inline-block w-[0.22em]" />
          <AnimatedWord word="DIFFERENT." startDelay={0.32} highlightGold />
        </span>

        {/* Thin animated metallic gold hairline divider */}
        <motion.span
          aria-hidden="true"
          className="my-3.5 block h-px w-full max-w-[26rem] origin-left bg-gradient-to-r from-[#D4AF37] via-[#F0D77B]/65 to-transparent"
          initial={prefersReducedMotion ? { scaleX: 1, opacity: 0.8 } : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 0.85 }}
          transition={{ duration: 0.9, delay: 0.62, ease: EASE_CINEMATIC }}
        />

        {/* Line 2: WEAR THE GRIND. */}
        <span className="block text-[clamp(2.35rem,4.7vw,4.35rem)] tracking-[0.02em]" aria-hidden="true">
          <AnimatedWord word="WEAR" startDelay={0.68} />
          <span className="inline-block w-[0.22em]" />
          <AnimatedWord word="THE" startDelay={0.82} />
          <span className="inline-block w-[0.22em]" />
          <AnimatedWord word="GRIND." startDelay={0.94} />
        </span>
      </h1>

      {/* Supporting concise copy */}
      <motion.p
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.72, delay: 1.12, ease: EASE_CINEMATIC }}
        className="mt-6 max-w-md text-[15px] leading-relaxed font-normal text-zinc-300/90 sm:text-base"
      >
        Second-skin four-way stretch compression engineered to lock in muscle contour, regulate heat, and outlast your heaviest sessions.
      </motion.p>
    </div>
  );
}
