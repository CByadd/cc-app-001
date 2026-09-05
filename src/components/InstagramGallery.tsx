"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';


const InstagramGallery = () => {
  return (
    <section className="relative overflow-hidden bg-[#1C2A43] section-padding">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-primary/8 rounded-full blur-[80px]" />
        <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-primary/5 rounded-full blur-[60px]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl mx-auto text-center space-y-8"
        >
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, type: "spring", stiffness: 150, damping: 15 }}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 border border-white/15">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </div>
          </motion.div>

          {/* Heading */}
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-widest text-white">
              Follow Our Journey
            </h2>
            <p className="text-sm sm:text-base text-white/50 font-light leading-relaxed max-w-lg mx-auto tracking-wide">
              Stay connected with Vijos Creations for our latest jewellery collections, behind-the-scenes craftsmanship, exclusive launches, and daily inspiration.
            </p>
          </div>

          {/* Handle */}
          <div className="space-y-2">
            <Link
              href="https://www.instagram.com/vijoscreations/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xl sm:text-2xl font-serif text-primary hover:text-primary-dark transition-colors tracking-widest italic"
            >
              @vijoscreations
            </Link>
          </div>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <Link
              href="https://www.instagram.com/vijoscreations/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 bg-primary hover:bg-primary-dark text-white px-8 sm:px-10 py-4 text-xs sm:text-sm tracking-[0.3em] font-bold transition-all duration-500 min-h-[48px]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              Follow on Instagram
            </Link>
          </motion.div>

          {/* Decorative line */}
          <div className="pt-4">
            <div className="w-12 h-[1px] bg-primary/40 mx-auto" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default InstagramGallery;
