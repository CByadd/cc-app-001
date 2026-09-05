"use client";

import React from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import products from "@/data/products.json";
import ProductCard from "@/components/ProductCard";
import Link from 'next/link';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const { addToCart } = useCart();
  const [wishlistProducts, setWishlistProducts] = React.useState<any[]>([]);

  React.useEffect(() => {
    const savedProducts = localStorage.getItem('vijos_products');
    const catalog = savedProducts ? JSON.parse(savedProducts) : products;
    setWishlistProducts(catalog.filter((p: any) => wishlist.includes(p.id)));
  }, [wishlist]);

  return (
    <main className="relative min-h-screen page-top bg-white">
      <Navbar />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <div className="text-center mb-10 sm:mb-16 lg:mb-20 space-y-4 sm:space-y-6">
          <h2 className="text-xs sm:text-sm tracking-[0.4em] text-primary font-semibold uppercase">Favorites</h2>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif tracking-widest">Your Wishlist</h1>
          <p className="text-sm sm:text-base text-gray-500 font-light max-w-xl mx-auto tracking-widest">
            The pieces that caught your eye.
          </p>
        </div>

        {wishlistProducts.length > 0 ? (
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-6 lg:gap-x-8 gap-y-8 sm:gap-y-12 lg:gap-y-16">
              {wishlistProducts.map((product: any) => (
                <div key={product.id} className="space-y-4 sm:space-y-6">
                  <ProductCard product={product} />
                  <button 
                    onClick={() => addToCart(product)}
                    className="w-full border border-primary text-primary py-3 sm:py-4 text-[10px] sm:text-xs tracking-widest font-bold hover:bg-primary hover:text-white transition-all duration-500 flex items-center justify-center gap-3 rounded-xl min-h-[48px]"
                  >
                    <ShoppingBag size={14} /> Add to Bag
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-16 sm:mt-24 text-center">
              <div className="h-[1px] w-full bg-beige-dark mb-8 sm:mb-12 max-w-xl mx-auto" />
              <Link href="/shop" className="text-xs sm:text-sm tracking-[0.3em] font-bold text-gray-500 hover:text-primary transition-colors flex items-center gap-3 justify-center">
                Continue Exploring <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-20 sm:py-32 text-center space-y-8">
            <div className="flex justify-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-beige-light rounded-full flex items-center justify-center text-primary">
                <Heart size={40} strokeWidth={1} />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif tracking-widest">Your wishlist is empty</h2>
              <p className="text-sm sm:text-base text-gray-400 tracking-widest">Save the pieces that inspire you as you browse.</p>
            </div>
            <Link 
              href="/shop" 
              className="inline-block border border-foreground px-10 sm:px-12 py-4 sm:py-5 text-xs sm:text-sm tracking-[0.3em] hover:bg-foreground hover:text-white transition-all duration-500 font-bold min-h-[48px]"
            >
              Start Exploring
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
