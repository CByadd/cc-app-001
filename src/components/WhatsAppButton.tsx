"use client";

import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  DEFAULT_WEBSITE_SETTINGS, WebsiteSettings,
  isValidWhatsappNumber, buildWhatsappUrl,
} from '@/types/websiteSettings';

const WhatsAppButton = () => {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/website-settings', { cache: 'no-store' });
        const json = await res.json();
        if (active && res.ok && json.success) {
          setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...json.data });
        }
      } catch {}
    };
    load();
    return () => { active = false; };
  }, []);

  // Hidden while loading, when disabled by the admin, or when no valid number exists.
  if (!settings || !settings.whatsappEnabled || !isValidWhatsappNumber(settings.whatsappNumber)) {
    return null;
  }

  const handleClick = () => {
    const url = buildWhatsappUrl(settings.whatsappNumber, settings.whatsappMessage);
    if (url) window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-4 sm:bottom-8 right-4 sm:right-8 z-[100] pointer-events-none">
      <motion.button
        onClick={handleClick}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="bg-[#25D366] text-white p-3.5 sm:p-4 rounded-full shadow-2xl flex items-center justify-center gap-2 hover:bg-[#128C7E] transition-all duration-300 pointer-events-auto"
        aria-label={settings.whatsappButtonText || 'Chat with us on WhatsApp'}
      >
        <MessageCircle size={24} className="sm:hidden" />
        <MessageCircle size={28} className="hidden sm:block" />
        {settings.whatsappButtonText && (
          <span className="hidden md:inline text-sm font-medium pr-1">{settings.whatsappButtonText}</span>
        )}
      </motion.button>
    </div>
  );
};

export default WhatsAppButton;
