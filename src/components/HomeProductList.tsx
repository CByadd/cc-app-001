"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import defaultProducts from "@/data/products.json";
import ProductCard from './ProductCard';

const CATEGORIES = ["All", "Natural Stone", "Diamond", "Bridal", "Daily Wear"];

export default function HomeProductList() {
  const [products, setProducts] = useState<any[]>(defaultProducts);
  const [activeCategory, setActiveCategory] = useState("All");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Load products from localStorage or use defaults
    const savedProducts = localStorage.getItem('vijos_products');
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {
        setProducts(defaultProducts);
      }
    }
  }, []);

  // Filter products by active category
  const filteredProducts = activeCategory === "All" 
    ? products 
    : products.filter(p => p.category === activeCategory);

  // Show up to 8 products on the home page for clean layout
  const displayProducts = filteredProducts.slice(0, 8);

  return (
    <section className="section-padding bg-beige-light border-y border-beige-dark">
      <div className="container mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16 space-y-4">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Sparkles size={16} />
            <span className="text-xs tracking-[0.4em] uppercase font-medium">Our Creations</span>
            <Sparkles size={16} />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-wide text-foreground">
            Exquisite Masterpieces
          </h2>
          <p className="text-gray-500 font-light max-w-xl mx-auto tracking-widest text-xs">
            Discover our curated selection of handcrafted luxury jewelry designed to reflect timeless heritage.
          </p>
        </div>

        {/* Categories Tab Bar */}
        <div className="flex justify-center mb-12">
          <div className="flex overflow-x-auto gap-2 p-1 bg-beige/50 border border-beige-dark rounded-full scrollbar-hide max-w-full px-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`relative px-6 py-2.5 rounded-full text-xs font-medium tracking-widest transition-all duration-300 whitespace-nowrap ${
                  activeCategory === category 
                    ? 'text-white' 
                    : 'text-gray-600 hover:text-foreground'
                }`}
              >
                {activeCategory === category && isMounted && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary rounded-full z-0"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{category.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <AnimatePresence mode="popLayout">
          <motion.div 
            layout
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 lg:gap-x-8 gap-y-10 sm:gap-y-12 lg:gap-y-16"
          >
            {displayProducts.map((product) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {displayProducts.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-gray-400 tracking-widest text-sm">No creations found in this category.</p>
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="h-[1px] w-full bg-beige-dark mb-10" />
          <Link 
            href="/shop" 
            className="inline-flex items-center gap-3 border border-foreground py-4 px-10 text-xs tracking-[0.3em] font-medium hover:bg-foreground hover:text-white transition-all duration-500 group"
          >
            EXPLORE ENTIRE CATALOG
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}
