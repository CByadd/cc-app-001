"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductFilters from "@/components/ProductFilters";
import ProductCard from "@/components/ProductCard";
import QuickView from "@/components/QuickView";
import products from "@/data/products.json";

const ITEMS_PER_PAGE = 12;

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-12 lg:gap-y-16">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] bg-beige-dark/30 rounded-2xl" />
          <div className="mt-4 sm:mt-5 space-y-3 text-center">
            <div className="h-3 bg-beige-dark/30 rounded w-3/4 mx-auto" />
            <div className="h-4 bg-beige-dark/30 rounded w-1/3 mx-auto" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search');
  const [productList, setProductList] = useState(products);
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    const savedProducts = localStorage.getItem('vijos_products');
    if (savedProducts) {
      try {
        const parsed = JSON.parse(savedProducts);
        setProductList(parsed);
      } catch {}
    }
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let filtered = productList;
    if (categoryParam && categoryParam !== "All") {
      filtered = filtered.filter((p: any) => p.category === categoryParam);
    }
    if (searchParam) {
      const query = searchParam.toLowerCase();
      filtered = filtered.filter((p: any) => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }
    setFilteredProducts(filtered);
    setVisibleCount(ITEMS_PER_PAGE);
  }, [categoryParam, searchParam, productList]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const itemCount = filteredProducts.length;

  const openQuickView = (product: any) => {
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Header */}
      <div className="text-center mb-10 sm:mb-16 lg:mb-20 space-y-4 sm:space-y-6">
        <h2 className="text-xs sm:text-sm tracking-[0.4em] text-primary uppercase font-semibold">
          {searchParam ? "Search Results" : "Collection"}
        </h2>
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif tracking-widest uppercase">
          {searchParam ? `"${searchParam}"` : (categoryParam && categoryParam !== "All" ? categoryParam : "The Shop")}
        </h1>
        <p className="text-sm sm:text-base text-gray-500 font-light max-w-xl mx-auto tracking-widest">
          Exclusively handcrafted pieces for the most discerning connoisseurs.
        </p>
        <p className="text-xs text-gray-400 tracking-widest">{itemCount} {itemCount === 1 ? 'Piece' : 'Pieces'}</p>
      </div>

      <ProductFilters activeCategory={categoryParam || "All"} />

      {/* Product Grid */}
      {isLoading ? (
        <SkeletonGrid />
      ) : filteredProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-12 lg:gap-y-16">
            {visibleProducts.map((product: any, i: number) => (
              <div key={product.id} className="stagger-item" style={{ animationDelay: `${(i % 8) * 0.05}s` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="mt-16 sm:mt-24 text-center">
              <div className="h-[1px] w-full bg-beige-dark mb-8 sm:mb-12 max-w-xl mx-auto" />
              <button
                onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
                className="border border-foreground py-4 px-10 sm:px-14 text-xs sm:text-sm tracking-[0.3em] hover:bg-foreground hover:text-white transition-all duration-500 font-medium min-h-[48px]"
              >
                Load More Pieces ({filteredProducts.length - visibleCount} remaining)
              </button>
            </div>
          )}

          {!hasMore && filteredProducts.length > ITEMS_PER_PAGE && (
            <div className="mt-12 text-center">
              <p className="text-xs text-gray-400 tracking-widest">Showing all {filteredProducts.length} pieces</p>
            </div>
          )}
        </>
      ) : (
        <div className="py-24 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-beige mx-auto flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-400"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <div>
            <p className="text-lg sm:text-xl font-serif tracking-widest mb-2">No pieces found</p>
            <p className="text-sm text-gray-400 tracking-widest">Try adjusting your filters or explore our full collection.</p>
          </div>
        </div>
      )}

      <QuickView product={quickViewProduct} isOpen={isQuickViewOpen} onClose={() => setIsQuickViewOpen(false)} />
    </div>
  );
}

export default function ShopPage() {
  return (
    <main className="relative min-h-screen page-top">
      <Navbar />
      <Suspense fallback={
        <div className="container mx-auto px-4 sm:px-6 py-32 text-center">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-400 tracking-widest mt-4">Loading Luxury...</p>
        </div>
      }>
        <ShopContent />
      </Suspense>
      <Footer />
    </main>
  );
}
