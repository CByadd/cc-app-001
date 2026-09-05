"use client";

import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

interface ProductFiltersProps {
  activeCategory: string;
}

const categories = ["All", "Necklace", "Bracelets", "Earring", "Pyramid"];

const ProductFilters = ({ activeCategory }: ProductFiltersProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParam = searchParams.get('search') || '';
  const [localSearch, setLocalSearch] = useState(searchParam);

  useEffect(() => {
    setLocalSearch(searchParam);
  }, [searchParam]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (localSearch.trim()) {
      params.set('search', localSearch.trim());
    } else {
      params.delete('search');
    }
    // Maintain category if selected, except reset if search triggers
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center bg-beige-light p-4 sm:p-6 gap-4 md:gap-6 sticky top-[68px] sm:top-20 z-30 mb-8 sm:mb-12">
      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96 group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-primary transition-colors" size={18} />
        <input 
          type="text" 
          placeholder="SEARCH PRODUCTS..." 
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="w-full bg-white border border-beige-dark outline-none py-3 pl-12 pr-4 text-xs tracking-widest focus:border-primary transition-colors shadow-sm uppercase font-light"
        />
      </form>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-start sm:justify-center gap-x-3 gap-y-2 md:gap-8 overflow-x-auto pb-1 md:pb-0 scrollbar-hide w-full md:w-auto">
        {categories.map((cat) => {
          // Keep search param while changing category
          const params = new URLSearchParams(searchParams.toString());
          if (cat === "All") {
            params.delete('category');
          } else {
            params.set('category', cat);
          }
          return (
            <Link 
              key={cat}
              href={`/shop?${params.toString()}`}
              className={`text-[10px] tracking-[0.3em] font-medium hover:text-primary transition-colors py-2 px-1 border-b transition-all duration-300 ${
                activeCategory === cat ? "border-primary text-primary" : "border-transparent text-gray-500"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      {/* Filter Button */}
      <button className="flex items-center gap-2 text-xs tracking-widest font-medium hover:text-primary transition-colors shrink-0">
        <SlidersHorizontal size={16} /> Filters
      </button>
    </div>
  );
};

export default ProductFilters;

