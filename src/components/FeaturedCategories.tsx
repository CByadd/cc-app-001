"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const categories = [
  {
    name: 'Necklace',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1887&auto=format&fit=crop',
    href: '/shop?category=Necklace',
    gridArea: 'lg:col-span-2 lg:row-span-2'
  },
  {
    name: 'Bracelets',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=2070&auto=format&fit=crop',
    href: '/shop?category=Bracelets',
    gridArea: ''
  },
  {
    name: 'Earring',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1887&auto=format&fit=crop',
    href: '/shop?category=Earring',
    gridArea: ''
  },
  {
    name: 'All Collections',
    image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=2024&auto=format&fit=crop',
    href: '/shop',
    gridArea: ''
  },
];

const FeaturedCategories = () => {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-sm tracking-[0.4em] text-primary mb-4">Discovery</h2>
            <h3 className="text-4xl md:text-5xl font-serif tracking-wide">CURATED COLLECTIONS</h3>
          </div>
          <Link href="/shop" className="text-sm tracking-widest font-medium flex items-center gap-2 hover:text-primary transition-colors group">
            Shop All <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-[300px] gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.8 }}
              className={`relative overflow-hidden group ${category.gridArea}`}
            >
              <Link href={category.href} className="block w-full h-full">
                {/* Background image */}
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110"
                  style={{ backgroundImage: `url(${category.image})` }}
                />

                {/* Subtle overlay — lighter so glass pops */}
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-all duration-500" />

                {/* Glassmorphic label bar — warm cream glass matching navbar tone */}
                <div className="absolute bottom-0 left-0 right-0">
                  <div
                    style={{
                      background: 'rgba(254, 253, 249, 0.88)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      borderTop: '1px solid rgba(216, 164, 82, 0.25)',
                      boxShadow: '0 -4px 30px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,0.6)',
                    }}
                    className="flex items-center justify-between px-6 py-4 transition-all duration-500 group-hover:brightness-105"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[9px] tracking-[0.4em] text-primary/60 uppercase font-medium">Collection</span>
                      <h4 className="text-[12px] font-semibold tracking-[0.3em] text-foreground uppercase">
                        {category.name}
                      </h4>
                    </div>

                    {/* Animated gold accent + arrow */}
                    <div className="flex items-center gap-2">
                      <div className="h-[1px] w-0 bg-primary transition-all duration-500 group-hover:w-12" />
                      <div className="w-7 h-7 rounded-full border border-primary/30 flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-400 bg-primary/10">
                        <ArrowRight size={12} className="text-primary" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedCategories;
