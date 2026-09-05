"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, ChevronRight, Heart } from 'lucide-react';
import {
  DEFAULT_WEBSITE_SETTINGS, WebsiteSettings, SocialPlatform,
  sanitizeSocialUrl, telHref, mailtoHref, mapsHref,
} from '@/types/websiteSettings';

const SOCIALS: Array<{ key: SocialPlatform; urlField: keyof WebsiteSettings; enabledField: keyof WebsiteSettings; label: string }> = [
  { key: 'instagram', urlField: 'instagramUrl', enabledField: 'instagramEnabled', label: 'Instagram' },
  { key: 'facebook', urlField: 'facebookUrl', enabledField: 'facebookEnabled', label: 'Facebook' },
  { key: 'twitter', urlField: 'twitterUrl', enabledField: 'twitterEnabled', label: 'Twitter' },
  { key: 'youtube', urlField: 'youtubeUrl', enabledField: 'youtubeEnabled', label: 'YouTube' },
];

const SocialSvg = ({ platform }: { platform: SocialPlatform }) => {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none' as const, stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (platform) {
    case 'instagram':
      return <svg {...common}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
    case 'facebook':
      return <svg {...common}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
    case 'twitter':
      return <svg {...common}><path d="M4 4l11.733 16h4.267l-11.733 -16zM4 20l6.768 -6.768M17.353 4l-5.132 7.052"/></svg>;
    case 'youtube':
      return <svg {...common}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>;
  }
};

const Footer = () => {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/website-settings', { cache: 'no-store' });
        const json = await res.json();
        if (active && res.ok && json.success) {
          setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...json.data });
        }
      } catch (e) {}
    };
    load();
    return () => { active = false; };
  }, []);

  const sections = [
    {
      title: "About",
      links: [
        { name: "Our Story", href: "/about" },
        { name: "Craftsmanship", href: "/about#craftsmanship" },
        { name: "Journal", href: "/blog" },
        { name: "Careers", href: "#" },
        { name: "Press", href: "#" },
      ],
    },
    {
      title: "Collections",
      links: [
        { name: "Necklaces", href: "/shop?category=Necklace" },
        { name: "Earrings", href: "/shop?category=Earring" },
        { name: "Bracelets", href: "/shop?category=Bracelets" },
        { name: "Rings", href: "/shop?category=Rings" },
        { name: "Bridal", href: "/shop?category=Bridal" },
      ],
    },
    {
      title: "Customer Service",
      links: [
        { name: "Contact Us", href: "/contact" },
        { name: "Shipping Info", href: "#" },
        { name: "Returns & Exchanges", href: "#" },
        { name: "Track Order", href: "/track-order" },
        { name: "FAQ", href: "#" },
      ],
    },
    {
      title: "Quick Links",
      links: [
        { name: "My Account", href: "/account" },
        { name: "Wishlist", href: "/wishlist" },
        { name: "Size Guide", href: "#" },
        { name: "Gift Cards", href: "#" },
        { name: "Privacy Policy", href: "#" },
      ],
    },
  ];

  const visibleSocials = SOCIALS.filter(
    (s) => settings[s.enabledField] && sanitizeSocialUrl(settings[s.urlField] as string)
  );

  return (
    <footer className="bg-[#1C2A43] text-white/80 mt-16 sm:mt-24">
      {/* Main Footer */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand Section - 2 columns */}
          <div className="sm:col-span-2 space-y-6">
            <Link href="/" className="flex flex-col">
              <span className="text-3xl sm:text-4xl font-serif tracking-[0.2em] font-medium text-white leading-none">
                {settings.brandName}
              </span>
              {settings.tagline && (
                <span className="text-xs sm:text-sm tracking-[0.4em] text-primary mt-1 font-medium">
                  {settings.tagline}
                </span>
              )}
            </Link>
            <p className="text-sm text-white/60 leading-relaxed max-w-sm">
              {settings.footerDescription}
            </p>

            {/* Social Icons */}
            {visibleSocials.length > 0 && (
              <div className="flex gap-3">
                {visibleSocials.map((s) => (
                  <Link
                    key={s.key}
                    href={sanitizeSocialUrl(settings[s.urlField] as string) || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-primary flex items-center justify-center transition-all duration-300 hover:scale-110"
                    aria-label={s.label}
                  >
                    <SocialSvg platform={s.key} />
                  </Link>
                ))}
              </div>
            )}

            {/* Contact */}
            <div className="space-y-3 pt-2">
              {settings.phone && (
                <div className="flex items-center gap-3 text-sm text-white/60">
                  <Phone size={14} className="text-primary shrink-0" />
                  <a href={telHref(settings.phone)} className="hover:text-primary transition-colors">{settings.phone}</a>
                </div>
              )}
              {settings.email && (
                <div className="flex items-center gap-3 text-sm text-white/60">
                  <Mail size={14} className="text-primary shrink-0" />
                  <a href={mailtoHref(settings.email)} className="hover:text-primary transition-colors">{settings.email}</a>
                </div>
              )}
              {settings.address && (
                <div className="flex items-start gap-3 text-sm text-white/60">
                  <MapPin size={14} className="text-primary shrink-0 mt-1" />
                  <a
                    href={mapsHref(settings.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    {settings.address}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Link Sections */}
          {sections.map((section) => (
            <div key={section.title} className="space-y-5">
              <h4 className="text-xs sm:text-sm tracking-widest font-bold text-primary uppercase">{section.title}</h4>
              <ul className="flex flex-col gap-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/60 hover:text-primary transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <ChevronRight size={10} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-primary" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="border-t border-white/10 mt-12 sm:mt-16 pt-12 sm:pt-16">
          <div className="max-w-xl mx-auto text-center space-y-6">
            <h3 className="text-2xl sm:text-3xl font-serif tracking-widest text-white">Join the Inner Circle</h3>
            <p className="text-sm text-white/50 tracking-wide">
              Subscribe for exclusive access to new collections, private sales, and jewellery care tips.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="YOUR EMAIL ADDRESS"
                className="flex-1 bg-white/10 border border-white/20 focus:border-primary outline-none py-3.5 px-5 text-sm tracking-widest text-white placeholder-white/40 rounded-lg transition-colors min-h-[48px]"
              />
              <button
                type="submit"
                className="bg-primary text-white py-3.5 px-8 text-sm tracking-widest font-bold hover:bg-primary-dark transition-all duration-300 rounded-lg min-h-[48px] whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="border-t border-white/10 mt-12 pt-8">
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            <span className="text-[10px] sm:text-xs text-white/40 tracking-widest">Secure Payment</span>
            <span className="text-sm sm:text-base font-bold text-white/60 font-serif">VISA</span>
            <span className="text-sm sm:text-base font-bold text-white/60 font-serif">Mastercard</span>
            <span className="text-sm sm:text-base font-bold text-white/60 font-serif">UPI</span>
            <span className="text-sm sm:text-base font-bold text-white/60 font-serif">Net Banking</span>
            <span className="text-sm sm:text-base font-bold text-white/60 font-serif">EMI</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs sm:text-sm text-white/40">
          <p className="flex items-center gap-1">
            © 2024 Vijos Creations. Made with <Heart size={12} className="text-primary" /> in Jaipur.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            {visibleSocials.some((s) => s.key === 'instagram') && (
              <Link href={sanitizeSocialUrl(settings.instagramUrl) || '#'} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors flex items-center gap-1.5 font-medium">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg> Follow us on Instagram
              </Link>
            )}
            <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-primary transition-colors">Shipping & Returns</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
