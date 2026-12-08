import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface GoldBorderButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
  href?: string;
  showArrow?: boolean;
  className?: string;
}

export function GoldBorderButton({
  children,
  variant = 'primary',
  onClick,
  href,
  showArrow = false,
  className = '',
}: GoldBorderButtonProps) {
  const isPrimary = variant === 'primary';

  const baseClasses = [
    'gold-border-beam group relative inline-flex items-center justify-center gap-2.5',
    'rounded-sm px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase',
    'whitespace-nowrap shrink-0 cursor-pointer select-none',
    'transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
    'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#D4AF37]',
    isPrimary
      ? 'bg-gradient-to-b from-[#E5C65C] via-[#D4AF37] to-[#B69022] text-[#09090B] shadow-[0_0_24px_rgba(212,175,55,0.22)] hover:shadow-[0_0_38px_rgba(212,175,55,0.44)] hover:brightness-105'
      : 'bg-[#0E0E13]/85 text-zinc-100 backdrop-blur-md shadow-[0_0_20px_rgba(0,0,0,0.45)] hover:bg-[#16161D]/95 hover:text-[#F5E199] hover:shadow-[0_0_32px_rgba(212,175,55,0.20)]',
    className,
  ].join(' ');

  const innerContent = (
    <>
      {/* Subtle sliding sheen on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm"
      >
        <span
          className={`absolute inset-y-0 -left-full w-1/2 skew-x-[-24deg] transition-transform duration-700 ease-out group-hover:translate-x-[340%] ${
            isPrimary
              ? 'bg-gradient-to-r from-transparent via-white/35 to-transparent'
              : 'bg-gradient-to-r from-transparent via-[#D4AF37]/18 to-transparent'
          }`}
        />
      </span>
      <span className="relative z-10">{children}</span>
      {showArrow && (
        <ArrowRight
          className="relative z-10 h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
          strokeWidth={2.2}
        />
      )}
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        onClick={onClick}
        whileTap={{ scale: 0.97 }}
        className={baseClasses}
      >
        {innerContent}
      </motion.a>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className={baseClasses}
    >
      {innerContent}
    </motion.button>
  );
}
