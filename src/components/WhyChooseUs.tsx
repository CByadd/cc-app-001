"use client";

import React, { useState, useEffect } from 'react';
import { Award, ShieldCheck, PenTool, Truck } from 'lucide-react';
import { motion } from 'framer-motion';

const defaultFeatures = [
  {
    title: 'Certified Products',
    description: 'Every piece is BIS Hallmarked and diamond certified by IGI or GIA.'
  },
  {
    title: 'Custom Designs',
    description: 'Collaborate with our master craftsmen to bring your unique vision to life.'
  },
  {
    title: 'Trusted Brand',
    description: 'Over 25 years of excellence in crafting high-end premium jewellery.'
  },
  {
    title: 'Insured Delivery',
    description: 'Secure, fast, and fully insured shipping to your doorstep worldwide.'
  }
];

const ICONS = [
  <Award className="text-primary" size={32} strokeWidth={1} key="award" />,
  <PenTool className="text-primary" size={32} strokeWidth={1} key="pentool" />,
  <ShieldCheck className="text-primary" size={32} strokeWidth={1} key="shield" />,
  <Truck className="text-primary" size={32} strokeWidth={1} key="truck" />
];

export default function WhyChooseUs() {
  const [content, setContent] = useState({
    title: "THE VIJOS PROMISE",
    subtitle: "Commitment",
    features: defaultFeatures
  });

  useEffect(() => {
    const saved = localStorage.getItem('vijos_content');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.promise) setContent(parsed.promise);
      } catch (e) {}
    }
  }, []);

  return (
    <section className="section-padding bg-beige">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16 space-y-4">
          <h2 className="text-xs sm:text-sm tracking-[0.4em] text-primary uppercase font-semibold">{content.subtitle}</h2>
          <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-wide text-foreground">{content.title}</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 md:gap-10">
          {(content.features || defaultFeatures).map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              className="group p-8 sm:p-10 bg-white border border-beige-dark hover:shadow-2xl transition-all duration-500 text-center rounded-2xl"
            >
              <div className="mb-6 flex justify-center group-hover:scale-110 transition-transform duration-500">
                {ICONS[index] || ICONS[0]}
              </div>
              <h4 className="text-lg sm:text-xl font-serif tracking-widest mb-4">{feature.title}</h4>
              <p className="text-sm sm:text-base font-light text-gray-500 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
