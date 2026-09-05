"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import defaultProducts from "@/data/products.json";

const FeaturedProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [content, setContent] = useState({
    title: "FEATURED PIECES",
    subtitle: "Latest Additions"
  });

  useEffect(() => {
    // Load products from localStorage or use defaults
    const savedProducts = localStorage.getItem('vijos_products');
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {
        setProducts(defaultProducts);
      }
    } else {
      setProducts(defaultProducts);
    }

    // Load content dynamically
    const savedContent = localStorage.getItem('vijos_content');
    if (savedContent) {
      try {
        const parsed = JSON.parse(savedContent);
        if (parsed.featured) setContent(parsed.featured);
      } catch (e) {}
    }
  }, []);

  // Take up to 5 products for the grid
  const displayProducts = products.slice(0, 5).map((product, index) => ({
    name: product.name,
    image: product.image,
    href: `/product/${product.id}`,
    // Match the masonry grid classes from the original FeaturedCategories
    gridArea: index === 0 ? 'lg:col-span-2 lg:row-span-2' : index === 3 ? 'lg:col-span-2' : ''
  }));

  if (displayProducts.length === 0) return null;

  return (
    <section className="section-padding bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-12 gap-4 sm:gap-6">
          <div className="max-w-2xl">
            <h2 className="text-sm tracking-[0.4em] text-primary mb-3 sm:mb-4">{content.subtitle}</h2>
            <h3 className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-wide">{content.title}</h3>
          </div>
          <Link href="/shop" className="text-sm tracking-widest font-medium flex items-center gap-2 hover:text-primary transition-colors group">
            View Catalog <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-[220px] sm:auto-rows-[260px] md:auto-rows-[300px] lg:auto-rows-[380px] gap-4 sm:gap-6">
          {displayProducts.map((product, index) => (
            <motion.div
              key={`${product.name}-${index}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.8 }}
              className={`relative overflow-hidden group ${product.gridArea}`}
            >
              <Link href={product.href} className="block w-full h-full">
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110"
                  style={{ backgroundImage: `url(${product.image})` }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all duration-500" />
                <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8">
                  <h4 className="text-lg sm:text-2xl font-serif text-white tracking-widest transform transition-transform group-hover:-translate-y-2">
                    {product.name}
                  </h4>
                  <div className="h-[1px] w-0 bg-primary transition-all duration-500 group-hover:w-20" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
