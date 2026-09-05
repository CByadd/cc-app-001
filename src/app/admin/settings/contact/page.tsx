"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from "@/components/AdminSidebar";
import { useAdminAuth } from '@/hooks/useAdminAuth';
import {
  Save, Loader2, AlertCircle, ShieldCheck, Store, Mail, Phone, MapPin,
  Eye, ExternalLink, MessageCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DEFAULT_WEBSITE_SETTINGS, WebsiteSettings, SocialPlatform,
  isValidPhone, isValidEmail, sanitizeSocialUrl,
  buildWhatsappUrl, isValidWhatsappNumber, normalizeWhatsappNumber,
} from '@/types/websiteSettings';

const SOCIAL_FIELDS: Array<{
  key: SocialPlatform;
  urlField: keyof WebsiteSettings;
  enabledField: keyof WebsiteSettings;
  label: string;
  placeholder: string;
}> = [
  { key: 'instagram', urlField: 'instagramUrl', enabledField: 'instagramEnabled', label: 'Instagram', placeholder: 'https://instagram.com/vijoscreations' },
  { key: 'facebook', urlField: 'facebookUrl', enabledField: 'facebookEnabled', label: 'Facebook', placeholder: 'https://facebook.com/vijoscreations' },
  { key: 'twitter', urlField: 'twitterUrl', enabledField: 'twitterEnabled', label: 'X / Twitter', placeholder: 'https://x.com/vijoscreations' },
  { key: 'youtube', urlField: 'youtubeUrl', enabledField: 'youtubeEnabled', label: 'YouTube', placeholder: 'https://youtube.com/@vijoscreations' },
];

const SocialIcon = ({ platform, size = 18 }: { platform: SocialPlatform; size?: number }) => {
  const icons: Record<SocialPlatform, React.ReactNode> = {
    instagram: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>,
    facebook: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
    twitter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4l11.733 16h4.267l-11.733 -16zM4 20l6.768 -6.768M17.353 4l-5.132 7.052"/></svg>,
    youtube: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>,
  };
  return <>{icons[platform]}</>;
};

const AdminContactSettingsPage = () => {
  const { isAuthenticated } = useAdminAuth();
  const router = useRouter();

  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/website-settings', { cache: 'no-store' });
        const json = await res.json();
        if (active && json.success) setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...json.data });
      } catch (e) {
        if (active) setErrorMessage('Could not load current settings.');
      } finally {
        if (active) setIsLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [isAuthenticated]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!settings.brandName.trim()) errors.brandName = 'Brand name is required.';
    if (settings.phone.trim() && !isValidPhone(settings.phone))
      errors.phone = 'Enter a valid phone number, e.g. +91 98765 43210.';
    if (settings.email.trim() && !isValidEmail(settings.email))
      errors.email = 'Enter a valid email address.';
    if (!settings.address.trim()) errors.address = 'Address is required.';

    // WhatsApp
    const waNumber = settings.whatsappNumber.trim();
    if (settings.whatsappEnabled && !waNumber) {
      errors.whatsappNumber = 'Please enter a valid WhatsApp number with country code.';
    } else if (waNumber && !isValidWhatsappNumber(waNumber)) {
      errors.whatsappNumber = 'Please enter a valid WhatsApp number with country code.';
    }
    if (settings.whatsappMessage.length > 500)
      errors.whatsappMessage = 'WhatsApp message must be 500 characters or less.';
    const waButtonText = settings.whatsappButtonText.trim();
    if (!waButtonText || waButtonText.length > 40)
      errors.whatsappButtonText = settings.whatsappEnabled
        ? 'Button text is required when WhatsApp is enabled.'
        : 'WhatsApp button text must be 40 characters or less.';

    for (const s of SOCIAL_FIELDS) {
      const url = (settings[s.urlField] as string).trim();
      const enabled = settings[s.enabledField] as boolean;
      if (!url && !enabled) continue;
      if (!url && enabled) {
        errors[s.urlField] = `${s.label} is enabled but no URL was provided.`;
        continue;
      }
      if (url && !sanitizeSocialUrl(url, s.key)) {
        errors[s.urlField] = `This does not look like a valid ${s.label} URL.`;
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (!validateForm()) {
      setErrorMessage('Please fix the highlighted fields before saving.');
      return;
    }

    const token = localStorage.getItem('admin_auth_token');
    setIsSaving(true);
    try {
      const res = await fetch('/api/website-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          brandName: settings.brandName.trim(),
          tagline: settings.tagline.trim(),
          footerDescription: settings.footerDescription.trim(),
          phone: settings.phone.trim(),
          email: settings.email.trim(),
          address: settings.address.trim(),
          instagramUrl: settings.instagramUrl.trim(),
          instagramEnabled: settings.instagramEnabled,
          facebookUrl: settings.facebookUrl.trim(),
          facebookEnabled: settings.facebookEnabled,
          twitterUrl: settings.twitterUrl.trim(),
          twitterEnabled: settings.twitterEnabled,
          youtubeUrl: settings.youtubeUrl.trim(),
          youtubeEnabled: settings.youtubeEnabled,
          whatsappNumber: settings.whatsappNumber.trim(),
          whatsappMessage: settings.whatsappMessage.trim(),
          whatsappButtonText: settings.whatsappButtonText.trim(),
          whatsappEnabled: settings.whatsappEnabled,
        }),
      });
      const json = await res.json();

      if (res.status === 401) {
        localStorage.removeItem('admin_auth');
        router.push('/admin/login');
        return;
      }
      if (!res.ok || !json.success) {
        if (json.errors) setFieldErrors(json.errors);
        setErrorMessage(json.error || 'Failed to save settings.');
        return;
      }
      setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...json.data });
      setFieldErrors({});
      setSuccessMessage('Contact information updated successfully.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage('Unable to reach the server. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const visibleSocials = useMemo(
    () => SOCIAL_FIELDS.filter((s) => settings[s.enabledField] && sanitizeSocialUrl(settings[s.urlField] as string)),
    [settings]
  );

  if (!isAuthenticated) return null;

  const inputError = (field: string) =>
    fieldErrors[field] ? 'border-red-400 focus:border-red-400' : '';

  return (
    <div className="flex bg-beige-light min-h-screen font-sans">
      <AdminSidebar />

      <main className="flex-1 ml-0 lg:ml-64 p-6 md:p-12">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-beige-dark pb-8 gap-6 mt-20 md:mt-0">
            <div className="space-y-2">
              <h1 className="text-4xl font-serif tracking-widest">Contact &amp; Social Media</h1>
              <p className="text-[10px] text-gray-400 tracking-widest font-bold">WEBSITE SETTINGS &middot; EDIT YOUR PUBLIC FOOTER INFORMATION</p>
            </div>
            <AnimatePresence>
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-primary text-[10px] tracking-widest font-bold"
                >
                  <ShieldCheck size={16} /> {successMessage}
                </motion.div>
              )}
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-red-500 text-[10px] tracking-widest font-bold"
                >
                  <AlertCircle size={16} /> {errorMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 size={28} className="animate-spin text-primary" />
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-12">
              {/* Brand / Footer Content */}
              <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
                <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
                  <Store size={20} strokeWidth={1.5} />
                  <h3 className="text-xs tracking-[0.3em] font-bold">WEBSITE CONTACT INFORMATION</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Brand Name *</label>
                    <input
                      type="text"
                      value={settings.brandName}
                      onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                      maxLength={60}
                      className={`premium-input ${inputError('brandName')}`}
                      required
                    />
                    {fieldErrors.brandName && (
                      <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.brandName}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Tagline</label>
                    <input
                      type="text"
                      value={settings.tagline}
                      onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      maxLength={60}
                      className={`premium-input ${inputError('tagline')}`}
                      placeholder="Creations"
                    />
                    {fieldErrors.tagline && (
                      <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.tagline}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Footer Description</label>
                  <textarea
                    value={settings.footerDescription}
                    onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
                    maxLength={1000}
                    className="premium-input min-h-[110px] py-4 resize-none"
                    placeholder="Exquisite handcrafted jewellery..."
                  />
                  {fieldErrors.footerDescription && (
                    <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.footerDescription}</p>
                  )}
                </div>
              </div>

              {/* Contact Details */}
              <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
                <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
                  <Phone size={20} strokeWidth={1.5} />
                  <h3 className="text-xs tracking-[0.3em] font-bold">CONTACT DETAILS</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Phone Number</label>
                    <input
                      type="tel"
                      value={settings.phone}
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      className={`premium-input ${inputError('phone')}`}
                      placeholder="+91 98765 43210"
                    />
                    {fieldErrors.phone && (
                      <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.phone}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Email Address</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      className={`premium-input ${inputError('email')}`}
                      placeholder="contact@vijoscreations.com"
                    />
                    {fieldErrors.email && (
                      <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Address *</label>
                  <textarea
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    maxLength={300}
                    className={`premium-input min-h-[90px] py-4 ${inputError('address')}`}
                    placeholder="123 Luxury Lane, Heritage District, Jaipur, India 302001"
                    required
                  />
                  {fieldErrors.address && (
                    <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.address}</p>
                  )}
                  <p className="text-[9px] text-gray-400 tracking-widest ml-1">
                    Clicking the address on the website opens Google Maps for this location.
                  </p>
                </div>
              </div>

              {/* Social Media */}
              <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
                <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
                  <ExternalLink size={20} strokeWidth={1.5} />
                  <h3 className="text-xs tracking-[0.3em] font-bold">SOCIAL MEDIA</h3>
                </div>

                <div className="space-y-6">
                  {SOCIAL_FIELDS.map((s) => {
                    const enabled = settings[s.enabledField] as boolean;
                    return (
                      <div key={s.key} className="space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <label className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">
                            <span className="text-primary"><SocialIcon platform={s.key} size={14} /></span>
                            {s.label.toUpperCase()}
                          </label>
                          {/* ON/OFF toggle */}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={`${enabled ? 'Disable' : 'Enable'} ${s.label}`}
                            onClick={() => setSettings({ ...settings, [s.enabledField]: !enabled })}
                            className={`relative w-14 h-7 rounded-full transition-colors duration-300 shrink-0 flex items-center ${
                              enabled ? 'bg-primary' : 'bg-gray-300'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-300 ${
                                enabled ? 'translate-x-7' : ''
                              }`}
                            />
                            {enabled && (
                              <span className="absolute left-2 text-[8px] font-bold tracking-wider text-white">ON</span>
                            )}
                          </button>
                        </div>
                        <input
                          type="url"
                          value={settings[s.urlField] as string}
                          onChange={(e) => setSettings({ ...settings, [s.urlField]: e.target.value })}
                          maxLength={500}
                          disabled={!enabled}
                          className={`premium-input ${inputError(s.urlField)} ${!enabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                          placeholder={s.placeholder}
                        />
                        {fieldErrors[s.urlField] && (
                          <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors[s.urlField]}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[9px] text-gray-400 tracking-widest leading-relaxed">
                  Disabled networks are completely hidden from the live website. Enabled networks without a valid URL will never render as broken links.
                </p>
              </div>

              {/* WhatsApp Settings */}
              <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
                <div className="flex items-center justify-between gap-4 text-primary border-b border-beige-light pb-4">
                  <div className="flex items-center gap-4">
                    <MessageCircle size={20} strokeWidth={1.5} />
                    <h3 className="text-xs tracking-[0.3em] font-bold">WHATSAPP SETTINGS</h3>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.whatsappEnabled}
                    aria-label={`${settings.whatsappEnabled ? 'Disable' : 'Enable'} WhatsApp`}
                    onClick={() => setSettings({ ...settings, whatsappEnabled: !settings.whatsappEnabled })}
                    className={`relative w-14 h-7 rounded-full transition-colors duration-300 shrink-0 flex items-center ${
                      settings.whatsappEnabled ? 'bg-primary' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-300 ${
                        settings.whatsappEnabled ? 'translate-x-7' : ''
                      }`}
                    />
                    {settings.whatsappEnabled && (
                      <span className="absolute left-2 text-[8px] font-bold tracking-wider text-white">ON</span>
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    maxLength={20}
                    disabled={!settings.whatsappEnabled}
                    className={`premium-input ${inputError('whatsappNumber')} ${!settings.whatsappEnabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                    placeholder="+91 98765 43210"
                  />
                  {fieldErrors.whatsappNumber && (
                    <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.whatsappNumber}</p>
                  )}
                  <p className="text-[9px] text-gray-400 tracking-widest ml-1">
                    Enter WhatsApp number with country code, e.g. +91 98765 43210
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">WhatsApp Chat Message</label>
                  <textarea
                    value={settings.whatsappMessage}
                    onChange={(e) => setSettings({ ...settings, whatsappMessage: e.target.value })}
                    maxLength={500}
                    disabled={!settings.whatsappEnabled}
                    className={`premium-input min-h-[80px] py-4 resize-none ${inputError('whatsappMessage')} ${!settings.whatsappEnabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                    placeholder="Hello! I am interested in your jewellery collection."
                  />
                  {fieldErrors.whatsappMessage && (
                    <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.whatsappMessage}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">WhatsApp Button Text</label>
                  <input
                    type="text"
                    value={settings.whatsappButtonText}
                    onChange={(e) => setSettings({ ...settings, whatsappButtonText: e.target.value })}
                    maxLength={40}
                    disabled={!settings.whatsappEnabled}
                    className={`premium-input ${inputError('whatsappButtonText')} ${!settings.whatsappEnabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                    placeholder="Chat with us"
                  />
                  {fieldErrors.whatsappButtonText && (
                    <p className="text-[10px] text-red-500 tracking-wide">{fieldErrors.whatsappButtonText}</p>
                  )}
                </div>

                <p className="text-[9px] text-gray-400 tracking-widest leading-relaxed">
                  When WhatsApp is OFF, the floating button and all WhatsApp links are hidden from the live website. The saved number and message are kept.
                </p>

                {/* WhatsApp Preview */}
                <div className="pt-2 space-y-4 border-t border-beige-light">
                  <div className="flex items-center gap-3 pt-4">
                    <Eye size={14} className="text-primary" />
                    <h4 className="text-[10px] tracking-[0.3em] font-bold text-gray-500">WHATSAPP PREVIEW</h4>
                    <span className="text-[9px] tracking-widest text-gray-400">&mdash; updates as you type, before saving</span>
                  </div>

                  <div className="bg-beige-light/70 border border-beige-dark rounded-xl p-6 space-y-5">
                    {settings.whatsappEnabled && isValidWhatsappNumber(settings.whatsappNumber) ? (
                      <>
                        <span className="inline-flex items-center gap-2 bg-[#25D366] text-white p-3.5 sm:p-4 rounded-full shadow-lg pointer-events-none select-none">
                          <MessageCircle size={24} className="sm:hidden" />
                          <MessageCircle size={28} className="hidden sm:block" />
                          {settings.whatsappButtonText && (
                            <span className="hidden md:inline text-sm font-medium pr-1">{settings.whatsappButtonText}</span>
                          )}
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold">NUMBER</p>
                            <p className="text-sm text-gray-700 truncate" title={settings.whatsappNumber}>
                              {settings.whatsappNumber.trim() || '—'}
                              {!isValidWhatsappNumber(settings.whatsappNumber) && settings.whatsappNumber.trim() && (
                                <span className="text-red-500"> (invalid)</span>
                              )}
                            </p>
                            <p className="text-[9px] text-gray-400 tracking-wide">WhatsApp API number: {normalizeWhatsappNumber(settings.whatsappNumber) || '—'}</p>
                          </div>
                          <div className="space-y-1 min-w-0">
                            <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold">MESSAGE</p>
                            <p className="text-sm text-gray-700 break-words">{settings.whatsappMessage.trim() || '—'}</p>
                          </div>
                        </div>

                        <div className="space-y-1 min-w-0">
                          <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold">GENERATED WHATSAPP LINK</p>
                          <code className="block bg-white border border-beige-dark rounded-lg px-3 py-2 text-[11px] font-mono text-gray-600 truncate" title={buildWhatsappUrl(settings.whatsappNumber, settings.whatsappMessage) || ''}>
                            {buildWhatsappUrl(settings.whatsappNumber, settings.whatsappMessage) || 'Enter a valid number to generate the link'}
                          </code>
                        </div>
                      </>
                    ) : settings.whatsappEnabled ? (
                      <p className="text-xs text-red-500 tracking-widest">Enter a valid WhatsApp number to see the preview.</p>
                    ) : (
                      <p className="text-xs text-gray-400 tracking-widest">WhatsApp is currently DISABLED &mdash; the button is hidden on the live website.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 px-1">
                  <Eye size={16} className="text-primary" />
                  <h3 className="text-xs tracking-[0.3em] font-bold text-gray-500">LIVE PREVIEW</h3>
                  <span className="text-[9px] tracking-widest text-gray-400">&mdash; updates as you type, before saving</span>
                </div>
                <div className="rounded-sm overflow-hidden shadow-xl bg-[#1C2A43] text-white/80 p-8 sm:p-12">
                  <div className="max-w-md space-y-6">
                    <div className="flex flex-col">
                      <span className="text-3xl sm:text-4xl font-serif tracking-[0.2em] font-medium text-white leading-none">
                        {settings.brandName || DEFAULT_WEBSITE_SETTINGS.brandName}
                      </span>
                      {settings.tagline && (
                        <span className="text-xs sm:text-sm tracking-[0.4em] text-primary mt-1 font-medium">
                          {settings.tagline}
                        </span>
                      )}
                    </div>
                    {settings.footerDescription && (
                      <p className="text-sm text-white/60 leading-relaxed">{settings.footerDescription}</p>
                    )}

                    <div className="flex gap-3">
                      {visibleSocials.map((s) => (
                        <span
                          key={s.key}
                          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
                        >
                          <SocialIcon platform={s.key} />
                        </span>
                      ))}
                      {visibleSocials.length === 0 && (
                        <span className="text-xs text-white/30 tracking-widest">No social links enabled</span>
                      )}
                    </div>

                    <div className="space-y-3 pt-2">
                      {settings.phone && (
                        <div className="flex items-center gap-3 text-sm text-white/60">
                          <Phone size={14} className="text-primary shrink-0" />
                          <span>{settings.phone}</span>
                        </div>
                      )}
                      {settings.email && (
                        <div className="flex items-center gap-3 text-sm text-white/60">
                          <Mail size={14} className="text-primary shrink-0" />
                          <span>{settings.email}</span>
                        </div>
                      )}
                      {settings.address && (
                        <div className="flex items-start gap-3 text-sm text-white/60">
                          <MapPin size={14} className="text-primary shrink-0 mt-1" />
                          <span>{settings.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Save */}
              <button
                type="submit"
                disabled={isSaving}
                className="w-full premium-button flex items-center justify-center gap-4 shadow-2xl"
              >
                {isSaving ? (
                  <><Loader2 size={16} className="animate-spin" /> Saving Changes...</>
                ) : (
                  <><Save size={16} /> Save Changes</>
                )}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminContactSettingsPage;
