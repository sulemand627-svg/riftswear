import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Check, ShoppingBag } from 'lucide-react';
import {
  UNIT_PRICE_PKR,
  type CartItem,
  type ColorId,
  type CompressionColor,
  type LightingPresetId,
  type ShirtSize,
  type SleeveType,
} from './data/products';
import { IntroCurtain } from './components/IntroCurtain';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollStorySection } from './components/ScrollStorySection';
import { WebGLStudioSection } from './components/WebGLStudioSection';
import { FeaturedCollection } from './components/FeaturedCollection';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';

const CART_STORAGE_KEY = 'riftswear_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [selectedColorId, setSelectedColorId] = useState<ColorId>('black');
  const [sleeve, setSleeve] = useState<SleeveType>('half');
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>('spotlight');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewColorId, setQuickViewColorId] = useState<ColorId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [cartItems]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const handleAddToCart = useCallback(
    (color: CompressionColor, sleeveType: SleeveType, size: ShirtSize = 'M') => {
      const key = `${color.id}-${sleeveType}-${size}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          ...prev,
          {
            key,
            colorId: color.id,
            colorName: color.displayName,
            sleeve: sleeveType,
            size,
            price: UNIT_PRICE_PKR,
            quantity: 1,
            image: color.image,
          },
        ];
      });
      showToast(
        `Added ${color.displayName} (${sleeveType === 'full' ? 'Full' : 'Half'} · ${size})`
      );
    },
    [showToast]
  );

  const handleAddBundle = useCallback(
    (colors: CompressionColor[], sleeveType: SleeveType, size: ShirtSize) => {
      setCartItems((prev) => {
        const next = [...prev];
        colors.forEach((color) => {
          const key = `${color.id}-${sleeveType}-${size}`;
          const existingIdx = next.findIndex((item) => item.key === key);
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: next[existingIdx].quantity + 1,
            };
          } else {
            next.push({
              key,
              colorId: color.id,
              colorName: color.displayName,
              sleeve: sleeveType,
              size,
              price: UNIT_PRICE_PKR,
              quantity: 1,
              image: color.image,
            });
          }
        });
        return next;
      });
      showToast('Added 3-Pack Bundle (PKR 900 savings unlocked)');
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const jumpToSection = useCallback(
    (colorId: ColorId, targetId: 'studio' | 'collection') => {
      setSelectedColorId(colorId);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    []
  );

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#060608] text-zinc-100">
        <IntroCurtain />
        <Navbar cartCount={totalCount} onOpenCart={() => setCartOpen(true)} />

        <main>
          <HeroSection
            selectedColorId={selectedColorId}
            onSelectColor={setSelectedColorId}
            sleeve={sleeve}
            onSelectSleeve={setSleeve}
            lightingPreset={lightingPreset}
            onQuickAdd={(color, sleeveType) =>
              handleAddToCart(color, sleeveType, 'M')
            }
          />

          <ScrollStorySection onSelectColorAndJump={jumpToSection} />

          <WebGLStudioSection
            selectedColorId={selectedColorId}
            onSelectColor={setSelectedColorId}
            sleeve={sleeve}
            onSelectSleeve={setSleeve}
            lightingPreset={lightingPreset}
            onSelectLighting={setLightingPreset}
            onAddToCart={(color, sleeveType) =>
              handleAddToCart(color, sleeveType, 'M')
            }
          />

          <FeaturedCollection
            selectedColorId={selectedColorId}
            onInspectIn3D={(id) => jumpToSection(id, 'studio')}
            onOpenQuickView={(id) => setQuickViewColorId(id)}
            sleeve={sleeve}
            onSelectSleeve={setSleeve}
            onAddToCart={handleAddToCart}
            onAddBundle={handleAddBundle}
          />
        </main>

        <footer className="border-t border-white/[0.08] bg-[#060608] py-10">
          <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-4 px-5 text-xs text-zinc-500 sm:flex-row sm:px-8 lg:px-12">
            <span className="font-display text-lg font-extrabold tracking-[0.16em] text-zinc-200 uppercase">
              <span className="text-[#D4AF37]">RIFTS</span> WEAR
            </span>
            <div className="flex flex-wrap items-center justify-center gap-6 text-zinc-400">
              <a href="#hero" className="hover:text-zinc-100 transition-colors">
                Hero
              </a>
              <a href="#studio" className="hover:text-zinc-100 transition-colors">
                3D Studio
              </a>
              <a href="#collection" className="hover:text-zinc-100 transition-colors">
                Collection
              </a>
              <a href="#sizing" className="hover:text-zinc-100 transition-colors">
                Sizing
              </a>
            </div>
            <p>
              © {new Date().getFullYear()} Rifts Wear · riftswear.com · Cash on Delivery Nationwide.
            </p>
          </div>
        </footer>

        <QuickViewModal
          colorId={quickViewColorId}
          initialSleeve={sleeve}
          onClose={() => setQuickViewColorId(null)}
          onSelectColor={(id) => {
            setQuickViewColorId(id);
            setSelectedColorId(id);
          }}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onClearCart={handleClearCart}
        />

        {/* Subtle Non-Blocking Bag Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              transition={{ duration: 0.22 }}
              className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-sm border border-[#D4AF37]/45 bg-[#0e0e13] px-4 py-3 text-xs text-zinc-100 shadow-[0_18px_40px_rgba(0,0,0,0.75)]"
            >
              <Check className="h-3.5 w-3.5 text-[#E8C96A] shrink-0" strokeWidth={2.5} />
              <span className="max-w-[240px] truncate">{toast}</span>
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  setCartOpen(true);
                }}
                className="ml-1 inline-flex items-center gap-1 font-semibold tracking-[0.12em] text-[#E8C96A] uppercase underline-offset-4 hover:underline cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="h-3 w-3" />
                <span>View</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
