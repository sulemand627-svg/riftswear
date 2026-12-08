import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#060608]/88 backdrop-blur-xl'
          : 'border-b border-transparent bg-gradient-to-b from-[#060608]/80 via-[#060608]/30 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#hero"
          className="font-display text-2xl font-extrabold tracking-[0.16em] text-zinc-50 uppercase whitespace-nowrap shrink-0 transition-colors hover:text-[#E8C96A]"
        >
          <span className="text-[#D4AF37]">RIFTS</span> WEAR
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.06em] text-zinc-300"
        >
          <a
            href="#hero"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white underline-offset-8 hover:underline decoration-[#D4AF37]"
          >
            Hero
          </a>
          <a
            href="#studio"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white underline-offset-8 hover:underline decoration-[#D4AF37]"
          >
            3D Studio
          </a>
          <a
            href="#collection"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white underline-offset-8 hover:underline decoration-[#D4AF37]"
          >
            Collection
          </a>
          <a
            href="#sizing"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white underline-offset-8 hover:underline decoration-[#D4AF37]"
          >
            Sizing
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Open shopping bag with ${cartCount} items`}
          className="inline-flex items-center gap-2 rounded-sm border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold tracking-[0.14em] text-zinc-100 uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-[#D4AF37]/70 hover:text-[#F0D77B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
        >
          <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
          <span className="tabular-nums">Bag ({cartCount})</span>
        </button>
      </div>
    </header>
  );
}
