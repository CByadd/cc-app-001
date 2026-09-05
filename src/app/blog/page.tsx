import React from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, User } from 'lucide-react';

const blogPosts = [
  {
    id: 1,
    title: "HOW TO CARE FOR YOUR NATURAL STONES",
    excerpt: "Discover the essential tips to keep your emeralds, rubies, and sapphires glowing for generations.",
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=2075&auto=format&fit=crop",
    date: "MARCH 15, 2024",
    author: "MASTER CRAFTSMAN"
  },
  {
    id: 2,
    title: "THE SYMBOLISM OF BRIDAL JEWELLERY",
    excerpt: "Exploring the deep cultural heritage and emotional significance behind every ornament in a bridal set.",
    image: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=2024&auto=format&fit=crop",
    date: "FEBRUARY 28, 2024",
    author: "VIJOS CURATOR"
  },
  {
    id: 3,
    title: "FASHION STYLING: MODERN WAYS TO WEAR TRADITIONAL GOLD",
    excerpt: "Why traditional jewellery is making a comeback in modern street style and how to pair it with your outfits.",
    image: "https://images.unsplash.com/photo-1615655114865-4cc1bda5901e?q=80&w=2074&auto=format&fit=crop",
    date: "FEBRUARY 10, 2024",
    author: "STYLE EDITOR"
  }
];

export default function BlogPage() {
  return (
    <main className="relative min-h-screen page-top">
      <Navbar />
      
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="text-center mb-10 sm:mb-16 space-y-4 sm:space-y-6">
          <h2 className="text-sm tracking-[0.4em] text-primary">The Journal</h2>
          <h1 className="page-heading">EQUESTRIAN TALES</h1>
          <p className="text-gray-500 font-light max-w-xl mx-auto tracking-widest text-xs">
            Insights into the world of fine jewellery, craftsmanship, and style.
          </p>
        </div>

        {/* Featured Post */}
        <div className="mb-16 sm:mb-24 relative overflow-hidden group border border-beige-dark">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="relative h-[240px] sm:h-[320px] lg:h-auto overflow-hidden">
              <img 
                src={blogPosts[0].image} 
                alt="Featured Post" 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute top-6 left-6 bg-primary text-white px-4 py-1 text-[10px] tracking-widest font-bold">
                Featured
              </div>
            </div>
            <div className="p-6 sm:p-12 md:p-20 flex flex-col justify-center space-y-6 sm:space-y-8 bg-beige-light">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[10px] tracking-widest text-gray-400 font-medium font-sans">
                <span className="flex items-center gap-2"><Clock size={12} /> {blogPosts[0].date}</span>
                <span className="flex items-center gap-2"><User size={12} /> {blogPosts[0].author}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif tracking-wide sm:tracking-widest leading-tight hover:text-primary transition-colors cursor-pointer">
                {blogPosts[0].title}
              </h2>
              <p className="text-gray-600 font-light leading-relaxed">
                {blogPosts[0].excerpt} Every gemstone has a soul, and every setting has a story. In this deep dive, we explore how to preserve the legacy of your most precious acquisitions...
              </p>
              <Link href="#" className="flex items-center gap-3 text-xs tracking-[0.3em] font-bold group-hover:text-primary transition-colors">
                Read Story <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-24">
          {blogPosts.slice(1).concat(blogPosts).map((post, i) => (
            <div key={i} className="group space-y-6">
              <div className="relative aspect-video overflow-hidden mb-6">
                <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-[10px] tracking-widest text-gray-400 font-medium">
                  <span>{post.date}</span>
                  <span className="w-1 h-1 bg-primary rounded-full"></span>
                  <span>{post.author}</span>
                </div>
                <h3 className="text-2xl font-serif tracking-widest hover:text-primary transition-colors cursor-pointer min-h-[4rem] flex items-center">
                  {post.title}
                </h3>
                <p className="text-sm font-light text-gray-500 leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
                <Link href="#" className="flex items-center gap-3 text-[10px] tracking-[0.3em] font-bold group/link">
                  Continue Reading <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Newsletter Box */}
        <div className="bg-foreground text-white p-8 sm:p-12 md:p-20 text-center space-y-6 sm:space-y-8 mb-16 sm:mb-24">
          <h2 className="text-sm tracking-[0.4em] text-primary">Subscribe</h2>
          <h3 className="text-2xl sm:text-3xl md:text-5xl font-serif tracking-wide sm:tracking-widest">STAY INSPIRED</h3>
          <p className="text-gray-400 font-light max-w-xl mx-auto tracking-widest text-xs">
            Receive our journal entries and exclusive collection previews directly in your inbox.
          </p>
          <div className="max-w-md mx-auto flex flex-col sm:flex-row gap-4">
            <input 
              type="email" 
              placeholder="YOUR EMAIL" 
              className="flex-1 bg-white/5 border border-white/10 outline-none py-4 px-6 text-xs tracking-widest focus:border-primary transition-colors"
            />
            <button className="bg-primary text-white px-10 py-4 text-xs tracking-widest hover:bg-white hover:text-foreground transition-all duration-500 font-bold">
              Join
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
