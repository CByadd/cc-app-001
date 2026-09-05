"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from 'next/link';
import Image from 'next/image';
import WhatsAppButton from "@/components/WhatsAppButton";
import { Heart, Minus, Plus, ShoppingBag, Star, ShieldCheck, Zap, Truck, RotateCcw, Share2, ChevronLeft, ChevronRight, X, Clock, Award, Gem, Maximize2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/ProductCard';

import products from "@/data/products.json";

const tabs = [
  { id: 'description', label: 'Description' },
  { id: 'specifications', label: 'Specifications' },
  { id: 'stone-details', label: 'Stone Details' },
  { id: 'care', label: 'Care Instructions' },
  { id: 'shipping', label: 'Shipping & Returns' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faq', label: 'FAQ' },
];

const faqItems = [
  { q: "Is this product hallmarked?", a: "Yes, all our gold products are BIS hallmarked and certified for purity." },
  { q: "Can I resize this jewellery?", a: "We offer complimentary resizing within 30 days of purchase for rings and bracelets." },
  { q: "Do you ship internationally?", a: "Yes, we ship worldwide with insured shipping and tracking. Duties may apply." },
  { q: "What is the return policy?", a: "You can return within 7 days of delivery for a full refund or exchange." },
];

const ProductDetailPage = ({ params }: { params: Promise<{ id: string }> | { id: string } }) => {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [product, setProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isZoomActive, setIsZoomActive] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isStickyBarVisible, setIsStickyBarVisible] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [productId, setProductId] = useState<string>('');
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);
  const atcRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const resolveParams = async () => {
      const resolvedParams = params instanceof Promise ? await params : params;
      setProductId(resolvedParams.id);
    };
    resolveParams();
  }, [params]);

  useEffect(() => {
    if (!productId) return;
    const savedProducts = localStorage.getItem('vijos_products');
    const catalog = savedProducts ? JSON.parse(savedProducts) : products;
    const foundProduct = catalog.find((p: any) => p.id === productId);
    const p = foundProduct || catalog[0];
    setProduct(p);
    setSelectedImage(p.image);
    setQuantity(1);
    setAddedToCart(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  useEffect(() => {
    if (!product) return;
    const savedProducts = localStorage.getItem('vijos_products');
    const catalog = savedProducts ? JSON.parse(savedProducts) : products;
    const filtered = catalog.filter((p: any) => p.id !== product.id);
    const inSameCategory = filtered.filter((p: any) => p.category === product.category);
    const items = inSameCategory.length >= 4 ? inSameCategory : [...inSameCategory, ...filtered.filter((p: any) => p.category !== product.category)];
    setRelatedProducts(items.slice(0, 8));
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const saved = localStorage.getItem('vijos_recently_viewed');
    const viewed = saved ? JSON.parse(saved) : [];
    const updated = [product.id, ...viewed.filter((id: string) => id !== product.id)].slice(0, 8);
    localStorage.setItem('vijos_recently_viewed', JSON.stringify(updated));
    const savedProducts = localStorage.getItem('vijos_products');
    const catalog = savedProducts ? JSON.parse(savedProducts) : products;
    setRecentlyViewed(
      updated.slice(1).map((id: string) => catalog.find((p: any) => p.id === id)).filter(Boolean)
    );
  }, [product]);

  useEffect(() => {
    const handleScroll = () => {
      if (atcRef.current) {
        const rect = atcRef.current.getBoundingClientRect();
        setIsStickyBarVisible(rect.bottom < 0);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (showLightbox) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showLightbox]);

  const allImages = product?.images?.length ? product.images : [product?.image].filter(Boolean);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  }, []);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setShowLightbox(true);
  };

  if (!product) {
    return (
      <main className="relative min-h-screen page-top">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
        <Footer />
      </main>
    );
  }

  const specs = [
    { label: "Main Stone", value: product.specs?.stone || "Natural Stone" },
    { label: "Metal", value: product.specs?.metal || "18K Gold" },
    { label: "Certification", value: product.specs?.certification || "Vijos Certified" },
    { label: "Weight", value: "Custom" },
    { label: "SKU", value: product.sku || "N/A" },
  ];

  return (
    <main className="relative min-h-screen page-top">
      <Navbar />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs sm:text-sm text-gray-400 mb-6 sm:mb-8">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-primary transition-colors">{product.category}</Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 mb-16 lg:mb-24">
          {/* Left: Gallery (45%) */}
          <div className="lg:col-span-5 space-y-4 lg:space-y-6">
            {/* Main Image */}
            <div
              ref={imageContainerRef}
              className="relative w-full bg-beige-light overflow-hidden img-zoom-container group"
              style={{ maxHeight: '650px', minHeight: '400px', height: '65vh' }}
              onMouseEnter={() => setIsZoomActive(true)}
              onMouseLeave={() => setIsZoomActive(false)}
              onMouseMove={handleMouseMove}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={selectedImage}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-contain p-4 sm:p-6 lg:p-8"
                  style={{
                    transform: isZoomActive
                      ? `scale(2) translate(${-(zoomPosition.x - 50) / 50 * 25}%, ${-(zoomPosition.y - 50) / 50 * 25}%)`
                      : 'scale(1) translate(0, 0)',
                    transition: isZoomActive ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out',
                  }}
                  draggable={false}
                />
              </AnimatePresence>

              {/* Zoom hint */}
              <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 size={16} className="text-gray-600" />
              </div>

              {/* Fullscreen button */}
              <button
                onClick={() => openLightbox(allImages.indexOf(selectedImage))}
                className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2.5 shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                aria-label="View fullscreen"
              >
                <Maximize2 size={18} className="text-foreground" strokeWidth={1.5} />
              </button>
            </div>

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {allImages.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-20 lg:w-24 lg:h-24 flex-shrink-0 border-2 rounded-lg overflow-hidden transition-all duration-300 ${
                      selectedImage === img
                        ? 'border-primary opacity-100 shadow-md'
                        : 'border-transparent opacity-60 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info (55%) */}
          <div className="lg:col-span-7 flex flex-col space-y-6 lg:space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-primary tracking-[0.3em] text-xs sm:text-sm font-semibold uppercase">{product.category}</span>
                {product.specs?.certification && (
                  <span className="flex items-center gap-1 text-[10px] text-gray-400 bg-beige rounded-full px-3 py-1">
                    <Award size={12} /> {product.specs.certification}
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-serif tracking-wide sm:tracking-widest leading-tight break-words">
                {product.name}
              </h1>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} fill="currentColor" className="text-primary" />
                  ))}
                </div>
                <span className="text-xs sm:text-sm text-gray-400 tracking-widest">(24 Reviews)</span>
              </div>
              <p className="text-3xl sm:text-4xl lg:text-5xl font-serif text-primary font-semibold">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(product.price)}
              </p>
            </div>

            {/* Description */}
            <p className="text-body text-gray-600 leading-relaxed border-b border-beige-dark pb-6 lg:pb-8">
              {product.description}
            </p>

            {/* Stock Status */}
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-emerald-700 font-medium">In Stock</span>
              <span className="text-gray-400">— Ready to ship</span>
            </div>

            {/* Action Buttons */}
            <div ref={atcRef} className="space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch gap-4">
                <div className="flex items-center border border-gray-200 self-start">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 sm:p-4 hover:text-primary transition-colors touch-target flex items-center justify-center"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-14 text-center text-sm sm:text-base font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 sm:p-4 hover:text-primary transition-colors touch-target flex items-center justify-center"
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 premium-button flex items-center justify-center gap-3 text-sm sm:text-base min-h-[48px]"
                >
                  {addedToCart ? (
                    <><Check size={18} /> Added to Cart</>
                  ) : (
                    <><ShoppingBag size={18} /> Add to Cart</>
                  )}
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-4 border transition-all duration-300 touch-target flex items-center justify-center ${
                    isInWishlist(product.id)
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'border-gray-200 hover:border-primary hover:text-primary'
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart size={20} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
                </button>

                <button
                  className="p-4 border border-gray-200 hover:border-primary hover:text-primary transition-all duration-300 touch-target hidden sm:flex items-center justify-center"
                  aria-label="Share product"
                >
                  <Share2 size={20} strokeWidth={1.5} />
                </button>
              </div>

              <Link
                href="/checkout"
                className="w-full border border-primary text-primary py-4 text-xs sm:text-sm tracking-widest hover:bg-primary hover:text-white transition-all duration-500 flex items-center justify-center gap-3 min-h-[48px]"
              >
                <Zap size={18} /> Buy Now — {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(product.price * quantity)}
              </Link>
            </div>

            {/* Delivery & Trust */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 py-4 sm:py-6 border-y border-beige-dark"
            >
              {[
                { icon: Truck, label: "Free Shipping", sub: "On orders above ₹5,000" },
                { icon: RotateCcw, label: "7-Day Returns", sub: "Easy exchange policy" },
                { icon: ShieldCheck, label: "Certified", sub: "IGI/GIA certified" },
                { icon: Gem, label: "Lifetime Polish", sub: "Free cleaning" },
              ].map((item) => (
                <motion.div
                  key={item.label}
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                  className="flex flex-col items-center gap-2 text-center p-3 hover:bg-beige/50 rounded-xl transition-colors"
                >
                  <item.icon size={20} className="text-primary" strokeWidth={1.5} />
                  <span className="text-[10px] sm:text-xs tracking-widest font-medium">{item.label}</span>
                  <span className="text-[8px] sm:text-[10px] text-gray-400">{item.sub}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* Secure Payment Icons */}
            <div className="flex items-center justify-center gap-4 sm:gap-6 py-2">
              <span className="text-[10px] sm:text-xs text-gray-400 tracking-widest">Secure Payment:</span>
              {['Visa', 'MC', 'UPI', 'Net', 'EMI'].map((p) => (
                <span key={p} className="text-[9px] sm:text-[10px] bg-beige px-2 py-1 rounded font-bold tracking-wider text-gray-500">{p}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Full Tabs Section */}
        <div className="mb-16 lg:mb-24">
          <div className="flex gap-4 sm:gap-8 border-b border-beige-dark overflow-x-auto scrollbar-hide -mx-1 px-1 mb-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-4 text-xs sm:text-sm tracking-[0.15em] sm:tracking-[0.2em] font-medium transition-all relative whitespace-nowrap flex-shrink-0 min-h-[48px] ${
                  activeTab === tab.id ? "text-primary" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary" />
                )}
              </button>
            ))}
          </div>

          <div className="min-h-[200px] text-sm sm:text-base font-light text-gray-600 leading-relaxed py-4 sm:py-8">
            {activeTab === 'description' && (
              <div className="max-w-3xl space-y-4">
                <p className="text-body">{product.description}</p>
                {product.benefits && (
                  <div className="mt-6 bg-beige rounded-2xl p-6 sm:p-8 space-y-4">
                    <h4 className="font-serif text-xl sm:text-2xl text-foreground">Stone Benefits</h4>
                    <p>{product.benefits}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="max-w-xl">
                <div className="space-y-0 divide-y divide-beige-dark/50">
                  {specs.map((spec) => (
                    <div key={spec.label} className="flex justify-between py-4 sm:py-5">
                      <span className="uppercase tracking-widest text-[10px] sm:text-xs font-semibold text-gray-400">{spec.label}</span>
                      <span className="text-gray-700 font-medium text-sm sm:text-base text-right">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'stone-details' && (
              <div className="max-w-3xl space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <h4 className="font-serif text-xl text-foreground">Natural Origin</h4>
                    <p className="text-sm sm:text-base">Each stone is ethically sourced from trusted mines in Colombia, South Africa, and Sri Lanka, ensuring conflict-free beauty.</p>
                  </div>
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <h4 className="font-serif text-xl text-foreground">Clarity & Cut</h4>
                    <p className="text-sm sm:text-base">Expertly cut to maximize brilliance and fire. Every stone undergoes rigorous quality assessment.</p>
                  </div>
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <h4 className="font-serif text-xl text-foreground">Color Grading</h4>
                    <p className="text-sm sm:text-base">Our stones are graded on the official color scale, ensuring rich, vibrant hues in every piece.</p>
                  </div>
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <h4 className="font-serif text-xl text-foreground">Certification</h4>
                    <p className="text-sm sm:text-base">All stones come with independent certification from IGI, GIA, or our in-house Vijos Certification Lab.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'care' && (
              <div className="max-w-3xl space-y-6">
                <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-6">
                  <div className="space-y-2">
                    <h4 className="font-serif text-xl text-foreground">Daily Care</h4>
                    <ul className="space-y-2 text-sm sm:text-base">
                      <li className="flex items-start gap-3"><Check size={16} className="text-primary shrink-0 mt-1" /> Avoid contact with perfumes, lotions, and harsh chemicals</li>
                      <li className="flex items-start gap-3"><Check size={16} className="text-primary shrink-0 mt-1" /> Remove jewellery before swimming, bathing, or exercising</li>
                      <li className="flex items-start gap-3"><Check size={16} className="text-primary shrink-0 mt-1" /> Store pieces separately in soft pouches to prevent scratches</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-serif text-xl text-foreground">Cleaning</h4>
                    <ul className="space-y-2 text-sm sm:text-base">
                      <li className="flex items-start gap-3"><Check size={16} className="text-primary shrink-0 mt-1" /> Use a soft lint-free cloth to gently polish after each wear</li>
                      <li className="flex items-start gap-3"><Check size={16} className="text-primary shrink-0 mt-1" /> For deeper cleaning, use warm water with mild soap and a soft brush</li>
                      <li className="flex items-start gap-3"><Check size={16} className="text-primary shrink-0 mt-1" /> Visit our boutique for complimentary professional cleaning anytime</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="max-w-3xl space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <Truck size={24} className="text-primary" strokeWidth={1.5} />
                    <h4 className="font-serif text-xl text-foreground">Shipping</h4>
                    <p className="text-sm sm:text-base">Free shipping on orders above ₹5,000. Orders are processed within 24 hours and delivered within 3-7 business days pan-India. International shipping takes 7-14 business days.</p>
                  </div>
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <RotateCcw size={24} className="text-primary" strokeWidth={1.5} />
                    <h4 className="font-serif text-xl text-foreground">Returns</h4>
                    <p className="text-sm sm:text-base">We accept returns within 7 days of delivery. Items must be unworn with original tags and packaging. Custom and engraved pieces are non-returnable.</p>
                  </div>
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <ShieldCheck size={24} className="text-primary" strokeWidth={1.5} />
                    <h4 className="font-serif text-xl text-foreground">Insurance</h4>
                    <p className="text-sm sm:text-base">All shipments are fully insured against loss and damage. A signature is required upon delivery for your security.</p>
                  </div>
                  <div className="bg-beige rounded-2xl p-6 sm:p-8 space-y-3">
                    <Clock size={24} className="text-primary" strokeWidth={1.5} />
                    <h4 className="font-serif text-xl text-foreground">Exchange</h4>
                    <p className="text-sm sm:text-base">Lifetime exchange available on all standard pieces. Store credit issued for the full value of returned items.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="max-w-3xl">
                <div className="flex items-center gap-6 mb-8">
                  <div className="text-center">
                    <p className="text-5xl font-serif text-primary">4.8</p>
                    <div className="flex gap-1 mt-2 justify-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill="currentColor" className="text-primary" />
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">24 Verified Reviews</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => (
                      <div key={star} className="flex items-center gap-3 text-xs">
                        <span className="w-8 text-right text-gray-500">{star}★</span>
                        <div className="flex-1 h-2 bg-beige-dark rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: star === 5 ? '70%' : star === 4 ? '20%' : '10%' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  {[
                    { name: "Priya S.", review: "Absolutely stunning piece! The craftsmanship is exceptional and the emerald has such a rich color. Worth every penny.", rating: 5 },
                    { name: "Ananya M.", review: "Bought this for my wedding and received so many compliments. The gold finish is flawless.", rating: 5 },
                    { name: "Rahul K.", review: "Great quality and fast delivery. The certification gives peace of mind. Will buy again.", rating: 4 },
                  ].map((r, i) => (
                    <div key={i} className="pb-6 border-b border-beige-dark last:border-0 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                          {r.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{r.name}</p>
                          <div className="flex gap-0.5">
                            {[...Array(r.rating)].map((_, j) => (
                              <Star key={j} size={12} fill="currentColor" className="text-primary" />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 ml-13">{r.review}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="max-w-3xl space-y-4">
                {faqItems.map((item, i) => (
                  <details key={i} className="group border border-beige-dark rounded-xl overflow-hidden">
                    <summary className="flex items-center justify-between p-4 sm:p-6 cursor-pointer hover:bg-beige/50 transition-colors text-sm sm:text-base font-medium">
                      {item.q}
                      <ChevronRight size={16} className="transform group-open:rotate-90 transition-transform text-primary shrink-0 ml-4" />
                    </summary>
                    <div className="px-4 sm:px-6 pb-4 sm:pb-6 text-sm sm:text-base text-gray-600">
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recommended For You */}
        {relatedProducts.length > 0 && (
          <div className="space-y-8 mb-16 lg:mb-24">
            <div className="text-center">
              <h2 className="text-sm tracking-[0.4em] text-primary mb-2">Discovery</h2>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif tracking-widest">Recommended For You</h3>
            </div>
            <div className="horizontal-scroll gap-4 sm:gap-6 pb-4">
              {relatedProducts.map((item, i) => (
                <div key={item.id} className="w-[220px] sm:w-[260px] lg:w-[280px] flex-shrink-0 stagger-item" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <div className="space-y-8 mb-16 lg:mb-24">
            <div className="text-center">
              <h2 className="text-sm tracking-[0.4em] text-primary mb-2">Your Journey</h2>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif tracking-widest">Recently Viewed</h3>
            </div>
            <div className="horizontal-scroll gap-4 sm:gap-6 pb-4">
              {recentlyViewed.map((item: any, i: number) => item && (
                <div key={item.id} className="w-[200px] sm:w-[240px] flex-shrink-0 stagger-item" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Frequently Bought Together */}
        {relatedProducts.length >= 2 && (
          <div className="space-y-8 mb-16 lg:mb-24">
            <div className="text-center">
              <h2 className="text-sm tracking-[0.4em] text-primary mb-2">Complete The Look</h2>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif tracking-widest">Frequently Bought Together</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.slice(0, 4).map((item: any, i: number) => (
                <div key={item.id} className="stagger-item" style={{ animationDelay: `${i * 0.08}s` }}>
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link
                href="/shop"
                className="inline-block border border-foreground text-foreground px-10 py-4 text-xs sm:text-sm tracking-[0.3em] hover:bg-foreground hover:text-white transition-all duration-500 font-medium"
              >
                View Full Collection
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile Add to Cart Bar */}
      <AnimatePresence>
        {isStickyBarVisible && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-[9999] bg-white border-t border-beige-dark shadow-2xl p-3 sm:p-4 lg:hidden"
          >
            <div className="flex items-center gap-3 max-w-2xl mx-auto">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-beige flex-shrink-0">
                <img src={selectedImage} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{product.name}</p>
                <p className="text-sm font-serif text-primary font-bold">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(product.price * quantity)}
                </p>
              </div>
              <button
                onClick={handleAddToCart}
                className="premium-button text-xs !py-3 !px-6 whitespace-nowrap flex items-center gap-2"
              >
                <ShoppingBag size={16} />
                {addedToCart ? 'Added!' : 'Add to Cart'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] bg-black/95 flex items-center justify-center"
            onClick={() => setShowLightbox(false)}
          >
            <button
              onClick={() => setShowLightbox(false)}
              className="absolute top-4 right-4 sm:top-8 sm:right-8 text-white/80 hover:text-white z-10 p-2"
              aria-label="Close lightbox"
            >
              <X size={32} strokeWidth={1.5} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
                setSelectedImage(allImages[(lightboxIndex - 1 + allImages.length) % allImages.length]);
              }}
              className="absolute left-4 sm:left-8 text-white/80 hover:text-white z-10 p-2"
              aria-label="Previous image"
            >
              <ChevronLeft size={40} strokeWidth={1.5} />
            </button>

                <motion.img
                  key={lightboxIndex}
                  src={allImages[lightboxIndex]}
                  alt={`${product.name} - View ${lightboxIndex + 1} by Vijos Creations`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-[90vw] max-h-[90vh] object-contain"
                  onClick={(e) => e.stopPropagation()}
                  draggable={false}
                />

            <button
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) => (prev + 1) % allImages.length);
                setSelectedImage(allImages[(lightboxIndex + 1) % allImages.length]);
              }}
              className="absolute right-4 sm:right-8 text-white/80 hover:text-white z-10 p-2"
              aria-label="Next image"
            >
              <ChevronRight size={40} strokeWidth={1.5} />
            </button>

            {/* Thumbnail strip in lightbox */}
            <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {allImages.map((_: string, idx: number) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(idx);
                    setSelectedImage(allImages[idx]);
                  }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === lightboxIndex ? 'bg-primary w-6' : 'bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
      <WhatsAppButton />
    </main>
  );
};

export default ProductDetailPage;
