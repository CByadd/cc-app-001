"use client";

import React, { useState, useEffect } from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import { Phone, Mail, MapPin, Clock, MessageSquare } from 'lucide-react';
import {
  DEFAULT_WEBSITE_SETTINGS, buildWhatsappUrl,
} from '@/types/websiteSettings';

export default function ContactPage() {
  const [settings, setSettings] = useState({
    contactEmail: "contact@vijoscreations.com",
    contactPhone: "+91 98765 43210",
    address: "123 Luxury Lane, Heritage District, Jaipur, India 302001",
    whatsappNumber: DEFAULT_WEBSITE_SETTINGS.whatsappNumber,
    whatsappEnabled: DEFAULT_WEBSITE_SETTINGS.whatsappEnabled,
    openingHours: "Mon - Sat: 11:00 AM - 8:30 PM"
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/website-settings', { cache: 'no-store' });
        const json = await res.json();
        if (active && res.ok && json.success) {
          const { phone, email, address, whatsappNumber, whatsappEnabled } = json.data;
          setSettings(prev => ({
            ...prev,
            ...(phone && { contactPhone: phone }),
            ...(email && { contactEmail: email }),
            ...(address && { address }),
            ...(whatsappNumber !== undefined && { whatsappNumber }),
            ...(whatsappEnabled !== undefined && { whatsappEnabled }),
          }));
        }
      } catch (e) {}
    };
    load();
    return () => { active = false; };
  }, []);

  const whatsappUrl = settings.whatsappEnabled
    ? buildWhatsappUrl(settings.whatsappNumber, DEFAULT_WEBSITE_SETTINGS.whatsappMessage)
    : null;

  return (
    <main className="relative min-h-screen page-top">
      <Navbar />
      
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="text-center mb-10 sm:mb-16 space-y-4 sm:space-y-6">
          <h2 className="text-sm tracking-[0.4em] text-primary">Get in Touch</h2>
          <h1 className="page-heading">CONTACT US</h1>
          <p className="text-gray-500 font-light max-w-xl mx-auto tracking-widest text-xs">
            Let's begin your journey to find the perfect ornament.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 mb-16 sm:mb-24">
          {/* Form */}
          <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark shadow-xl">
            <h3 className="text-2xl font-serif tracking-widest mb-8">Send an Enquiry</h3>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input 
                  type="text" 
                  placeholder="FULL NAME" 
                  className="w-full bg-transparent border-b border-gray-300 focus:border-primary outline-none py-3 text-sm tracking-widest transition-colors"
                />
                <input 
                  type="email" 
                  placeholder="EMAIL ADDRESS" 
                  className="w-full bg-transparent border-b border-gray-300 focus:border-primary outline-none py-3 text-sm tracking-widest transition-colors"
                />
              </div>
              <input 
                type="text" 
                placeholder="PHONE NUMBER" 
                className="w-full bg-transparent border-b border-gray-300 focus:border-primary outline-none py-3 text-sm tracking-widest transition-colors"
              />
              <select className="w-full bg-transparent border-b border-gray-300 focus:border-primary outline-none py-3 text-sm tracking-widest text-gray-400">
                <option>SELECT INTEREST</option>
                <option>BRIDAL JEWELLERY</option>
                <option>CUSTOM DESIGN</option>
                <option>DIAMOND COLLECTION</option>
                <option>OTHER</option>
              </select>
              <textarea 
                placeholder="YOUR MESSAGE" 
                rows={4}
                className="w-full bg-transparent border-b border-gray-300 focus:border-primary outline-none py-3 text-sm tracking-widest transition-colors resize-none"
              ></textarea>
              <button className="w-full bg-foreground text-white py-5 text-xs tracking-[0.3em] hover:bg-primary transition-all duration-500 mt-4 shadow-lg">
                Submit Enquiry
              </button>
            </form>
          </div>

          {/* Info & Map */}
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-primary">
                  <Phone size={20} strokeWidth={1} />
                  <h4 className="text-xs tracking-widest font-semibold">Call Us</h4>
                </div>
                <p className="text-sm font-light text-gray-600">{settings.contactPhone}</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-primary">
                  <Mail size={20} strokeWidth={1} />
                  <h4 className="text-xs tracking-widest font-semibold">Email Us</h4>
                </div>
                <p className="text-sm font-light text-gray-600">{settings.contactEmail}</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-primary">
                  <Clock size={20} strokeWidth={1} />
                  <h4 className="text-xs tracking-widest font-semibold">Opening Hours</h4>
                </div>
                <p className="text-sm font-light text-gray-600">{settings.openingHours}</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-primary">
                  <MessageSquare size={20} strokeWidth={1} />
                  <h4 className="text-xs tracking-widest font-semibold">Concierge</h4>
                </div>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-light text-primary font-medium cursor-pointer flex items-center gap-2"
                  >
                    Chat on WhatsApp <span className="text-lg">→</span>
                  </a>
                ) : (
                  <p className="text-sm font-light text-gray-600">Currently unavailable</p>
                )}
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="w-full h-[300px] bg-beige-dark relative overflow-hidden grayscale contrast-125">
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-xs tracking-[0.5em] text-gray-400 font-bold">Map Embed Location</p>
              </div>
              <img 
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2074&auto=format&fit=crop" 
                alt="Map Background" 
                className="w-full h-full object-cover opacity-30"
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <MapPin size={48} className="text-primary" strokeWidth={1} />
              </div>
            </div>
            <div className="bg-beige-light p-6">
              <h4 className="text-xs tracking-widest font-semibold mb-2">Flagship Boutique</h4>
              <p className="text-xs font-light text-gray-500 leading-relaxed tracking-widest">
                {settings.address}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}

