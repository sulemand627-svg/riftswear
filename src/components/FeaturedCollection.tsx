import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Box, Check, Eye, Plus, Star } from 'lucide-react';
import {
  ATHLETE_REVIEWS,
  BUNDLE_DISCOUNT_PKR,
  BUNDLE_SIZE,
  COMPRESSION_COLORS,
  SIZES,
  SLEEVE_OPTIONS,
  UNIT_PRICE_PKR,
  formatPKR,
  recommendSize,
  type ColorId,
  type CompressionColor,
  type ShirtSize,
  type SleeveType,
} from '../data/products';

interface FeaturedCollectionProps {
  selectedColorId: ColorId;
  onInspectIn3D: (colorId: ColorId) => void;
  onOpenQuickView: (colorId: ColorId) => void;
  sleeve: SleeveType;
  onSelectSleeve: (sleeve: SleeveType) => void;
  onAddToCart: (
    color: CompressionColor,
    sleeve: SleeveType,
    size: ShirtSize
  ) => void;
  onAddBundle: (
    colors: CompressionColor[],
    sleeve: SleeveType,
    size: ShirtSize
  ) => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

const SIZE_GUIDE = [
  { size: 'S', chest: '35–37 in', length: '25.5 in', fit: '58–68 kg' },
  { size: 'M', chest: '38–40 in', length: '26.5 in', fit: '68–78 kg' },
  { size: 'L', chest: '41–43 in', length: '27.5 in', fit: '78–88 kg' },
  { size: 'XL', chest: '44–46 in', length: '28.5 in', fit: '88–100 kg' },
];

export function FeaturedCollection({
  selectedColorId,
  onInspectIn3D,
  onOpenQuickView,
  sleeve,
  onSelectSleeve,
  onAddToCart,
  onAddBundle,
}: FeaturedCollectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [colorFilter, setColorFilter] = useState<'all' | ColorId>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<ColorId, ShirtSize>>({
    black: 'M',
    grey: 'M',
    olive: 'M',
    blue: 'M',
    white: 'M',
  });
  const [addedId, setAddedId] = useState<ColorId | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // 3-Pack Bundle Builder state
  const [bundleSlots, setBundleSlots] = useState<[ColorId, ColorId, ColorId]>([
    'black',
    'grey',
    'olive',
  ]);
  const [activeSlot, setActiveSlot] = useState<0 | 1 | 2>(0);
  const [bundleSize, setBundleSize] = useState<ShirtSize>('M');
  const [bundleAdded, setBundleAdded] = useState(false);

  // Interactive Size Finder state
  const [heightCm, setHeightCm] = useState(177);
  const [weightKg, setWeightKg] = useState(74);
  const suggestedSize = recommendSize(heightCm, weightKg);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const headingParallaxX = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const activeSleeveMeta =
    SLEEVE_OPTIONS.find((s) => s.id === sleeve) ?? SLEEVE_OPTIONS[0];

  const visibleColors =
    colorFilter === 'all'
      ? COMPRESSION_COLORS
      : COMPRESSION_COLORS.filter((c) => c.id === colorFilter);

  const handleAdd = (color: CompressionColor) => {
    const size = selectedSizes[color.id] ?? 'M';
    onAddToCart(color, sleeve, size);
    setAddedId(color.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === color.id ? null : prev));
    }, 1400);
  };

  const handleAssignBundleColor = (id: ColorId) => {
    setBundleSlots((prev) => {
      const next = [...prev] as [ColorId, ColorId, ColorId];
      next[activeSlot] = id;
      return next;
    });
    setActiveSlot((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
  };

  const handleAddBundleClick = () => {
    const picked = bundleSlots.map(
      (id) =>
        COMPRESSION_COLORS.find((c) => c.id === id) ?? COMPRESSION_COLORS[0]
    );
    onAddBundle(picked, sleeve, bundleSize);
    setBundleAdded(true);
    window.setTimeout(() => setBundleAdded(false), 1600);
  };

  const bundlePrice = UNIT_PRICE_PKR * BUNDLE_SIZE - BUNDLE_DISCOUNT_PKR;
  const bundleOriginal = UNIT_PRICE_PKR * BUNDLE_SIZE;

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative z-10 border-t border-white/[0.08] bg-[#08080B] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Section Header with subtle scroll parallax */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <motion.div
            style={prefersReducedMotion ? undefined : { x: headingParallaxX }}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.75, ease: EASE_CINEMATIC }}
            className="will-change-transform"
          >
            <p className="text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
              Full Drop 01 Catalog · {activeSleeveMeta.gsm}
            </p>
            <h2 className="font-display mt-2 text-[clamp(2.2rem,4.2vw,3.6rem)] font-bold leading-[0.94] tracking-[0.01em] text-zinc-50 uppercase [text-wrap:balance]">
              Pro Compression Collection
            </h2>
          </motion.div>

          {/* Interactive Filters: Sleeve Toggle */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs text-zinc-400">
              Uniform{' '}
              <span className="font-semibold text-zinc-200 tabular-nums">
                {formatPKR(UNIT_PRICE_PKR)}
              </span>{' '}
              · Any 3 for{' '}
              <span className="font-semibold text-[#E8C96A] tabular-nums">
                {formatPKR(bundlePrice)}
              </span>
            </span>
            <div
              role="group"
              aria-label="Filter collection by sleeve length"
              className="inline-flex rounded-sm border border-white/[0.1] bg-[#0E0E13] p-1"
            >
              {SLEEVE_OPTIONS.map((opt) => {
                const isActive = sleeve === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectSleeve(opt.id)}
                    className={`rounded-[2px] px-3.5 py-1.5 text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#D4AF37] text-[#09090B]'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Colour Filter Bar */}
        <div
          role="group"
          aria-label="Filter by colourway"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={colorFilter === 'all'}
            onClick={() => setColorFilter('all')}
            className={`rounded-[2px] border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
              colorFilter === 'all'
                ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5E199]'
                : 'border-white/10 bg-[#0E0E12] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
            }`}
          >
            All Colorways ({COMPRESSION_COLORS.length})
          </button>
          {COMPRESSION_COLORS.map((color) => {
            const active = colorFilter === color.id;
            return (
              <button
                key={color.id}
                type="button"
                aria-pressed={active}
                onClick={() => setColorFilter(color.id)}
                className={`inline-flex items-center gap-2 rounded-[2px] border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5E199]'
                    : 'border-white/10 bg-[#0E0E12] text-zinc-400 hover:border-white/25 hover:text-zinc-100'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-white/30"
                  style={{ backgroundColor: color.swatchHex }}
                />
                <span>{color.label}</span>
              </button>
            );
          })}
        </div>

        {/* Rich Staggered Scroll-Reveal Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleColors.map((color, index) => {
            const isHeroSelected = color.id === selectedColorId;
            const currentSize = selectedSizes[color.id] ?? 'M';
            const isAdded = addedId === color.id;
            const isBroken = failedImages[color.id];

            return (
              <motion.article
                key={color.id}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 32, scale: 0.98 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.62,
                  delay: prefersReducedMotion ? 0 : (index % 3) * 0.08,
                  ease: EASE_CINEMATIC,
                }}
                className={`group flex flex-col overflow-hidden rounded-sm border bg-[#0E0E12] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 ${
                  isHeroSelected
                    ? 'border-[#D4AF37]/55 shadow-[0_14px_40px_rgba(212,175,55,0.08)]'
                    : 'border-white/[0.08] hover:border-white/[0.22]'
                }`}
              >
                {/* Product Photography Stage */}
                <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#0B0B0E]">
                  <button
                    type="button"
                    onClick={() => onOpenQuickView(color.id)}
                    aria-label={`Quick view ${color.displayName}`}
                    className="h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#D4AF37]"
                  >
                    {isBroken ? (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-zinc-950">
                        <span
                          className="h-12 w-12 rounded-full border border-white/20"
                          style={{ backgroundColor: color.swatchHex }}
                        />
                        <span className="text-xs text-zinc-400">
                          {color.displayName}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={color.image}
                        alt={`Rifts Wear ${color.displayName} compression shirt (${activeSleeveMeta.label})`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [color.id]: true }))
                        }
                        className="h-full w-full object-contain p-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      />
                    )}
                  </button>

                  {/* Single quiet text status (zero pill badge spam) */}
                  <span className="pointer-events-none absolute top-3.5 left-4 text-[11px] font-medium tracking-[0.14em] text-zinc-400 uppercase">
                    {isHeroSelected ? (
                      <span className="text-[#E8C96A]">Selected</span>
                    ) : (
                      'In Stock'
                    )}
                  </span>

                  {/* Hover Action Bar: Quick View + Inspect 3D */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-95 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={() => onOpenQuickView(color.id)}
                      aria-label={`Quick view ${color.displayName}`}
                      title="Quick View"
                      className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/15 bg-[#070709]/92 text-zinc-200 cursor-pointer transition-colors hover:border-[#D4AF37] hover:text-[#F5E199]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectIn3D(color.id)}
                      aria-label={`Inspect ${color.displayName} in 3D WebGL Studio`}
                      title="Inspect in 3D Studio"
                      className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/15 bg-[#070709]/92 text-zinc-200 cursor-pointer transition-colors hover:border-[#D4AF37] hover:text-[#F5E199]"
                    >
                      <Box className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Uniform Card Metadata & Purchase Row */}
                <div className="flex flex-1 flex-col justify-between gap-4 border-t border-white/[0.06] p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium tracking-[0.13em] text-zinc-400 uppercase">
                          {activeSleeveMeta.label} · {color.skuCode}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-zinc-100">
                          <button
                            type="button"
                            onClick={() => onOpenQuickView(color.id)}
                            className="cursor-pointer text-left hover:text-[#F0D77B] transition-colors"
                          >
                            {color.displayName}
                          </button>
                        </h3>
                      </div>
                      <p className="text-[15px] font-semibold text-[#E8C96A] tabular-nums whitespace-nowrap shrink-0">
                        {formatPKR(UNIT_PRICE_PKR)}
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {color.note}
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-zinc-400 tabular-nums">
                      <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
                      <span className="font-medium text-zinc-200">
                        {color.rating.toFixed(1)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{color.reviewCount} verified reviews</span>
                    </div>
                  </div>

                  {/* Size selector + Add to Bag */}
                  <div className="flex items-center justify-between gap-2.5 pt-1">
                    <div
                      role="group"
                      aria-label={`Select size for ${color.displayName}`}
                      className="flex items-center gap-1"
                    >
                      {SIZES.map((sz) => {
                        const active = currentSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [color.id]: sz,
                              }))
                            }
                            className={`h-8 w-8 rounded-[2px] border text-[11px] font-semibold cursor-pointer transition-colors duration-150 ${
                              active
                                ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F0D77B]'
                                : 'border-white/10 text-zinc-400 hover:border-white/30 hover:text-zinc-100'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(color)}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[2px] bg-zinc-100 px-3.5 text-[11px] font-semibold tracking-[0.12em] text-[#09090B] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#E2C258] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" strokeWidth={2.3} />
                          <span>Add to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* 3-Pack Rotation Bundle Builder */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
          className="mt-16 grid grid-cols-1 items-center gap-8 rounded-sm border border-[#D4AF37]/25 bg-[#0D0D11] p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="space-y-3 lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
              Rotation 3-Pack · Save {formatPKR(BUNDLE_DISCOUNT_PKR)}
            </p>
            <h3 className="font-display text-3xl font-bold leading-[0.96] tracking-[0.02em] text-zinc-50 uppercase sm:text-4xl">
              Build Your 3-Shirt Kit
            </h3>
            <p className="text-sm leading-relaxed text-zinc-400">
              Mix any three {activeSleeveMeta.label.toLowerCase()} colorways. Unlocks free nationwide express delivery and automatic{' '}
              <span className="text-zinc-200 tabular-nums">
                {formatPKR(BUNDLE_DISCOUNT_PKR)}
              </span>{' '}
              bundle savings.
            </p>
            <div className="flex items-baseline gap-3 pt-1 tabular-nums">
              <span className="font-display text-3xl font-bold text-[#E8C96A]">
                {formatPKR(bundlePrice)}
              </span>
              <span className="text-sm text-zinc-500 line-through">
                {formatPKR(bundleOriginal)}
              </span>
            </div>
          </div>

          {/* 3 Interactive Slots + Swatch Bar */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-3 gap-3">
              {bundleSlots.map((slotColorId, idx) => {
                const c =
                  COMPRESSION_COLORS.find((item) => item.id === slotColorId) ??
                  COMPRESSION_COLORS[0];
                const isEditing = activeSlot === idx;
                return (
                  <button
                    key={`slot-${idx}`}
                    type="button"
                    onClick={() => setActiveSlot(idx as 0 | 1 | 2)}
                    className={`flex flex-col items-center gap-2 rounded-[2px] border bg-[#08080B] p-3 cursor-pointer transition-colors ${
                      isEditing
                        ? 'border-[#D4AF37]'
                        : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <img
                      src={c.image}
                      alt={c.displayName}
                      referrerPolicy="no-referrer"
                      className="h-20 w-full object-contain"
                    />
                    <span className="text-[11px] font-medium text-zinc-200 truncate max-w-full">
                      {idx + 1}. {c.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="mr-1 text-xs text-zinc-400">
                  Slot {activeSlot + 1}:
                </span>
                {COMPRESSION_COLORS.map((c) => (
                  <button
                    key={`bundle-sw-${c.id}`}
                    type="button"
                    aria-label={`Set slot ${activeSlot + 1} to ${c.displayName}`}
                    onClick={() => handleAssignBundleColor(c.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                  >
                    <span
                      className={`h-5 w-5 rounded-full border ${
                        bundleSlots[activeSlot] === c.id
                          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/75'
                          : 'border-white/30'
                      }`}
                      style={{ backgroundColor: c.swatchHex }}
                    />
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1">
                  {SIZES.map((sz) => (
                    <button
                      key={`bundle-sz-${sz}`}
                      type="button"
                      onClick={() => setBundleSize(sz)}
                      className={`h-9 w-9 rounded-[2px] border text-xs font-semibold cursor-pointer ${
                        bundleSize === sz
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5E199]'
                          : 'border-white/12 text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAddBundleClick}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[2px] bg-[#D4AF37] px-4 text-xs font-semibold tracking-[0.14em] text-[#09090B] uppercase whitespace-nowrap cursor-pointer transition-colors hover:bg-[#E8C96A]"
                >
                  {bundleAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      <span>3-Pack Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
                      <span>Add 3-Pack</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Attributable Athlete Proof Strip */}
        <div className="mt-20 border-t border-white/[0.08] pt-14">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
                Verified Athletes · 609 Reviews
              </p>
              <h3 className="font-display mt-1 text-3xl font-bold tracking-[0.03em] text-zinc-50 uppercase">
                Tested Under Heavy Load
              </h3>
            </div>
            <p className="text-xs text-zinc-400 tabular-nums">
              4.9 / 5.0 average rating across Drop 01 shipments
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {ATHLETE_REVIEWS.map((rev, i) => (
              <motion.blockquote
                key={rev.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReducedMotion ? 0 : i * 0.08,
                  ease: EASE_CINEMATIC,
                }}
                className="flex flex-col justify-between gap-5 border-t border-white/[0.08] pt-5"
              >
                <p className="text-sm leading-relaxed text-zinc-300">
                  “{rev.quote}”
                </p>
                <footer className="text-xs">
                  <p className="font-semibold text-zinc-100">{rev.name}</p>
                  <p className="mt-0.5 text-zinc-400">
                    {rev.role} · {rev.city}
                  </p>
                  <p className="mt-1 text-[11px] text-[#D4AF37]/90">
                    {rev.verifiedVariant}
                  </p>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>

        {/* Interactive Size Finder + Tabular Fit Guide (#sizing) */}
        <motion.div
          id="sizing"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
          className="mt-20 grid grid-cols-1 gap-10 border-t border-white/[0.08] pt-14 lg:grid-cols-12"
        >
          {/* Size Calculator */}
          <div className="space-y-5 rounded-sm border border-white/[0.08] bg-[#0D0D11] p-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF37] uppercase">
                Instant Size Finder
              </p>
              <h3 className="font-display mt-1 text-2xl font-bold tracking-[0.04em] text-zinc-100 uppercase">
                Dial In Your Compression Fit
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="height-slider" className="text-zinc-400">
                    Height
                  </label>
                  <span className="font-semibold text-zinc-100 tabular-nums">
                    {heightCm} cm ({Math.floor(heightCm / 30.48)}&apos;
                    {Math.round((heightCm % 30.48) / 2.54)}&quot;)
                  </span>
                </div>
                <input
                  id="height-slider"
                  type="range"
                  min={158}
                  max={200}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D4AF37] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="weight-slider" className="text-zinc-400">
                    Weight
                  </label>
                  <span className="font-semibold text-zinc-100 tabular-nums">
                    {weightKg} kg ({Math.round(weightKg * 2.20462)} lbs)
                  </span>
                </div>
                <input
                  id="weight-slider"
                  type="range"
                  min={52}
                  max={112}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D4AF37] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
              <div>
                <p className="text-[11px] tracking-[0.14em] text-zinc-400 uppercase">
                  Recommended Size
                </p>
                <p className="text-xs text-zinc-500">
                  Second-skin lock (size up for relaxed fit)
                </p>
              </div>
              <span className="font-display text-4xl font-extrabold text-[#E8C96A]">
                {suggestedSize}
              </span>
            </div>
          </div>

          {/* Measurement Table */}
          <div className="lg:col-span-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h3 className="font-display text-2xl font-bold tracking-[0.04em] text-zinc-100 uppercase">
                Athletic Fit Measurements
              </h3>
              <p className="text-xs text-zinc-400">
                Free 7-day size exchange on unworn items.
              </p>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.1] text-[11px] font-medium tracking-[0.14em] text-zinc-400 uppercase">
                    <th className="py-3 pr-4">Size</th>
                    <th className="py-3 px-4">Chest</th>
                    <th className="py-3 px-4">Body Length</th>
                    <th className="py-3 pl-4 text-right">Weight Range</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] tabular-nums text-zinc-200">
                  {SIZE_GUIDE.map((row) => {
                    const isMatch = row.size === suggestedSize;
                    return (
                      <tr
                        key={row.size}
                        className={
                          isMatch
                            ? 'bg-[#D4AF37]/[0.08]'
                            : 'hover:bg-white/[0.02]'
                        }
                      >
                        <td className="py-3.5 pr-4 font-semibold text-[#E8C96A]">
                          {row.size}
                          {isMatch && (
                            <span className="ml-2 text-[10px] font-medium tracking-[0.12em] text-zinc-300 uppercase">
                              Match
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">{row.chest}</td>
                        <td className="py-3.5 px-4">{row.length}</td>
                        <td className="py-3.5 pl-4 text-right text-zinc-400">
                          {row.fit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
