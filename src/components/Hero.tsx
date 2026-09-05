"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1515562141207-7a88fb0ce33e?q=80&w=2070&auto=format&fit=crop';

const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState({
    title: "Where Elegance Meets Heritage",
    subtitle: "Handcrafted jewellery for every occasion",
    cta1: "Shop Collection",
    cta2: "Book Consultation"
  });
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const savedContent = localStorage.getItem('vijos_content');
    if (savedContent) {
      try {
        const parsed = JSON.parse(savedContent);
        if (parsed.hero) setContent(parsed.hero);
      } catch {}
    }
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    const titleEl = titleRef.current;
    const subtitleEl = subtitleRef.current;
    const ctaEl = ctaRef.current;
    if (!titleEl || !subtitleEl || !ctaEl) return;

    titleEl.style.transform = 'translateY(100px)';
    titleEl.style.opacity = '0';
    subtitleEl.style.transform = 'translateY(30px)';
    subtitleEl.style.opacity = '0';
    ctaEl.style.transform = 'translateY(20px)';
    ctaEl.style.opacity = '0';

    const titleObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          titleEl.style.transition = 'transform 1.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 1.5s ease';
          titleEl.style.transform = 'translateY(0)';
          titleEl.style.opacity = '1';

          setTimeout(() => {
            subtitleEl.style.transition = 'transform 1s cubic-bezier(0.16, 1, 0.3, 1), opacity 1s ease';
            subtitleEl.style.transform = 'translateY(0)';
            subtitleEl.style.opacity = '1';
          }, 200);

          setTimeout(() => {
            ctaEl.style.transition = 'transform 1s cubic-bezier(0.16, 1, 0.3, 1), opacity 1s ease';
            ctaEl.style.transform = 'translateY(0)';
            ctaEl.style.opacity = '1';
          }, 400);

          titleObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    titleObserver.observe(titleEl);
    return () => titleObserver.disconnect();
  }, []);

  return (
    <section ref={containerRef} className="relative min-h-[100dvh] w-full overflow-hidden flex items-center justify-center">
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        <Image 
          src={imageError ? FALLBACK_IMAGE : '/images/hero_banner.png'}
          alt="Luxury Jewellery Collection by Vijos Creations"
          fill
          className="object-cover brightness-[0.85]"
          priority
          sizes="100vw"
          onError={() => setImageError(true)}
        />
        <div className="absolute inset-0 bg-black/30" />
      </motion.div>

      <div className="relative z-10 text-center text-white px-4 sm:px-6 max-w-5xl xl:max-w-7xl">
        <motion.div style={{ opacity }}>
          <p className="text-xs sm:text-sm tracking-[0.4em] font-medium mb-4 sm:mb-6 text-white/70 uppercase">
            Vijos Creations
          </p>
          <h1 
            ref={titleRef}
            className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-serif tracking-[0.03em] sm:tracking-[0.05em] mb-4 sm:mb-6 drop-shadow-2xl text-balance leading-tight"
          >
            {content.title}
          </h1>
          <p 
            ref={subtitleRef}
            className="text-sm sm:text-base md:text-lg lg:text-xl tracking-[0.15em] sm:tracking-[0.25em] font-light mb-8 sm:mb-12 max-w-2xl mx-auto px-2 text-white/80"
          >
            {content.subtitle}
          </p>
          <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-stretch sm:items-center max-w-sm sm:max-w-none mx-auto">
            <Link href="/shop" className="bg-white text-foreground px-8 sm:px-12 py-4 sm:py-5 text-xs sm:text-sm tracking-[0.25em] hover:bg-primary hover:text-white transition-all duration-500 w-full sm:w-auto sm:min-w-[220px] flex justify-center items-center font-bold min-h-[48px]">
              {content.cta1}
            </Link>
            <Link href="/contact" className="bg-transparent border border-white text-white px-8 sm:px-12 py-4 sm:py-5 text-xs sm:text-sm tracking-[0.25em] hover:bg-white hover:text-foreground transition-all duration-500 w-full sm:w-auto sm:min-w-[220px] backdrop-blur-sm flex justify-center items-center font-bold min-h-[48px]">
              {content.cta2}
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-[0.4em] text-white/60">Scroll</span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown size={20} className="text-white/60" strokeWidth={1} />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
