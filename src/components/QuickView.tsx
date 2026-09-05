"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Heart, Star, Minus, Plus, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import Link from 'next/link';

interface QuickViewProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
}

const QuickView = ({ product, isOpen, onClose }: QuickViewProps) => {
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setAddedToCart(false);
      setSelectedImage(0);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!product) return null;

  const allImages = product.images?.length ? product.images : [product.image].filter(Boolean);
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setAddedToCart(true);
    setTimeout(() => {
      setAddedToCart(false);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col lg:flex-row"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-all"
              aria-label="Close quick view"
            >
              <X size={20} />
            </button>

            {/* Image */}
            <div className="lg:w-1/2 bg-beige-light relative min-h-[300px] lg:min-h-[500px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={allImages[selectedImage]}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-contain p-8"
                  draggable={false}
                />
              </AnimatePresence>
              {allImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {allImages.map((_: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        idx === selectedImage ? 'bg-primary w-6' : 'bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="lg:w-1/2 p-6 lg:p-8 overflow-y-auto flex flex-col">
              <div className="space-y-4 flex-1">
                <div>
                  <span className="text-[10px] tracking-[0.3em] text-primary font-semibold uppercase">{product.category}</span>
                  <h2 className="text-2xl lg:text-3xl font-serif tracking-widest mt-1">{product.name}</h2>
                </div>

                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" className="text-primary" />
                  ))}
                  <span className="text-xs text-gray-400 ml-2">(24 Reviews)</span>
                </div>

                <p className="text-3xl font-serif text-primary font-semibold">{fmt(Number(product.price))}</p>

                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{product.description}</p>

                <div className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-emerald-700 font-medium">In Stock</span>
                  <span className="text-gray-400">— Ready to ship</span>
                </div>

                {/* Specs */}
                {product.specs && Object.keys(product.specs).length > 0 && (
                  <div className="space-y-2 border-t border-beige-dark pt-4">
                    <p className="text-[10px] tracking-[0.25em] text-gray-400 font-bold uppercase">Specifications</p>
                    <div className="space-y-1.5">
                      {Object.entries(product.specs).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-xs">
                          <span className="text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                          <span className="font-medium text-gray-700">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-6 border-t border-beige-dark mt-6">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray-200">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 hover:text-primary transition-colors touch-target flex items-center justify-center"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-3 hover:text-primary transition-colors touch-target flex items-center justify-center"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-foreground text-white py-4 text-xs tracking-[0.2em] hover:bg-primary transition-all duration-500 font-bold flex items-center justify-center gap-2 min-h-[48px]"
                  >
                    {addedToCart ? (
                      <><Check size={16} /> Added to Cart</>
                    ) : (
                      <><ShoppingBag size={16} /> Add to Cart — {fmt(Number(product.price) * quantity)}</>
                    )}
                  </button>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    className={`p-4 border transition-all duration-300 touch-target flex items-center justify-center ${
                      isInWishlist(product.id) ? 'bg-primary/10 border-primary text-primary' : 'border-gray-200 hover:border-primary hover:text-primary'
                    }`}
                  >
                    <Heart size={18} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <Link
                  href={`/product/${product.id}`}
                  onClick={onClose}
                  className="block text-center text-xs text-gray-400 hover:text-primary tracking-widest underline underline-offset-4"
                >
                  View Full Details
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickView;
