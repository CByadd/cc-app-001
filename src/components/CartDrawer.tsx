"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, Truck, Loader2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useShipping } from '@/hooks/useShipping';
import Link from 'next/link';

const CartDrawer = () => {
  const { isCartOpen, setIsCartOpen, cart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();
  const { shippingCharge, freeShippingThreshold, shippingEnabled, remainingForFree, loading } = useShipping(cartTotal);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  const grandTotal = cartTotal + shippingCharge;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 200 }}
            className="fixed top-0 right-0 h-[100dvh] w-full max-w-[420px] bg-white z-[101] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-beige-dark/60">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <ShoppingBag size={16} className="text-primary" strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="text-base font-serif tracking-widest">Your Cart</h2>
                  <p className="text-[10px] text-gray-400 tracking-widest">{cartCount} {cartCount === 1 ? 'item' : 'items'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {cart.length > 0 && (
                  <button
                    onClick={() => { if (confirm('Clear all items from cart?')) clearCart(); }}
                    className="text-[9px] text-gray-400 hover:text-red-500 transition-colors tracking-widest font-bold border border-gray-200 px-3 py-1.5 rounded-full hover:border-red-200"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:text-primary transition-colors rounded-full hover:bg-beige"
                  aria-label="Close cart"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Free Shipping Banner */}
            {!loading && cart.length > 0 && shippingEnabled && remainingForFree > 0 && (
              <div className="px-6 py-2.5 text-center text-[10px] font-bold tracking-widest bg-amber-50 text-amber-600">
                Add {fmt(remainingForFree)} more for FREE shipping
              </div>
            )}
            {!loading && cart.length > 0 && shippingEnabled && remainingForFree <= 0 && (
              <div className="px-6 py-2.5 text-center text-[10px] font-bold tracking-widest bg-emerald-50 text-emerald-600">
                Free Shipping applied!
              </div>
            )}
            {loading && cart.length > 0 && (
              <div className="px-6 py-2.5 text-center text-[10px] font-bold tracking-widest bg-gray-50 text-gray-400 flex items-center justify-center gap-2">
                <Loader2 size={12} className="animate-spin" /> Calculating shipping...
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5 custom-scrollbar">
              {cart.length > 0 ? cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex gap-4 items-start group bg-beige/30 rounded-2xl p-3 border border-beige-dark/50 hover:border-primary/20 transition-all"
                >
                  <div className="w-20 h-20 bg-white rounded-xl overflow-hidden border border-beige-dark flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-[12px] tracking-wide font-semibold leading-snug text-foreground pr-2">{item.name}</h3>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0 mt-0.5"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="text-[10px] text-primary tracking-widest font-bold">{item.category}</p>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center border border-beige-dark rounded-lg overflow-hidden bg-white">
                        <button
                          onClick={() => item.quantity > 1 ? updateQuantity(item.id, item.quantity - 1) : removeFromCart(item.id)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-beige transition-colors text-gray-600"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-8 text-center text-[11px] font-bold text-foreground">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-beige transition-colors text-gray-600"
                          aria-label="Increase quantity"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[13px] font-bold text-foreground">{fmt(Number(item.price) * item.quantity)}</p>
                        {item.quantity > 1 && (
                          <p className="text-[9px] text-gray-400">{fmt(Number(item.price))} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-5 py-20">
                  <div className="w-20 h-20 bg-beige rounded-full flex items-center justify-center">
                    <ShoppingBag size={32} className="text-beige-dark" strokeWidth={1} />
                  </div>
                  <div className="space-y-2">
                    <p className="font-serif tracking-widest text-xl italic text-foreground">Your cart is empty</p>
                    <p className="text-[11px] text-gray-400 tracking-widest">Discover our handcrafted masterpieces</p>
                  </div>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="premium-button text-[10px] px-8"
                  >
                    Explore Shop
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-beige-dark px-6 py-5 space-y-4 bg-white">
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">Subtotal ({cartCount} items)</span>
                    <span className="font-bold">{fmt(cartTotal)}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">Shipping</span>
                    <span className={`font-bold ${shippingCharge === 0 ? 'text-emerald-600' : ''}`}>
                      {shippingCharge === 0 ? 'FREE' : fmt(shippingCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold border-t border-beige-dark pt-2 mt-1">
                    <span>Total</span>
                    <span className="text-primary">{fmt(grandTotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full premium-button flex items-center justify-center gap-3 group"
                >
                  Proceed to Checkout
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="flex items-center justify-center gap-4 pt-1">
                  <p className="text-[9px] text-gray-400 tracking-widest text-center">
                    Secure checkout &bull; Gift packaging &bull; 7-day returns
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
