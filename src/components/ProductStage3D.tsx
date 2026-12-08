import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { Box, Camera, Check, Pause, Play, Plus, Rotate3d } from 'lucide-react';
import {
  COMPRESSION_COLORS,
  SLEEVE_OPTIONS,
  UNIT_PRICE_PKR,
  formatPKR,
  type ColorId,
  type CompressionColor,
  type LightingPresetId,
  type SleeveType,
} from '../data/products';
import { ShirtWebGLCanvas } from './ShirtWebGLCanvas';

interface ProductStage3DProps {
  selectedColorId: ColorId;
  onSelectColor: (id: ColorId) => void;
  sleeve: SleeveType;
  onSelectSleeve: (sleeve: SleeveType) => void;
  lightingPreset: LightingPresetId;
  onQuickAdd: (color: CompressionColor, sleeve: SleeveType) => void;
}

const AUTO_CYCLE_MS = 4200;
const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function ProductStage3D({
  selectedColorId,
  onSelectColor,
  sleeve,
  onSelectSleeve,
  lightingPreset,
  onQuickAdd,
}: ProductStage3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<'photo' | 'webgl'>('photo');
  const [autoCycle, setAutoCycle] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [spinBoost, setSpinBoost] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [direction, setDirection] = useState<1 | -1>(1);

  const selectedIndex = COMPRESSION_COLORS.findIndex((c) => c.id === selectedColorId);
  const activeColor = COMPRESSION_COLORS[selectedIndex >= 0 ? selectedIndex : 0];
  const activeSleeve =
    SLEEVE_OPTIONS.find((option) => option.id === sleeve) ?? SLEEVE_OPTIONS[0];

  // 60fps spring-smoothed cursor 3D tilt (zero React state re-renders on mousemove)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 140, damping: 20, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 140, damping: 20, mass: 0.5 });

  const tiltRotateY = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const tiltRotateX = useTransform(smoothY, [-0.5, 0.5], [11, -11]);
  const glareX = useTransform(smoothX, [-0.5, 0.5], ['20%', '80%']);
  const glareY = useTransform(smoothY, [-0.5, 0.5], ['15%', '75%']);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(circle 220px at ${gx} ${gy}, rgba(240, 215, 123, 0.09), transparent 70%)`
  );

  // Preload all 5 shirt images for instant, seamless color transitions
  useEffect(() => {
    COMPRESSION_COLORS.forEach((c) => {
      const img = new Image();
      img.src = c.image;
    });
  }, []);

  // Gentle auto-cycle between Black, Grey, Olive Green, Blue and White
  useEffect(() => {
    if (!autoCycle || isHovered || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      const nextIdx = (selectedIndex + 1) % COMPRESSION_COLORS.length;
      onSelectColor(COMPRESSION_COLORS[nextIdx].id);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [autoCycle, isHovered, prefersReducedMotion, selectedIndex, onSelectColor]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch' || viewMode === 'webgl') return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleManualColorSelect = (targetId: ColorId, targetIndex: number) => {
    if (targetId === selectedColorId) return;
    setDirection(targetIndex > selectedIndex ? 1 : -1);
    setAutoCycle(false);
    onSelectColor(targetId);
  };

  const handleSleeveChange = (nextSleeve: SleeveType) => {
    if (nextSleeve === sleeve) return;
    setDirection(nextSleeve === 'full' ? 1 : -1);
    onSelectSleeve(nextSleeve);
  };

  const handleRotatePreview = () => {
    if (prefersReducedMotion) return;
    setSpinBoost((prev) => prev + 360);
  };

  const handleQuickAddClick = () => {
    onQuickAdd(activeColor, sleeve);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const imageFailed = failedImages[activeColor.id];

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, x: 48, scale: 0.94 }
      }
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 1.05, delay: 0.35, ease: EASE_CINEMATIC }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handlePointerLeave}
      className="relative mx-auto w-full max-w-[450px] lg:ml-auto lg:mr-0"
    >
      {/* Ambient dynamic radial aura tuned to the active compression colorway */}
      <motion.div
        aria-hidden="true"
        animate={{ backgroundColor: activeColor.glowRgba }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-[78px] opacity-80"
      />

      {/* Single-elevation studio showcase chamber (solid bg so WebGL never hits backdrop-filter stalls) */}
      <div className="relative overflow-hidden rounded-sm border border-white/[0.11] bg-[#0B0B0E] shadow-[0_28px_80px_rgba(0,0,0,0.78)]">
        {/* Top slim auto-cycle progress indicator */}
        <div className="relative h-[2px] w-full bg-white/[0.06] overflow-hidden">
          {autoCycle && !isHovered && !prefersReducedMotion ? (
            <motion.div
              key={`${activeColor.id}-${autoCycle}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: AUTO_CYCLE_MS / 1000, ease: 'linear' }}
              className="h-full w-full origin-left bg-gradient-to-r from-[#D4AF37]/40 via-[#F0D77B] to-[#D4AF37]"
            />
          ) : (
            <div
              className="h-full bg-[#D4AF37]/75 transition-transform duration-300 origin-left"
              style={{
                transform: `scaleX(${(selectedIndex + 1) / COMPRESSION_COLORS.length})`,
              }}
            />
          )}
        </div>

        {/* Interactive Dual-Mode (Studio Photo / Live 3D WebGL) Viewport */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          className="group stage-perspective relative aspect-[4/4.35] w-full overflow-hidden bg-[#0B0B0E] select-none"
        >
          {/* Top-left Mode Toggle: Studio Photo | 3D WebGL */}
          <div
            role="group"
            aria-label="Hero showcase view mode"
            className="absolute top-3.5 left-3.5 z-20 inline-flex rounded-[2px] border border-white/12 bg-[#070709]/95 p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'photo'}
              onClick={() => setViewMode('photo')}
              className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'photo'
                  ? 'bg-[#D4AF37] text-[#09090B]'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Camera className="h-3 w-3" />
              <span>Studio</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'webgl'}
              onClick={() => setViewMode('webgl')}
              className={`inline-flex items-center gap-1 rounded-[2px] px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'webgl'
                  ? 'bg-[#D4AF37] text-[#09090B]'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <Box className="h-3 w-3" />
              <span>3D WebGL</span>
            </button>
          </div>

          {/* Top-right compact stage controls (360° spin in photo mode & auto-cycle toggle) */}
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
            {viewMode === 'photo' && (
              <button
                type="button"
                onClick={handleRotatePreview}
                aria-label="Spin compression shirt 360 degrees"
                title="3D Spin"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/12 bg-[#070709]/92 text-zinc-300 cursor-pointer transition-colors hover:border-[#D4AF37]/60 hover:text-[#F0D77B] focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
              >
                <Rotate3d className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setAutoCycle((v) => !v)}
              aria-label={autoCycle ? 'Pause color rotation' : 'Play color rotation'}
              title={autoCycle ? 'Pause auto-cycle' : 'Auto-cycle colors'}
              className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/12 bg-[#070709]/92 text-zinc-300 cursor-pointer transition-colors hover:border-[#D4AF37]/60 hover:text-[#F0D77B] focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
            >
              {autoCycle ? (
                <Pause className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[1px]" strokeWidth={2} />
              )}
            </button>
          </div>

          {viewMode === 'webgl' ? (
            <ShirtWebGLCanvas
              colorId={selectedColorId}
              sleeve={sleeve}
              lightingPreset={lightingPreset}
              cameraPreset="quarter"
              autoRotate={true}
              compact={true}
              reducedMotion={Boolean(prefersReducedMotion)}
              className="h-full w-full"
            />
          ) : (
            <>
              {/* Subtle architectural studio glow backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.16]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 38%, rgba(212,175,55,0.24) 0%, transparent 62%)',
                }}
              />

              {/* 3D Tilting + Floating Shirt Stage */}
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        rotateX: tiltRotateX,
                        rotateY: tiltRotateY,
                        transformStyle: 'preserve-3d',
                      }
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: isHovered ? -4 : [0, -7, 0],
                      }
                }
                transition={{
                  y: isHovered
                    ? { duration: 0.35, ease: 'easeOut' }
                    : { duration: 5.4, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="relative flex h-full w-full items-center justify-center p-5 pt-11"
              >
                {/* Dynamic metallic floor pedestal reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-5 h-7 w-3/5 rounded-full bg-black/80 blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-7 h-px w-2/3 bg-gradient-to-r from-transparent via-[#D4AF37]/35 to-transparent"
                />

                <motion.div
                  animate={{ rotateY: spinBoost }}
                  transition={{ duration: 0.95, ease: EASE_CINEMATIC }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative flex h-full w-full items-center justify-center"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${activeColor.id}-${sleeve}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              rotateY: direction * 34,
                              scale: 0.91,
                              x: direction * 20,
                            }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : {
                              opacity: 1,
                              rotateY: sleeve === 'full' ? -6 : 0,
                              scale: sleeve === 'full' ? 1.03 : 1,
                              x: 0,
                            }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              rotateY: direction * -28,
                              scale: 0.93,
                              x: direction * -16,
                            }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.15 : 0.48,
                        ease: EASE_CINEMATIC,
                      }}
                      className="relative flex h-full w-full items-center justify-center will-change-transform"
                    >
                      {imageFailed ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-sm border border-white/10 bg-zinc-950 p-6 text-center">
                          <div
                            className="h-16 w-16 rounded-full border border-white/20"
                            style={{ backgroundColor: activeColor.swatchHex }}
                          />
                          <p className="font-display text-2xl font-bold uppercase tracking-wider text-zinc-100">
                            {activeColor.displayName}
                          </p>
                          <p className="text-xs text-zinc-400">
                            Pro Compression · {activeSleeve.label}
                          </p>
                        </div>
                      ) : (
                        <img
                          src={activeColor.image}
                          alt={`Rifts Wear Pro Compression Shirt in ${activeColor.displayName} (${activeSleeve.label})`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [activeColor.id]: true }))
                          }
                          className="h-full w-full object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)]"
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                {/* Subtle cursor-tracked studio sheen overlay */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: glareBackground }}
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                )}
              </motion.div>
            </>
          )}

          {/* Bottom-left subtle sleeve geometry readout */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/60 to-transparent" />
          <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] tracking-[0.14em] text-zinc-400 uppercase tabular-nums">
            <span>
              0{selectedIndex + 1}/0{COMPRESSION_COLORS.length} · {activeSleeve.label}
            </span>
            <span className="text-zinc-300">
              {viewMode === 'webgl' ? 'Drag to Orbit' : activeSleeve.gsm}
            </span>
          </div>
        </div>

        {/* Hairline separator */}
        <div className="h-px w-full bg-white/[0.08]" />

        {/* Interactive Color, Sleeve & Price Console */}
        <div className="space-y-4 p-5">
          {/* Header Row: Active Color Name + Price */}
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-[0.16em] text-zinc-400 uppercase">
                Pro Compression Tee · {activeColor.skuCode}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.h2
                  key={activeColor.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_CINEMATIC }}
                  className="font-display mt-0.5 truncate text-2xl font-bold tracking-[0.04em] text-zinc-50 uppercase"
                >
                  {activeColor.displayName}
                </motion.h2>
              </AnimatePresence>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-2xl font-bold tracking-[0.03em] text-[#E8C96A] tabular-nums">
                {formatPKR(UNIT_PRICE_PKR)}
              </p>
              <p className="text-[11px] text-zinc-400">In Stock · COD Ready</p>
            </div>
          </div>

          {/* Interactive Colour Swatch Selector */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-zinc-400 whitespace-nowrap">
              Colour: <span className="text-zinc-100">{activeColor.label}</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Select compression shirt colour"
              className="flex items-center gap-1.5"
            >
              {COMPRESSION_COLORS.map((color, index) => {
                const isActive = color.id === activeColor.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    aria-label={`Select ${color.displayName}`}
                    title={color.displayName}
                    onClick={() => handleManualColorSelect(color.id, index)}
                    className={`relative flex h-10 w-10 items-center justify-center rounded-full cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D4AF37] ${
                      isActive ? 'scale-105' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full border transition-all duration-200 ${
                        isActive
                          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/75 ring-offset-2 ring-offset-[#0B0B0E]'
                          : 'border-white/25 hover:border-white/60'
                      }`}
                      style={{ backgroundColor: color.swatchHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sleeve Segmented Control + Quick Add */}
          <div className="flex items-center gap-2.5 pt-0.5">
            <div
              role="group"
              aria-label="Sleeve length"
              className="grid flex-1 grid-cols-2 rounded-sm border border-white/[0.1] bg-[#060608] p-1"
            >
              {SLEEVE_OPTIONS.map((opt) => {
                const active = sleeve === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSleeveChange(opt.id)}
                    className={`relative rounded-[2px] px-2.5 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D4AF37] ${
                      active ? 'text-[#09090B]' : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-sleeve-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-[2px] bg-[#E2C258]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleQuickAddClick}
              className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-sm border border-white/15 bg-white/[0.06] px-4 text-[11px] font-semibold tracking-[0.14em] text-zinc-100 uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-[#D4AF37] hover:bg-[#D4AF37]/15 hover:text-[#F5E199] focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#E8C96A]" strokeWidth={2.5} />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
