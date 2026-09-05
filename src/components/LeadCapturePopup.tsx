"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';

const LeadCapturePopup = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const hasSeenPopup = localStorage.getItem('vijos_popup_seen');
      if (!hasSeenPopup) {
        setIsOpen(true);
      }
    }, 5000); // Show after 5 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('vijos_popup_seen', 'true');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 h-full z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white max-w-lg w-full flex flex-col overflow-hidden shadow-2xl relative max-h-[90dvh] overflow-y-auto sm:rounded-none"
          >
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 text-gray-400 hover:text-foreground"
            >
              <X size={24} strokeWidth={1} />
            </button>

            {/* Left Side - Image */}
            <div className="w-full h-[200px] relative">
              <img 
                src="https://images.unsplash.com/photo-1515562141207-7a88fb0ce33e?q=80&w=2070&auto=format&fit=crop" 
                alt="Luxury Jewellery"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-primary/10" />
            </div>

            {/* Right Side - Content */}
            <div className="w-full p-6 sm:p-8 flex flex-col justify-center items-center text-center">
              <Sparkles className="text-primary mb-4 sm:mb-6" size={32} strokeWidth={1} />
              <h3 className="text-sm tracking-[0.4em] text-primary mb-3 sm:mb-4">Privilege Club</h3>
              <h2 className="text-2xl sm:text-3xl font-serif tracking-widest mb-4 sm:mb-6">UNVEIL THE EXTRAORDINARY</h2>
              <p className="text-sm font-light text-gray-500 mb-8 leading-relaxed">
                Join our exclusive circle and receive a special curated welcome gift on your first purchase above ₹1,00,000.
              </p>
              
              <div className="w-full space-y-4">
                <input 
                  type="email" 
                  placeholder="YOUR EMAIL ADDRESS" 
                  className="w-full bg-transparent border-b border-gray-300 focus:border-primary outline-none py-3 px-1 text-sm tracking-widest transition-colors"
                />
                <button 
                  onClick={handleClose}
                  className="w-full bg-foreground text-white py-4 text-xs tracking-widest hover:bg-primary transition-all duration-300 shadow-lg"
                >
                  Join Now
                </button>
              </div>
              <p className="text-[10px] text-gray-400 tracking-widest mt-6">
                No spam, only excellence. Unsubscribe anytime.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LeadCapturePopup;
