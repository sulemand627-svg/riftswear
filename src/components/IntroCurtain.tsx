import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function IntroCurtain() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 900);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="riftswear-intro-curtain"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.98 }}
          transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
          onClick={() => setVisible(false)}
          aria-hidden="true"
          className="fixed inset-0 z-[70] flex cursor-pointer flex-col items-center justify-center bg-[#040406]"
        >
          <motion.span
            initial={{ opacity: 0, letterSpacing: '0.32em', y: 8 }}
            animate={{ opacity: 1, letterSpacing: '0.2em', y: 0 }}
            transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
            className="font-display text-4xl font-extrabold text-zinc-50 uppercase sm:text-5xl"
          >
            <span className="text-[#D4AF37]">RIFTS</span> WEAR
          </motion.span>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_CINEMATIC }}
            className="mt-4 h-px w-44 origin-left bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
