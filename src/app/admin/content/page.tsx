"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from "@/components/AdminSidebar";
import { Save, ShieldCheck, Home, Info, Sparkles, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminContentPage() {
  const [content, setContent] = useState({
    hero: {
      title: "WHERE ELEGANCE MEETS HERITAGE",
      subtitle: "Handcrafted jewellery for every occasion",
      cta1: "Shop Collection",
      cta2: "Book Consultation"
    },
    about: {
      title: "A JOURNEY OF RADIANCE",
      subtitle: "Our Legacy",
      quote: "For three generations, Vijos Creations has been more than just a jewellery house; it has been a keeper of traditions and a pioneer of modern craftsmanship.",
      description: "Founded in 1998, our brand was built on the philosophy that every piece of jewellery should be a legacy in itself. We specialize in natural stones, high-grade diamonds, and handcrafted primary that speaks the language of luxury and heritage."
    },
    featured: {
      title: "FEATURED PIECES",
      subtitle: "Latest Additions"
    },
    promise: {
      title: "THE VIJOS PROMISE",
      subtitle: "Commitment",
      features: [
        {
          title: "Certified Products",
          description: "Every piece is BIS Hallmarked and diamond certified by IGI or GIA."
        },
        {
          title: "Custom Designs",
          description: "Collaborate with our master craftsmen to bring your unique vision to life."
        },
        {
          title: "Trusted Brand",
          description: "Over 25 years of excellence in crafting high-end premium jewellery."
        },
        {
          title: "Insured Delivery",
          description: "Secure, fast, and fully insured shipping to your doorstep worldwide."
        }
      ]
    },
    testimonials: {
      title: "WHAT OUR CLIENTS SAY",
      subtitle: "REVIEWS",
      list: [
        {
          name: "Ananya Sharma",
          role: "Bridal Customer",
          content: "Vijos Creations made my dream bridal jewellery a reality. The attention to detail in my custom emerald set was beyond words. Truly a world-class experience.",
          rating: 5
        },
        {
          name: "Meera Patel",
          role: "Gifting Customer",
          content: "The diamond collection is exquisite. I bought a necklace for my mother's birthday and she hasn't stopped wearing it. The certification gives so much peace of mind.",
          rating: 5
        },
        {
          name: "Priya Varma",
          role: "Regular Customer",
          content: "Their stone benefits knowledge is incredible. I've bought multiple natural stone rings and they are my absolute favorite pieces for daily wear.",
          rating: 5
        }
      ]
    }
  });

  const [activeTab, setActiveTab] = useState<'hero' | 'about' | 'featured' | 'promise' | 'testimonials'>('hero');
  const [isSaved, setIsSaved] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const auth = localStorage.getItem('admin_auth');
    if (!auth) {
      router.push('/admin/login');
    } else {
      setIsAuthenticated(true);
      const savedContent = localStorage.getItem('vijos_content');
      if (savedContent) {
        try {
          setContent(prev => ({ ...prev, ...JSON.parse(savedContent) }));
        } catch (e) {}
      }
    }
  }, [router]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('vijos_content', JSON.stringify(content));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  if (!isAuthenticated) return null;

  return (
    <div className="flex bg-[#FEFDF9] text-[#1C2A43] min-h-screen font-sans">
      <AdminSidebar />

      <main className="flex-1 ml-0 lg:ml-64 p-4 md:p-8 lg:p-12 bg-gray-50/50">
        <div className="max-w-4xl mx-auto space-y-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-beige-dark pb-6 gap-6 mt-20 lg:mt-0">
            <div className="space-y-1">
              <h1 className="text-3xl font-serif tracking-widest text-[#1C2A43]">Content Management</h1>
              <p className="text-[10px] text-gray-400 tracking-widest font-bold uppercase">Configure website text copy dynamically</p>
            </div>
            {isSaved && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-[#D8A452] text-xs tracking-widest font-bold"
              >
                <ShieldCheck size={18} /> Content Saved Successfully
              </motion.div>
            )}
          </div>

          {/* Tab Selection Row */}
          <div className="flex flex-wrap border-b border-[#EAE3D5] gap-1 sm:gap-2">
            {[
              { id: 'hero', label: 'Hero Banner', icon: Home },
              { id: 'about', label: 'About Us', icon: Info },
              { id: 'featured', label: 'Featured Pieces', icon: Sparkles },
              { id: 'promise', label: 'Our Promise', icon: ShieldCheck },
              { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex items-center gap-2 px-4 py-3 text-[10px] tracking-wider font-bold transition-all border-t border-x rounded-t-xl ${
                    activeTab === t.id
                      ? 'bg-white border-[#EAE3D5] border-b-white text-[#D8A452]'
                      : 'border-transparent text-gray-400 hover:text-gray-600 bg-transparent'
                  }`}
                >
                  <Icon size={14} />
                  <span className="uppercase">{t.label}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSave} className="space-y-8 bg-white border border-[#EAE3D5] rounded-2xl p-6 sm:p-10 shadow-sm">
            {/* 1. Hero Tab */}
            {activeTab === 'hero' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-[#D8A452] border-b border-gray-100 pb-3">
                  <Home size={18} />
                  <span className="text-xs font-bold tracking-widest uppercase">Hero Banner Headline</span>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">MAIN HEADLINE</label>
                  <textarea
                    value={content.hero.title}
                    onChange={(e) => setContent({ ...content, hero: { ...content.hero, title: e.target.value } })}
                    className="w-full bg-transparent border border-[#EAE3D5] rounded-xl p-4 text-sm font-serif outline-none focus:border-[#D8A452] transition-colors min-h-[100px]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SUBHEADLINE</label>
                  <input
                    type="text"
                    value={content.hero.subtitle}
                    onChange={(e) => setContent({ ...content, hero: { ...content.hero, subtitle: e.target.value } })}
                    className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">PRIMARY BUTTON TEXT</label>
                    <input
                      type="text"
                      value={content.hero.cta1}
                      onChange={(e) => setContent({ ...content, hero: { ...content.hero, cta1: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SECONDARY BUTTON TEXT</label>
                    <input
                      type="text"
                      value={content.hero.cta2}
                      onChange={(e) => setContent({ ...content, hero: { ...content.hero, cta2: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. About Tab */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-[#D8A452] border-b border-gray-100 pb-3">
                  <Info size={18} />
                  <span className="text-xs font-bold tracking-widest uppercase">About Page Copy</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SECTION LABEL</label>
                    <input
                      type="text"
                      value={content.about.subtitle}
                      onChange={(e) => setContent({ ...content, about: { ...content.about, subtitle: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">MAIN TITLE</label>
                    <input
                      type="text"
                      value={content.about.title}
                      onChange={(e) => setContent({ ...content, about: { ...content.about, title: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">ARTISAN BRAND QUOTE</label>
                  <textarea
                    value={content.about.quote}
                    onChange={(e) => setContent({ ...content, about: { ...content.about, quote: e.target.value } })}
                    className="w-full bg-transparent border border-[#EAE3D5] rounded-xl p-4 text-sm italic outline-none focus:border-[#D8A452] transition-colors min-h-[100px]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">MAIN BIO / STORY DESCRIPTION</label>
                  <textarea
                    value={content.about.description}
                    onChange={(e) => setContent({ ...content, about: { ...content.about, description: e.target.value } })}
                    className="w-full bg-transparent border border-[#EAE3D5] rounded-xl p-4 text-sm outline-none focus:border-[#D8A452] transition-colors min-h-[150px]"
                    required
                  />
                </div>
              </div>
            )}

            {/* 3. Featured pieces Tab */}
            {activeTab === 'featured' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-[#D8A452] border-b border-gray-100 pb-3">
                  <Sparkles size={18} />
                  <span className="text-xs font-bold tracking-widest uppercase">Featured Pieces Settings</span>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SUBTITLE</label>
                  <input
                    type="text"
                    value={content.featured?.subtitle || "Latest Additions"}
                    onChange={(e) => setContent({ ...content, featured: { ...content.featured, subtitle: e.target.value } })}
                    className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">TITLE</label>
                  <input
                    type="text"
                    value={content.featured?.title || "FEATURED PIECES"}
                    onChange={(e) => setContent({ ...content, featured: { ...content.featured, title: e.target.value } })}
                    className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                    required
                  />
                </div>
              </div>
            )}

            {/* 4. Promise Tab */}
            {activeTab === 'promise' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-[#D8A452] border-b border-gray-100 pb-3">
                  <ShieldCheck size={18} />
                  <span className="text-xs font-bold tracking-widest uppercase">The Vijos Promise</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SECTION LABEL</label>
                    <input
                      type="text"
                      value={content.promise?.subtitle || "Commitment"}
                      onChange={(e) => setContent({ ...content, promise: { ...content.promise, subtitle: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SECTION TITLE</label>
                    <input
                      type="text"
                      value={content.promise?.title || "THE VIJOS PROMISE"}
                      onChange={(e) => setContent({ ...content, promise: { ...content.promise, title: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">PROMISE ITEMS (4 TOTAL)</p>
                  {(content.promise?.features || []).map((feature, idx) => (
                    <div key={idx} className="p-4 border border-[#EAE3D5] bg-gray-50/50 rounded-xl space-y-4">
                      <p className="text-[10px] font-bold text-[#D8A452] tracking-wider uppercase">Item #{idx + 1}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[9px] tracking-[0.2em] text-gray-400">Title</label>
                          <input
                            type="text"
                            value={feature.title}
                            onChange={(e) => {
                              const newFeatures = [...content.promise.features];
                              newFeatures[idx] = { ...newFeatures[idx], title: e.target.value };
                              setContent({ ...content, promise: { ...content.promise, features: newFeatures } });
                            }}
                            className="w-full bg-white border border-[#EAE3D5] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#D8A452] transition-colors"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] tracking-[0.2em] text-gray-400">Description</label>
                          <input
                            type="text"
                            value={feature.description}
                            onChange={(e) => {
                              const newFeatures = [...content.promise.features];
                              newFeatures[idx] = { ...newFeatures[idx], description: e.target.value };
                              setContent({ ...content, promise: { ...content.promise, features: newFeatures } });
                            }}
                            className="w-full bg-white border border-[#EAE3D5] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#D8A452] transition-colors"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Testimonials Tab */}
            {activeTab === 'testimonials' && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-[#D8A452] border-b border-gray-100 pb-3">
                  <MessageSquare size={18} />
                  <span className="text-xs font-bold tracking-widest uppercase">Client Testimonials</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SECTION LABEL</label>
                    <input
                      type="text"
                      value={content.testimonials?.subtitle || "REVIEWS"}
                      onChange={(e) => setContent({ ...content, testimonials: { ...content.testimonials, subtitle: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">SECTION TITLE</label>
                    <input
                      type="text"
                      value={content.testimonials?.title || "WHAT OUR CLIENTS SAY"}
                      onChange={(e) => setContent({ ...content, testimonials: { ...content.testimonials, title: e.target.value } })}
                      className="w-full bg-transparent border border-[#EAE3D5] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#D8A452] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold ml-1">REVIEWS (3 TOTAL)</p>
                  {(content.testimonials?.list || []).map((t, idx) => (
                    <div key={idx} className="p-4 border border-[#EAE3D5] bg-gray-50/50 rounded-xl space-y-4">
                      <p className="text-[10px] font-bold text-[#D8A452] tracking-wider uppercase">Review #{idx + 1}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[9px] tracking-[0.2em] text-gray-400">Client Name</label>
                          <input
                            type="text"
                            value={t.name}
                            onChange={(e) => {
                              const newList = [...content.testimonials.list];
                              newList[idx] = { ...newList[idx], name: e.target.value };
                              setContent({ ...content, testimonials: { ...content.testimonials, list: newList } });
                            }}
                            className="w-full bg-white border border-[#EAE3D5] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#D8A452] transition-colors"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[9px] tracking-[0.2em] text-gray-400">Client Role</label>
                          <input
                            type="text"
                            value={t.role}
                            onChange={(e) => {
                              const newList = [...content.testimonials.list];
                              newList[idx] = { ...newList[idx], role: e.target.value };
                              setContent({ ...content, testimonials: { ...content.testimonials, list: newList } });
                            }}
                            className="w-full bg-white border border-[#EAE3D5] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#D8A452] transition-colors"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] tracking-[0.2em] text-gray-400">Review Message</label>
                        <textarea
                          value={t.content}
                          onChange={(e) => {
                            const newList = [...content.testimonials.list];
                            newList[idx] = { ...newList[idx], content: e.target.value };
                            setContent({ ...content, testimonials: { ...content.testimonials, list: newList } });
                          }}
                          className="w-full bg-white border border-[#EAE3D5] rounded-lg p-3 text-xs outline-none focus:border-[#D8A452] transition-colors min-h-[70px]"
                          required
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full premium-button flex items-center justify-center gap-3 shadow-2xl border border-transparent rounded-xl hover:bg-[#D8A452] active:scale-95 transition-all py-4 font-bold tracking-luxury text-xs"
            >
              <Save size={15} /> SAVE WEBSITE CHANGES
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
