"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, Menu, X, Heart, User, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

import products from "@/data/products.json";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { cartCount, setIsCartOpen } = useCart();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled(scrolled);
      setIsHeroVisible(window.scrollY < 100);
    };
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const query = searchQuery.toLowerCase();
      const results = products.filter(
        (p: any) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      ).slice(0, 5);
      setSearchResults(results);
      setShowSearchResults(results.length > 0);
    } else {
      setSearchResults([]);
      setShowSearchResults(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop', href: '/shop' },
    { name: 'Necklace', href: '/shop?category=Necklace' },
    { name: 'Bracelets', href: '/shop?category=Bracelets' },
    { name: 'Earring', href: '/shop?category=Earring' },
    { name: 'About', href: '/about' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 w-full transition-all duration-700 z-[9999] ${
          isMobileMenuOpen
            ? 'bg-white'
            : isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-beige-dark/30'
            : 'bg-transparent'
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-[1fr_auto_1fr] items-center h-[var(--nav-height)]">
          {/* Left section */}
          <div className="flex items-center">
            <button
              className="lg:hidden text-foreground hover:text-primary transition-colors p-2 -ml-2 touch-target"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>

            <div className="hidden lg:flex gap-10 items-center">
              {navLinks.slice(0, 3).map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-sm sm:text-base tracking-widest font-medium hover:text-primary transition-colors duration-300 luxury-underline"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Logo - Always Centered */}
          <div className="flex justify-center flex-shrink-0 min-w-0">
            <Link href="/" className="flex flex-col items-center group">
              <span className={`text-lg sm:text-2xl md:text-3xl font-serif tracking-[0.2em] sm:tracking-[0.3em] font-light leading-none transition-colors duration-500 ${
                isScrolled ? 'text-foreground' : 'text-white'
              } group-hover:text-primary`}>
                VIJOS
              </span>
              <span className={`text-[6px] sm:text-[8px] md:text-[10px] tracking-[0.4em] sm:tracking-[0.6em] mt-1 sm:mt-2 font-medium transition-colors duration-500 ${
                isScrolled ? 'text-primary-dark' : 'text-white/70'
              } hidden sm:block`}>
                Handcrafted Luxury
              </span>
            </Link>
          </div>

          {/* Right section */}
          <div className="flex gap-4 md:gap-8 items-center justify-end">
            <div className="hidden lg:flex gap-10 items-center mr-4">
              {navLinks.slice(3).map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm sm:text-base tracking-widest font-medium hover:text-primary transition-colors duration-300 luxury-underline ${
                    !isScrolled ? 'text-white' : ''
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="flex gap-3 sm:gap-4 md:gap-5 items-center">
              {/* Search */}
              {isSearchOpen ? (
                <div ref={searchRef} className="relative">
                  <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 border-b border-primary py-1 animate-in fade-in slide-in-from-right duration-300">
                    <input
                      type="text"
                      placeholder="Search gems..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent text-xs sm:text-sm tracking-widest outline-none border-none w-28 sm:w-48 placeholder-gray-400 font-light uppercase"
                      autoFocus
                    />
                    <button type="submit" className="text-foreground hover:text-primary transition-colors p-1" aria-label="Submit search">
                      <Search size={16} strokeWidth={1.5} />
                    </button>
                    <button type="button" onClick={() => { setIsSearchOpen(false); setSearchQuery(''); setShowSearchResults(false); }} className="text-gray-400 hover:text-primary transition-colors p-1" aria-label="Close search">
                      <X size={16} />
                    </button>
                  </form>

                  {/* Search Suggestions */}
                  <AnimatePresence>
                    {showSearchResults && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full mt-2 right-0 w-80 bg-white rounded-2xl shadow-2xl border border-beige-dark overflow-hidden z-50"
                      >
                        {searchResults.map((item: any) => (
                          <Link
                            key={item.id}
                            href={`/product/${item.id}`}
                            onClick={() => { setIsSearchOpen(false); setSearchQuery(''); setShowSearchResults(false); }}
                            className="flex items-center gap-4 p-4 hover:bg-beige/50 transition-colors border-b border-beige-dark/30 last:border-0"
                          >
                            <div className="w-14 h-16 rounded-lg overflow-hidden bg-beige flex-shrink-0">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold truncate">{item.name}</p>
                              <p className="text-[10px] text-gray-400">{item.category}</p>
                              <p className="text-xs text-primary font-bold mt-0.5">
                                ₹{Number(item.price).toLocaleString('en-IN')}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className={`hover:text-primary transition-colors p-1.5 touch-target flex items-center justify-center ${
                    !isScrolled ? 'text-white' : 'text-foreground'
                  }`}
                  aria-label="Open search"
                >
                  <Search size={20} strokeWidth={1.5} />
                </button>
              )}

              <Link href="/wishlist" className={`hover:text-primary transition-colors p-1.5 touch-target hidden sm:flex items-center justify-center ${
                !isScrolled ? 'text-white' : 'text-foreground'
              }`} aria-label="Wishlist">
                <Heart size={20} strokeWidth={1.5} />
              </Link>

              <Link href="/account" className={`hover:text-primary transition-colors p-1.5 touch-target hidden sm:flex items-center justify-center ${
                !isScrolled ? 'text-white' : 'text-foreground'
              }`} aria-label="My account">
                <User size={20} strokeWidth={1.5} />
              </Link>

              <button
                onClick={() => setIsCartOpen(true)}
                className={`hover:text-primary transition-colors relative p-1.5 touch-target flex items-center justify-center ${
                  !isScrolled ? 'text-white' : 'text-foreground'
                }`}
                aria-label="Open cart"
              >
                <ShoppingBag size={20} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow-md">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence mode="wait">
        {isMobileMenuOpen && (
          <div className="lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/90 z-[10002] h-[100dvh] w-full"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 150 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-white z-[10003] flex flex-col shadow-2xl h-[100dvh]"
            >
              <div className="flex justify-between items-center p-6 border-b border-beige-dark/50 bg-white relative z-10">
                <span className="text-2xl font-serif tracking-widest italic">VIJOS</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-foreground hover:text-primary transition-colors touch-target"
                  aria-label="Close menu"
                >
                  <X size={28} strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-1 flex flex-col gap-1 p-6 overflow-y-auto bg-white relative z-10 custom-scrollbar">
                <form onSubmit={handleSearchSubmit} className="mb-6">
                  <div className="flex items-center gap-2 border border-beige-dark p-3 bg-beige/10 rounded-xl">
                    <input
                      type="text"
                      placeholder="Search collection..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent text-sm tracking-widest outline-none border-none flex-1 placeholder-gray-400 font-light"
                    />
                    <button type="submit" className="text-foreground hover:text-primary transition-colors p-1" aria-label="Search">
                      <Search size={18} strokeWidth={1.5} />
                    </button>
                  </div>
                </form>

                <p className="text-[10px] tracking-[0.3em] text-primary font-bold mb-4 opacity-60 uppercase">Collections</p>
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + index * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-4 text-lg sm:text-xl font-serif tracking-widest text-slate-900 hover:text-primary transition-colors border-b border-slate-100 last:border-0"
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
                <Link
                  href="/wishlist"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block py-4 text-lg sm:text-xl font-serif tracking-widest text-slate-900 hover:text-primary transition-colors border-b border-slate-100"
                >
                  Wishlist
                </Link>
                <Link
                  href="/account"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block py-4 text-lg sm:text-xl font-serif tracking-widest text-slate-900 hover:text-primary transition-colors border-b border-slate-100"
                >
                  My Account
                </Link>
              </div>

              <div className="p-6 space-y-6 bg-slate-50 relative z-10 border-t border-beige-dark/30">
                <div className="space-y-1">
                  <p className="text-xs tracking-widest text-primary font-bold">Vijos House</p>
                  <p className="text-xs tracking-widest text-slate-400 font-medium">Refined Luxury Since 1998</p>
                </div>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full bg-slate-900 text-white py-4 text-xs tracking-[0.3em] font-bold hover:bg-primary transition-colors rounded-lg shadow-lg active:scale-[0.98] transition-transform"
                >
                  View Shopping Bag ({cartCount})
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
