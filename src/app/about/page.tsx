"use client";

import React, { useState, useEffect } from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from 'next/image';

export default function AboutPage() {
  const [content, setContent] = useState({
    title: "A JOURNEY OF RADIANCE",
    subtitle: "Our Legacy",
    quote: "For three generations, Vijos Creations has been more than just a jewellery house; it has been a keeper of traditions and a pioneer of modern craftsmanship.",
    description: "Founded in 1998, our brand was built on the philosophy that every piece of jewellery should be a legacy in itself. We specialize in natural stones, high-grade diamonds, and handcrafted primary that speaks the language of luxury and heritage."
  });

  useEffect(() => {
    const savedContent = localStorage.getItem('vijos_content');
    if (savedContent) {
      const parsed = JSON.parse(savedContent);
      if (parsed.about) setContent(parsed.about);
    }
  }, []);
  return (
    <main className="relative min-h-screen page-top">
      <Navbar />
      
      {/* Hero Section */}
      <section className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 mb-16 sm:mb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
          <div className="space-y-6 sm:space-y-8">
            <h2 className="text-sm tracking-[0.4em] text-primary">{content.subtitle}</h2>
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-serif tracking-wide sm:tracking-widest leading-tight">
              {content.title}
            </h1>
            <p className="text-base sm:text-lg font-light text-gray-600 leading-relaxed italic border-l-2 border-primary pl-4 sm:pl-8">
              &quot;{content.quote}&quot;
            </p>
            <p className="text-gray-600 font-light leading-relaxed">
              {content.description}
            </p>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=2070&auto=format&fit=crop" 
              alt="Artisan at work" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="bg-beige section-padding mb-16 sm:mb-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8 mb-10 sm:mb-16">
            <h3 className="text-sm tracking-[0.4em] text-primary">Craftsmanship</h3>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-widest">THE HANDS BEHIND THE ART</h2>
            <p className="text-gray-500 font-light leading-loose tracking-widest text-xs">
              Every curve, every setting, and every polish is handled by master artisans who have spent decades perfecting their craft.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                title: "ETHICAL SOURCING", 
                desc: "We work directly with mines to ensure every stone is ethically sourced and of the highest natural quality.",
                img: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=2075&auto=format&fit=crop"
              },
              { 
                title: "HAND-FORGED GOLD", 
                desc: "Our primary is hand-forged using traditional techniques that ensure strength, purity, and a unique hand-finished texture.",
                img: "https://images.unsplash.com/photo-1615655114865-4cc1bda5901e?q=80&w=2074&auto=format&fit=crop"
              },
              { 
                title: "TIMELESS DESIGN", 
                desc: "We balance historical motifs with contemporary silhouettes to create pieces that never go out of style.",
                img: "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=2024&auto=format&fit=crop"
              }
            ].map((item, i) => (
              <div key={i} className="space-y-6 group">
                <div className="aspect-square overflow-hidden mb-6">
                  <img src={item.img} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
                <h4 className="text-xl font-serif tracking-widest text-center">{item.title}</h4>
                <p className="text-sm font-light text-gray-500 text-center leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision */}
      <section className="container mx-auto px-4 sm:px-6 section-padding text-center">
        <div className="max-w-3xl mx-auto space-y-8 sm:space-y-12">
          <div className="flex justify-center mb-6 sm:mb-8">
            <span className="w-[1px] h-16 sm:h-20 bg-primary"></span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-serif tracking-[0.1em] sm:tracking-[0.2em] italic">&quot;Luxury is not about price; it&apos;s about the heritage we carry forward.&quot;</h2>
          <p className="text-sm tracking-[0.4em] text-primary-dark font-semibold">— Vijos Creations Founders</p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
