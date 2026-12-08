import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  COMPRESSION_COLORS,
  LIGHTING_PRESETS,
  SLEEVE_OPTIONS,
  UNIT_PRICE_PKR,
  formatPKR,
  type CameraPresetId,
  type ColorId,
  type CompressionColor,
  type LightingPresetId,
  type SleeveType,
} from '../data/products';
import { ShirtWebGLCanvas } from './ShirtWebGLCanvas';

interface WebGLStudioSectionProps {
  selectedColorId: ColorId;
  onSelectColor: (id: ColorId) => void;
  sleeve: SleeveType;
  onSelectSleeve: (sleeve: SleeveType) => void;
  lightingPreset: LightingPresetId;
  onSelectLighting: (preset: LightingPresetId) => void;
  onAddToCart: (color: CompressionColor, sleeve: SleeveType) => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function WebGLStudioSection({
  selectedColorId,
  onSelectColor,
  sleeve,
  onSelectSleeve,
  lightingPreset,
  onSelectLighting,
  onAddToCart,
}: WebGLStudioSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('quarter');
  const [cameraResetNonce, setCameraResetNonce] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'garment' | 'lighting' | 'camera'>('garment');

  const activeColor =
    COMPRESSION_COLORS.find((c) => c.id === selectedColorId) ??
    COMPRESSION_COLORS[0];
  const activeSleeve =
    SLEEVE_OPTIONS.find((s) => s.id === sleeve) ?? SLEEVE_OPTIONS[0];

  // Keyboard shortcut 'H' to toggle HUD dock for Cinema / Zen inspection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCameraPreset = (id: CameraPresetId) => {
    setCameraPreset(id);
    setCameraResetNonce((n) => n + 1);
  };

  return (
    <section
      id="studio"
      aria-label="Interactive 3D WebGL Compression Studio"
      className="relative z-10 border-t border-white/[0.08] bg-[#060608] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Clean Editorial Section Header */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
          className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
              Interactive WebGL Lab · 360° PBR Inspection
            </p>
            <h2 className="font-display mt-2 text-[clamp(2.2rem,4.2vw,3.6rem)] font-bold leading-[0.94] tracking-[0.01em] text-zinc-50 uppercase [text-wrap:balance]">
              Sculpted In Three Dimensions
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
            Drag to orbit 360°, scroll to zoom into procedural interlock seams, morph live between Half and Full Sleeve geometry, and test lighting rigs.
          </p>
        </motion.div>

        {/* Unobstructed 3D Viewport Container */}
        <div className="relative h-[580px] w-full overflow-hidden rounded-sm border border-white/[0.1] bg-[#08080b] sm:h-[640px] lg:h-[720px]">
          {/* Isolated WebGL Canvas */}
          <ShirtWebGLCanvas
            colorId={selectedColorId}
            sleeve={sleeve}
            lightingPreset={lightingPreset}
            cameraPreset={cameraPreset}
            cameraResetNonce={cameraResetNonce}
            autoRotate={autoRotate}
            reducedMotion={Boolean(prefersReducedMotion)}
            className="absolute inset-0"
          />

          {/* Top-Left Minimal Static Spec Readout (no backdrop-filter over WebGL) */}
          <div className="pointer-events-none absolute top-5 left-5 z-10 max-w-[260px] rounded-sm border border-white/[0.08] bg-[#0b0b0e]/92 px-4 py-3">
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#D4AF37] uppercase">
              {activeColor.skuCode} · {activeSleeve.gsm}
            </p>
            <p className="font-display mt-0.5 text-2xl font-bold tracking-[0.03em] text-zinc-50 uppercase">
              {activeColor.displayName}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
              {activeSleeve.label} · {formatPKR(UNIT_PRICE_PKR)}
            </p>
          </div>

          {/* Subtle Top-Right Drag Hint */}
          <div className="pointer-events-none absolute top-5 right-5 z-10 hidden sm:flex items-center gap-2 rounded-sm border border-white/[0.08] bg-[#0b0b0e]/90 px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] text-zinc-400 uppercase">
            <span>Drag to orbit · Scroll to zoom · H hides dock</span>
          </div>

          {/* Unified Collapsible Bottom Control Dock (No backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-col items-center px-3 sm:bottom-5">
            {/* Collapse / Expand Handle */}
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              aria-expanded={dockOpen}
              className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-sm border border-white/[0.12] bg-[#0c0c10]/95 px-3.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-zinc-300 uppercase cursor-pointer transition-colors hover:border-[#D4AF37]/60 hover:text-[#F0D77B]"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="h-3 w-3" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3 w-3" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            <motion.div
              initial={false}
              animate={
                dockOpen
                  ? { y: 0, opacity: 1 }
                  : { y: 120, opacity: 0 }
              }
              transition={{ duration: 0.28, ease: EASE_CINEMATIC }}
              className={`w-full max-w-[920px] rounded-sm border border-white/[0.12] bg-[#0b0b0f]/95 shadow-[0_20px_50px_rgba(0,0,0,0.75)] ${
                dockOpen ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              {/* Dock Top Row: Category Tabs + Auto-Rotate + Add to Bag */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3.5 py-2 sm:px-4">
                <div role="tablist" aria-label="3D studio control tabs" className="flex items-center gap-1">
                  {(
                    [
                      { id: 'garment', label: 'Colour & Sleeve' },
                      { id: 'lighting', label: 'Lighting Rig' },
                      { id: 'camera', label: 'Camera Angles' },
                    ] as const
                  ).map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`rounded-[2px] px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#D4AF37] text-[#09090B]'
                            : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    aria-label={autoRotate ? 'Pause 3D rotation' : 'Resume 3D rotation'}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-white/12 bg-[#121218] px-2.5 text-[10px] font-semibold tracking-[0.12em] text-zinc-200 uppercase whitespace-nowrap cursor-pointer hover:border-[#D4AF37]/60"
                  >
                    {autoRotate ? (
                      <>
                        <Pause className="h-3 w-3 text-[#E8C96A]" />
                        <span className="hidden sm:inline">Orbit On</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span className="hidden sm:inline">Orbit Off</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCameraPreset('quarter')}
                    aria-label="Reset camera view"
                    title="Reset Camera"
                    className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-white/12 bg-[#121218] text-zinc-300 cursor-pointer hover:border-[#D4AF37]/60 hover:text-[#F0D77B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(activeColor, sleeve)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[2px] bg-zinc-100 px-3 text-[10px] font-semibold tracking-[0.14em] text-[#09090B] uppercase whitespace-nowrap cursor-pointer transition-colors hover:bg-[#E2C258]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.3} />
                    <span>Add · {formatPKR(UNIT_PRICE_PKR)}</span>
                  </button>
                </div>
              </div>

              {/* Dock Active Controls Body */}
              <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
                {activeTab === 'garment' && (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-[11px] font-medium tracking-[0.12em] text-zinc-400 uppercase">
                        Finish
                      </span>
                      {COMPRESSION_COLORS.map((color) => {
                        const active = color.id === selectedColorId;
                        return (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() => onSelectColor(color.id)}
                            aria-label={`Set 3D shirt colour to ${color.displayName}`}
                            aria-pressed={active}
                            className={`inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                              active
                                ? 'border-[#D4AF37] bg-[#D4AF37]/14 text-[#F5E199]'
                                : 'border-white/10 bg-[#121217] text-zinc-300 hover:border-white/30'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/30"
                              style={{ backgroundColor: color.swatchHex }}
                            />
                            <span>{color.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5 rounded-[2px] border border-white/10 bg-[#070709] p-1">
                      {SLEEVE_OPTIONS.map((opt) => {
                        const active = sleeve === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onSelectSleeve(opt.id)}
                            className={`rounded-[2px] px-3 py-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#E2C258] text-[#09090B]'
                                : 'text-zinc-400 hover:text-zinc-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {activeTab === 'lighting' && (
                  <div className="flex w-full flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {LIGHTING_PRESETS.map((preset) => {
                        const active = lightingPreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onSelectLighting(preset.id)}
                            className={`inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-2 text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                              active
                                ? 'border-[#D4AF37] bg-[#D4AF37]/16 text-[#F5E199]'
                                : 'border-white/10 bg-[#121217] text-zinc-300 hover:border-white/30'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: preset.rimColor }}
                            />
                            <span>{preset.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs text-zinc-400">
                      3-point PBR studio rig + procedural environment map
                    </span>
                  </div>
                )}

                {activeTab === 'camera' && (
                  <div className="flex w-full flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {CAMERA_PRESETS.map((preset) => {
                        const active = cameraPreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleCameraPreset(preset.id)}
                            className={`rounded-[2px] border px-3.5 py-2 text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap cursor-pointer transition-colors ${
                              active
                                ? 'border-[#D4AF37] bg-[#D4AF37]/16 text-[#F5E199]'
                                : 'border-white/10 bg-[#121217] text-zinc-300 hover:border-white/30'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs text-zinc-400">
                      Smooth damped orbit transitions
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
