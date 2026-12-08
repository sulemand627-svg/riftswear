import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  BUNDLE_DISCOUNT_PKR,
  FREE_DELIVERY_THRESHOLD_PKR,
  calculateBundleDiscount,
  formatPKR,
  type CartItem,
} from '../data/products';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'cod' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const rawSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { bundleCount, discount, neededForNext } =
    calculateBundleDiscount(totalQuantity);
  const discountedSubtotal = Math.max(0, rawSubtotal - discount);
  const freeShipping =
    discountedSubtotal >= FREE_DELIVERY_THRESHOLD_PKR || discountedSubtotal === 0;
  const deliveryFee = freeShipping ? 0 : 250;
  const total = discountedSubtotal + deliveryFee;
  const remainingForFree = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD_PKR - discountedSubtotal
  );

  const handleClose = () => {
    onClose();
    if (checkoutStep === 'confirmed') {
      window.setTimeout(() => setCheckoutStep('bag'), 300);
    }
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) return;
    const generated = `RW-${Math.floor(1040 + Math.random() * 8900)}`;
    setOrderNumber(generated);
    setConfirmedTotal(total);
    setCheckoutStep('confirmed');
    onClearCart();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#0B0B0E] text-zinc-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <h2 className="font-display text-xl font-bold tracking-[0.08em] uppercase">
                {checkoutStep === 'bag'
                  ? `Your Bag (${totalQuantity})`
                  : checkoutStep === 'cod'
                    ? 'Cash on Delivery'
                    : 'Order Confirmed'}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-sm text-zinc-400 cursor-pointer transition-colors hover:bg-white/[0.06] hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkoutStep === 'confirmed' ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <CheckCircle2
                    className="h-12 w-12 text-[#D4AF37]"
                    strokeWidth={1.6}
                  />
                  <p className="mt-4 text-xs font-medium tracking-[0.2em] text-[#D4AF37] uppercase">
                    Order #{orderNumber} Confirmed
                  </p>
                  <h3 className="font-display mt-2 text-3xl font-bold tracking-[0.04em] uppercase">
                    Preparing Shipment
                  </h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
                    Thank you, {customerName}. Amount due on delivery:{' '}
                    <span className="font-semibold text-zinc-100 tabular-nums">
                      {formatPKR(confirmedTotal)}
                    </span>
                    . Our team will verify your order at {phone} prior to dispatch.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-8 rounded-sm bg-[#D4AF37] px-6 py-3 text-xs font-semibold tracking-[0.18em] text-[#09090B] uppercase cursor-pointer transition-colors hover:bg-[#E8C96A]"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-2xl font-bold tracking-[0.04em] text-zinc-300 uppercase">
                    Your Bag Is Empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-zinc-400">
                    Pick any Pro Compression shirt from the 3D Studio or build a 3-Pack to save {formatPKR(BUNDLE_DISCOUNT_PKR)}.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 rounded-sm border border-white/15 px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-zinc-100 uppercase cursor-pointer hover:border-[#D4AF37] hover:text-[#F0D77B]"
                  >
                    Explore Shirts
                  </button>
                </div>
              ) : checkoutStep === 'cod' ? (
                <form
                  id="cod-form"
                  onSubmit={handleConfirmOrder}
                  className="space-y-4"
                >
                  <p className="text-xs leading-relaxed text-zinc-400">
                    Pay in cash upon delivery anywhere in Pakistan. Free shipping applies on orders of{' '}
                    <span className="text-zinc-200 tabular-nums">
                      {formatPKR(FREE_DELIVERY_THRESHOLD_PKR)}
                    </span>{' '}
                    or more.
                  </p>
                  <div>
                    <label
                      htmlFor="cod-name"
                      className="block text-xs font-medium tracking-[0.1em] text-zinc-300 uppercase"
                    >
                      Full Name
                    </label>
                    <input
                      id="cod-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Hamza Tariq"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#121217] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cod-phone"
                      className="block text-xs font-medium tracking-[0.1em] text-zinc-300 uppercase"
                    >
                      Phone Number
                    </label>
                    <input
                      id="cod-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300 1234567"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#121217] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cod-address"
                      className="block text-xs font-medium tracking-[0.1em] text-zinc-300 uppercase"
                    >
                      Delivery Address &amp; City
                    </label>
                    <textarea
                      id="cod-address"
                      rows={3}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House 14, Street 6, DHA Phase 5, Lahore"
                      className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#121217] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('bag')}
                    className="text-xs font-medium text-zinc-400 underline underline-offset-4 cursor-pointer hover:text-zinc-200"
                  >
                    Back to bag items
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  {/* Free shipping & 3-pack progress */}
                  <div className="space-y-2 border-b border-white/[0.08] pb-4">
                    <p className="text-xs text-zinc-300">
                      {remainingForFree === 0 ? (
                        <span className="text-[#E8C96A]">
                          Free nationwide express delivery unlocked.
                        </span>
                      ) : (
                        <>
                          Add{' '}
                          <span className="font-semibold text-zinc-100 tabular-nums">
                            {formatPKR(remainingForFree)}
                          </span>{' '}
                          more for free delivery.
                        </>
                      )}
                    </p>
                    <div className="h-1 w-full overflow-hidden bg-white/[0.08]">
                      <div
                        className="h-full bg-[#D4AF37] transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            (discountedSubtotal / FREE_DELIVERY_THRESHOLD_PKR) * 100
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      {bundleCount > 0 ? (
                        <>
                          3-Pack discount applied ({bundleCount}×):{' '}
                          <span className="font-semibold text-[#E8C96A] tabular-nums">
                            -{formatPKR(discount)}
                          </span>
                        </>
                      ) : (
                        <>
                          Add {neededForNext} more{' '}
                          {neededForNext === 1 ? 'shirt' : 'shirts'} to unlock{' '}
                          <span className="text-zinc-200 tabular-nums">
                            {formatPKR(BUNDLE_DISCOUNT_PKR)}
                          </span>{' '}
                          3-Pack savings.
                        </>
                      )}
                    </p>
                  </div>

                  {/* Line Items */}
                  <ul className="divide-y divide-white/[0.07]">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-4">
                        <img
                          src={item.image}
                          alt={item.colorName}
                          referrerPolicy="no-referrer"
                          className="h-20 w-16 shrink-0 rounded-[2px] border border-white/[0.08] bg-[#0B0B0E] object-contain p-1"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-zinc-100">
                                {item.colorName}
                              </p>
                              <p className="text-xs text-zinc-400">
                                {item.sleeve === 'full' ? 'Full Sleeve' : 'Half Sleeve'} · Size{' '}
                                {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              aria-label={`Remove ${item.colorName}`}
                              className="p-1 text-zinc-500 cursor-pointer transition-colors hover:text-zinc-200"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-[2px] border border-white/15">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-zinc-300 cursor-pointer hover:bg-white/[0.06]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-zinc-300 cursor-pointer hover:bg-white/[0.06]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-[#E8C96A] tabular-nums">
                              {formatPKR(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && checkoutStep !== 'confirmed' && (
              <div className="space-y-2.5 border-t border-white/[0.08] bg-[#08080B] px-6 py-5">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-zinc-200">
                    {formatPKR(rawSubtotal)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-xs text-[#E8C96A]">
                    <span>3-Pack Bundle Savings</span>
                    <span className="tabular-nums">-{formatPKR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Delivery (COD)</span>
                  <span className="tabular-nums text-zinc-200">
                    {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/[0.08] pt-3 text-sm font-semibold text-zinc-50">
                  <span>Total</span>
                  <span className="font-display text-xl tracking-[0.04em] text-[#E8C96A] tabular-nums">
                    {formatPKR(total)}
                  </span>
                </div>

                {checkoutStep === 'bag' ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('cod')}
                    className="mt-2 w-full rounded-sm bg-gradient-to-b from-[#E5C65C] to-[#C29C2B] py-3.5 text-xs font-semibold tracking-[0.2em] text-[#09090B] uppercase cursor-pointer transition-all hover:brightness-105"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="cod-form"
                    className="mt-2 w-full rounded-sm bg-gradient-to-b from-[#E5C65C] to-[#C29C2B] py-3.5 text-xs font-semibold tracking-[0.2em] text-[#09090B] uppercase cursor-pointer transition-all hover:brightness-105"
                  >
                    Place COD Order · {formatPKR(total)}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
