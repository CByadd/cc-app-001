"use client";

import React, { useState, useEffect } from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from '@/context/CartContext';
import { useShipping } from '@/hooks/useShipping';
import Link from 'next/link';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, ShieldCheck, Zap, Truck, Info, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CartPage() {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useCart();
  const {
    shippingCharge, shippingMethodName, freeShippingThreshold, shippingEnabled,
    remainingForFree, loading,
  } = useShipping(cartTotal);
  const [orderSummaryOpen, setOrderSummaryOpen] = useState(false);

  const shippingDisplay = cartTotal === 0 ? "Calculated at checkout" : shippingCharge === 0 ? "FREE" : `₹${shippingCharge}`;

  return (
    <main className="relative min-h-screen page-top bg-white">
      <Navbar />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="text-center mb-10 sm:mb-16 lg:mb-20 space-y-4 sm:space-y-6">
          <h2 className="text-xs sm:text-sm tracking-[0.4em] text-primary font-semibold uppercase">Your Selection</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif tracking-widest">Shopping Bag</h1>
          <p className="text-sm sm:text-base text-gray-500 font-light max-w-xl mx-auto tracking-widest">
            Review your masterpieces before we prepare them for handover.
          </p>
        </div>

        {cart.length > 0 ? (
          <>
            {/* Free Shipping Progress */}
            {!loading && shippingEnabled && remainingForFree > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 sm:mb-8 flex items-center gap-3"
              >
                <Truck size={18} className="text-amber-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-amber-700 tracking-widest">
                    Add {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(remainingForFree)} more for Free Shipping!
                  </p>
                  <div className="mt-2 w-full bg-amber-200/50 rounded-full h-1.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((cartTotal / freeShippingThreshold) * 100, 100)}%` }}
                      className="bg-amber-500 h-1.5 rounded-full"
                    />
                  </div>
                </div>
                <Info size={16} className="text-amber-400 shrink-0" />
              </motion.div>
            )}

            {!loading && shippingEnabled && remainingForFree <= 0 && cartTotal > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 sm:mb-8 flex items-center gap-3"
              >
                <Truck size={18} className="text-emerald-600 shrink-0" />
                <p className="text-xs sm:text-sm font-bold text-emerald-700 tracking-widest">Congratulations! You get Free Shipping!</p>
              </motion.div>
            )}

            {loading && cart.length > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 sm:mb-8 flex items-center gap-3">
                <Loader2 size={18} className="animate-spin text-gray-400 shrink-0" />
                <p className="text-xs sm:text-sm text-gray-500 tracking-widest">Calculating shipping...</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16">
              {/* Cart Items */}
              <div className="lg:col-span-8 space-y-6 sm:space-y-8">
                <div className="hidden md:grid grid-cols-12 pb-6 border-b border-beige-dark text-[10px] sm:text-xs tracking-[0.3em] font-bold text-gray-400 uppercase">
                  <div className="col-span-6">Product Details</div>
                  <div className="col-span-2 text-center">Price</div>
                  <div className="col-span-2 text-center">Quantity</div>
                  <div className="col-span-2 text-right">Total</div>
                </div>

                <AnimatePresence>
                  {cart.map((item) => (
                    <motion.div 
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col md:grid md:grid-cols-12 items-start md:items-center gap-4 md:gap-6 py-6 sm:py-8 border-b border-beige-light group"
                    >
                      <div className="w-full md:col-span-6 flex gap-4 sm:gap-6 items-center">
                        <Link href={`/product/${item.id}`} className="w-20 h-24 sm:w-24 sm:h-28 bg-beige-light overflow-hidden flex-shrink-0 rounded-xl relative">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </Link>
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <span className="text-[9px] sm:text-[10px] text-primary tracking-[0.3em] font-bold uppercase">{item.category}</span>
                          <Link href={`/product/${item.id}`}>
                            <h3 className="text-sm sm:text-base lg:text-lg font-serif tracking-widest break-words hover:text-primary transition-colors">{item.name}</h3>
                          </Link>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="text-[10px] sm:text-xs text-gray-400 tracking-widest hover:text-red-500 transition-colors flex items-center gap-2 min-h-[32px]"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between items-center w-full md:contents pt-3 md:pt-0 border-t md:border-t-0 border-beige-light">
                        <div className="md:col-span-2 md:text-center">
                          <p className="md:hidden text-[10px] sm:text-xs text-gray-400 tracking-widest mb-1">Price</p>
                          <p className="text-sm sm:text-base font-serif text-gray-800">
                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price)}
                          </p>
                        </div>

                        <div className="md:col-span-2 flex justify-center">
                          <div className="flex items-center border border-beige-dark rounded-lg overflow-hidden">
                            <button 
                              onClick={() => item.quantity > 1 ? updateQuantity(item.id, item.quantity - 1) : removeFromCart(item.id)}
                              className="p-3 hover:text-primary transition-colors touch-target flex items-center justify-center"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-12 text-center text-sm font-medium">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-3 hover:text-primary transition-colors touch-target flex items-center justify-center"
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="md:col-span-2 md:text-right">
                          <p className="md:hidden text-[10px] sm:text-xs text-gray-400 tracking-widest mb-1">Total</p>
                          <p className="text-base sm:text-lg font-serif text-primary font-semibold">
                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <div className="pt-6 sm:pt-8 flex justify-between items-center">
                  <Link href="/shop" className="text-xs sm:text-sm tracking-[0.3em] font-bold text-gray-500 hover:text-primary transition-colors flex items-center gap-3">
                    <ArrowRight size={16} className="rotate-180" /> Continue Shopping
                  </Link>
                </div>
              </div>

              {/* Summary - Desktop: sticky sidebar, Mobile: collapsible */}
              <div className="lg:col-span-4">
                {/* Mobile Toggle */}
                <button
                  className="lg:hidden w-full flex items-center justify-between bg-beige-light p-4 rounded-xl border border-beige-dark mb-4"
                  onClick={() => setOrderSummaryOpen(!orderSummaryOpen)}
                >
                  <span className="flex items-center gap-2 text-xs font-bold tracking-widest">
                    <ShoppingBag size={16} className="text-primary" />
                    Bag Summary
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-bold">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cartTotal + (cartTotal > 0 ? shippingCharge : 0))}
                    </span>
                    {orderSummaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                <div className={`${orderSummaryOpen ? 'block' : 'hidden'} lg:block`}>
                  <div className="bg-beige-light p-6 sm:p-8 lg:sticky lg:top-32 space-y-6 sm:space-y-8 rounded-2xl border border-beige-dark">
                    <h3 className="text-xl sm:text-2xl font-serif tracking-widest border-b border-beige-dark pb-6">Bag Summary</h3>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between text-xs sm:text-sm tracking-widest text-gray-500">
                        <span>Subtotal</span>
                        <span className="font-medium text-foreground">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cartTotal)}</span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm tracking-widest text-gray-500">
                        <span>Shipping</span>
                        <span className={`font-bold ${shippingCharge === 0 && cartTotal > 0 ? 'text-emerald-600' : ''}`}>{shippingDisplay}</span>
                      </div>
                      {shippingCharge > 0 && (
                        <div className="flex justify-between text-[10px] sm:text-xs tracking-widest text-gray-400">
                          <span>{shippingMethodName}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-xs sm:text-sm tracking-widest text-gray-500">
                        <span>Tax</span>
                        <span>Calculated at checkout</span>
                      </div>
                    </div>

                    <div className="border-t border-beige-dark pt-6 mt-6">
                      <div className="flex justify-between text-lg sm:text-xl lg:text-2xl font-serif tracking-widest">
                        <span>Total</span>
                        <span className="text-primary font-semibold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cartTotal + (cartTotal > 0 ? shippingCharge : 0))}</span>
                      </div>
                    </div>

                    <Link 
                      href="/checkout"
                      className="w-full premium-button flex items-center justify-center gap-4 min-h-[48px]"
                    >
                      Secure Checkout <ArrowRight size={18} />
                    </Link>

                    {/* Trust Badges */}
                    <div className="space-y-4 pt-6 sm:pt-8">
                      <div className="flex items-center gap-4 text-gray-600">
                        <ShieldCheck size={20} className="text-primary shrink-0" strokeWidth={1.5} />
                        <span className="text-[10px] sm:text-xs tracking-widest font-medium">Secured by SSL Encryption</span>
                      </div>
                      <div className="flex items-center gap-4 text-gray-600">
                        <Zap size={20} className="text-primary shrink-0" strokeWidth={1.5} />
                        <span className="text-[10px] sm:text-xs tracking-widest font-medium">Insured Worldwide Delivery</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="py-20 sm:py-32 text-center space-y-8">
            <div className="flex justify-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-beige-light rounded-full flex items-center justify-center text-primary">
                <ShoppingBag size={40} strokeWidth={1} />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif tracking-widest">Your bag is empty</h2>
              <p className="text-sm sm:text-base text-gray-400 tracking-widest">Explore our collections to find your first masterpiece.</p>
            </div>
            <Link 
              href="/shop" 
              className="inline-block border border-foreground px-10 sm:px-12 py-4 sm:py-5 text-xs sm:text-sm tracking-[0.3em] hover:bg-foreground hover:text-white transition-all duration-500 font-bold min-h-[48px]"
            >
              Discover the Collection
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
