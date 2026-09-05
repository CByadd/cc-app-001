"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Eye, Heart, Star, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

interface Product {
  id: string;
  name: string;
  price: number | string;
  category: string;
  image: string;
  images?: string[];
}

const ProductCard = ({ product }: { product: Product }) => {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isWishlisted = isInWishlist(product.id);
  const [isHovered, setIsHovered] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [wishlistAnimating, setWishlistAnimating] = useState(false);
  const secondaryImage = product.images && product.images.length > 1 ? product.images[1] : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlistAnimating(true);
    toggleWishlist(product.id);
    setTimeout(() => setWishlistAnimating(false), 600);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      className="group luxury-card h-full flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.id}`} className="flex flex-col h-full">
        {/* Image Container */}
        <div className="relative aspect-[4/5] overflow-hidden bg-beige-light rounded-2xl">
          {/* Primary Image */}
          <img
            src={product.image}
            alt={`${product.name} - ${product.category} by Vijos Creations`}
            className="w-full h-full object-cover transition-transform duration-700"
            style={{
              transform: isHovered ? 'scale(1.08)' : 'scale(1)',
              opacity: isHovered && secondaryImage ? 0 : 1,
              transition: 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.5s ease',
            }}
            loading="lazy"
            draggable={false}
          />

          {/* Secondary Image on Hover */}
          <AnimatePresence>
            {isHovered && secondaryImage && (
              <motion.img
                src={secondaryImage}
                alt={`${product.name} - Alternate view by Vijos Creations`}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
                draggable={false}
              />
            )}
          </AnimatePresence>

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Action Buttons */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-2 w-full px-3 sm:px-4">
            <motion.button
              onClick={handleAddToCart}
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex-1 py-3 sm:py-3.5 rounded-xl text-[9px] sm:text-[10px] tracking-widest font-bold transition-all duration-300 shadow-lg backdrop-blur-sm ${
                addedToCart
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/95 text-foreground hover:bg-primary hover:text-white'
              }`}
            >
              {addedToCart ? (
                <span className="flex items-center justify-center gap-1.5">
                  <Check size={14} /> Added
                </span>
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  <ShoppingBag size={14} /> Add to Bag
                </span>
              )}
            </motion.button>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(`/product/${product.id}`);
                }}
                className="p-3 sm:p-3.5 bg-white/95 backdrop-blur-sm rounded-xl text-foreground hover:bg-primary hover:text-white transition-all duration-300 shadow-lg"
                aria-label="View product details"
              >
                <Eye size={16} strokeWidth={1.5} />
              </button>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              <button
                onClick={handleToggleWishlist}
                className={`p-3 sm:p-3.5 rounded-xl transition-all duration-300 shadow-lg backdrop-blur-sm ${
                  isWishlisted
                    ? 'bg-primary text-white'
                    : 'bg-white/95 text-foreground hover:bg-primary hover:text-white'
                }`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <motion.div
                  animate={wishlistAnimating ? { scale: [1, 1.3, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  <Heart
                    size={16}
                    strokeWidth={1.5}
                    fill={isWishlisted ? "currentColor" : "none"}
                  />
                </motion.div>
              </button>
            </motion.div>
          </div>

          {/* Category Tag */}
          <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
            <span className="bg-white/90 backdrop-blur-sm text-[8px] sm:text-[10px] tracking-widest px-2.5 sm:px-3 py-1 sm:py-1.5 font-medium rounded-lg shadow-sm">
              {product.category}
            </span>
          </div>

          {/* Rating Badge */}
          <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
            <span className="bg-white/90 backdrop-blur-sm text-[8px] sm:text-[10px] px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
              <Star size={10} className="text-primary" fill="currentColor" /> 4.8
            </span>
          </div>
        </div>

        {/* Product Info */}
        <div className="mt-4 sm:mt-5 text-center space-y-1.5 sm:space-y-2 flex-1 flex flex-col justify-between">
          <div>
            <h4 className="text-xs sm:text-sm tracking-widest font-medium hover:text-primary transition-colors line-clamp-2">
              {product.name}
            </h4>
          </div>
          <div>
            <p className="text-primary font-serif text-base sm:text-lg font-semibold">
              {typeof product.price === 'number'
                ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)
                : product.price}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
