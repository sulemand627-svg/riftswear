import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Plus, Star, X } from 'lucide-react';
import {
  COMPRESSION_COLORS,
  SIZES,
  SLEEVE_OPTIONS,
  UNIT_PRICE_PKR,
  formatPKR,
  type ColorId,
  type CompressionColor,
  type ShirtSize,
  type SleeveType,
} from '../data/products';

interface QuickViewModalProps {
  colorId: ColorId | null;
  initialSleeve: SleeveType;
  onClose: () => void;
  onSelectColor: (id: ColorId) => void;
  onAddToCart: (
    color: CompressionColor,
    sleeve: SleeveType,
    size: ShirtSize
  ) => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function QuickViewModal({
  colorId,
  initialSleeve,
  onClose,
  onSelectColor,
  onAddToCart,
}: QuickViewModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sleeve, setSleeve] = useState<SleeveType>(initialSleeve);
  const [size, setSize] = useState<ShirtSize>('M');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSleeve(initialSleeve);
  }, [initialSleeve, colorId]);

  useEffect(() => {
    if (!colorId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [colorId, onClose]);

  const product = colorId
    ? COMPRESSION_COLORS.find((c) => c.id === colorId) ?? null
    : null;
  const sleeveMeta =
    SLEEVE_OPTIONS.find((s) => s.id === sleeve) ?? SLEEVE_OPTIONS[0];

  const handleAdd = () => {
    if (!product) return;
    onAddToCart(product, sleeve, size);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.displayName}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
          />

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 16 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
            className="relative z-10 grid max-h-[90svh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-sm border border-white/[0.12] bg-[#0B0B0E] shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product preview"
              className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-sm border border-white/10 bg-[#070709]/90 text-zinc-300 cursor-pointer transition-colors hover:border-[#D4AF37]/60 hover:text-zinc-50"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Column: Studio Image */}
            <div className="relative flex items-center justify-center bg-[#08080B] p-8 md:col-span-6 md:min-h-[520px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-10 rounded-full blur-[80px] opacity-70"
                style={{ backgroundColor: product.glowRgba }}
              />
              <img
                src={product.image}
                alt={`Rifts Wear ${product.displayName} compression shirt`}
                referrerPolicy="no-referrer"
                className="relative z-10 max-h-[420px] w-full object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)]"
              />
              <span className="absolute bottom-4 left-5 text-[11px] font-medium tracking-[0.14em] text-zinc-400 uppercase tabular-nums">
                {product.skuCode} · {sleeveMeta.gsm}
              </span>
            </div>

            {/* Right Column: Contiguous Purchase Module */}
            <div className="flex flex-col justify-between gap-6 border-t border-white/[0.08] p-6 sm:p-8 md:col-span-6 md:border-t-0 md:border-l">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
                  <span className="text-[#D4AF37] uppercase tracking-[0.14em] font-medium">
                    Pro Compression
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-zinc-200">
                    <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
                    {product.rating.toFixed(1)}
                  </span>
                  <span>({product.reviewCount} reviews)</span>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-3xl font-bold tracking-[0.03em] text-zinc-50 uppercase sm:text-4xl">
                    {product.displayName}
                  </h2>
                  <p className="font-display text-2xl font-bold text-[#E8C96A] tabular-nums whitespace-nowrap">
                    {formatPKR(UNIT_PRICE_PKR)}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-zinc-300/90">
                  {product.description}
                </p>

                {/* Color Swatch Selector */}
                <div className="pt-1">
                  <p className="text-xs font-medium text-zinc-400">
                    Colour: <span className="text-zinc-100">{product.displayName}</span>
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    {COMPRESSION_COLORS.map((c) => {
                      const active = c.id === product.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectColor(c.id)}
                          aria-label={`Switch to ${c.displayName}`}
                          aria-pressed={active}
                          className="flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
                        >
                          <span
                            className={`h-6 w-6 rounded-full border transition-all ${
                              active
                                ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/80 ring-offset-2 ring-offset-[#0B0B0E]'
                                : 'border-white/25 hover:border-white/60'
                            }`}
                            style={{ backgroundColor: c.swatchHex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sleeve Toggle */}
                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    Sleeve: <span className="text-zinc-100">{sleeveMeta.label} ({sleeveMeta.gsm})</span>
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {SLEEVE_OPTIONS.map((opt) => {
                      const active = sleeve === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSleeve(opt.id)}
                          className={`rounded-[2px] border px-3 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase cursor-pointer transition-colors ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5E199]'
                              : 'border-white/12 bg-[#121217] text-zinc-300 hover:border-white/30'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Size Selector */}
                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    Size: <span className="text-zinc-100">{size}</span>{' '}
                    <span className="text-zinc-500">· Athletic second-skin fit</span>
                  </p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {SIZES.map((sz) => {
                      const active = size === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSize(sz)}
                          className={`h-10 rounded-[2px] border text-xs font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37] text-[#09090B]'
                              : 'border-white/12 bg-[#121217] text-zinc-300 hover:border-white/35'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Key Fabric Specs */}
                <ul className="space-y-1.5 border-t border-white/[0.08] pt-4 text-xs text-zinc-400">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span aria-hidden="true" className="text-[#D4AF37]">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-gradient-to-b from-[#E5C65C] to-[#C29C2B] py-3.5 text-xs font-semibold tracking-[0.2em] text-[#09090B] uppercase cursor-pointer transition-all hover:brightness-105"
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" strokeWidth={2.4} />
                      <span>
                        Add to Bag · {formatPKR(UNIT_PRICE_PKR)}
                      </span>
                    </>
                  )}
                </button>
                <p className="text-center text-[11px] text-zinc-500">
                  Cash on Delivery nationwide · Buy any 3 &amp; save PKR 900
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
