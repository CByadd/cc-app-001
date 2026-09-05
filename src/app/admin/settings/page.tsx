"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminSidebar from "@/components/AdminSidebar";
import { Save, ShieldCheck, CreditCard, Mail, Store, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminSettingsPage = () => {
  const [settings, setSettings] = useState({
    storeName: "Vijos Creations",
    openingHours: "Mon - Sat: 11:00 AM - 8:30 PM",
    upiId: "vijo@upi",
    currency: "INR",
    deliveryTime: "7-14 Business Days",
  });
  
  const [isSaved, setIsSaved] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth');
    if (!auth) {
      router.push('/admin/login');
    } else {
      setIsAuthenticated(true);
      const savedSettings = localStorage.getItem('vijos_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        const { razorpayKeyId: _, ...safeSettings } = parsed;
        setSettings(prev => ({ ...prev, ...safeSettings }));
      }
    }
  }, [router]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('vijos_settings', JSON.stringify(settings));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  if (!isAuthenticated) return null;

  return (
    <div className="flex bg-beige-light min-h-screen font-sans">
      <AdminSidebar />
      
      <main className="flex-1 ml-0 lg:ml-64 p-6 md:p-12">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-beige-dark pb-8 gap-6 mt-20 md:mt-0">
            <div className="space-y-2">
              <h1 className="text-4xl font-serif tracking-widest">Store Settings</h1>
              <p className="text-[10px] text-gray-400 tracking-widest font-bold">Configure your global business parameters</p>
            </div>
            {isSaved && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-primary text-[10px] tracking-widest font-bold"
              >
                <ShieldCheck size={16} /> Changes Saved Successfully
              </motion.div>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-12">
            {/* Branding Section */}
            <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
              <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
                <Store size={20} strokeWidth={1.5} />
                <h3 className="text-xs tracking-[0.3em] font-bold">Store Branding</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Official Store Name</label>
                  <input 
                    type="text" 
                    value={settings.storeName}
                    onChange={(e) => setSettings({...settings, storeName: e.target.value})}
                    className="premium-input"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Estimated Delivery</label>
                  <input 
                    type="text" 
                    value={settings.deliveryTime}
                    onChange={(e) => setSettings({...settings, deliveryTime: e.target.value})}
                    className="premium-input"
                  />
                </div>
              </div>
            </div>

            {/* Contact Section */}
            <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
              <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
                <Mail size={20} strokeWidth={1.5} />
                <h3 className="text-xs tracking-[0.3em] font-bold">Contact Channels</h3>
              </div>

              <p className="text-[10px] text-gray-400 tracking-widest leading-relaxed bg-beige border border-beige-dark rounded-xl p-4">
                Public phone, email, address, social media links and WhatsApp are managed under{' '}
                <Link href="/admin/settings/contact" className="text-primary font-bold hover:underline">
                  Website Settings &rarr; Contact &amp; Social Media
                </Link>
                .
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Opening Hours</label>
                  <div className="relative">
                    <Clock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={settings.openingHours}
                      onChange={(e) => setSettings({...settings, openingHours: e.target.value})}
                      className="premium-input pl-12"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Section */}
            <div className="bg-white p-6 sm:p-8 md:p-12 border border-beige-dark space-y-8">
              <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
                <CreditCard size={20} strokeWidth={1.5} />
                <h3 className="text-xs tracking-[0.3em] font-bold">Payment Systems</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">RAZORPAY KEY ID</label>
                  <div className="bg-beige border border-beige-dark rounded-xl p-4 text-sm font-mono text-primary break-all">
                    {process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "Not configured"}
                  </div>
                  <p className="text-[8px] text-gray-400 tracking-widest leading-relaxed">
                    Managed via <code className="text-primary">.env</code> file. Changes here do not affect payment processing.
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Base Currency</label>
                  <select 
                    value={settings.currency}
                    onChange={(e) => setSettings({...settings, currency: e.target.value})}
                    className="premium-input bg-transparent"
                  >
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                  </select>
                </div>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full premium-button flex items-center justify-center gap-4 shadow-2xl"
            >
              <Save size={16} /> Save All Global Settings
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AdminSettingsPage;
