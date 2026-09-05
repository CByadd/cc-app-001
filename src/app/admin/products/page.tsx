"use client";

import React, { useState, useEffect } from 'react';
import AdminSidebar from "@/components/AdminSidebar";
import { useAdminAuth } from '@/hooks/useAdminAuth';
import initialProducts from "@/data/products.json";
import { Edit2, Search, Trash2, Plus, X, Save, Package, Tag, Hash, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const compressImage = (base64Str: string, maxWidth = 800, maxHeight = 800, quality = 0.7): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      if (width > height ? width > maxWidth : height > maxHeight) {
        if (width > height) { height = Math.round(height * (maxWidth / width)); width = maxWidth; }
        else { width = Math.round(width * (maxHeight / height)); height = maxHeight; }
      }
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
};

const CATEGORIES = ['Necklace', 'Bracelets', 'Earring', 'Rings', 'Pyramid', 'Bridal', 'Natural Stone', 'Diamond', 'Daily Wear'];

const emptyProduct = {
  id: '', name: '', price: 0, originalPrice: 0, category: 'Necklace', description: '',
  sku: '', stock: 10,
  image: 'https://images.unsplash.com/photo-1515562141207-7a88fb0ce33e?q=80&w=2070&auto=format&fit=crop',
  images: ['https://images.unsplash.com/photo-1515562141207-7a88fb0ce33e?q=80&w=2070&auto=format&fit=crop'],
  benefits: 'Jewellery from Vijos Creations is infused with the wisdom of the earth.',
  specs: { stone: '', metal: '', certification: '' }
};

const AdminProductsPage = () => {
  const { isAuthenticated } = useAdminAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setProducts(data);
          localStorage.setItem('vijos_products', JSON.stringify(data));
        } else {
          const saved = localStorage.getItem('vijos_products');
          setProducts(saved ? JSON.parse(saved) : initialProducts);
        }
      })
      .catch(() => {
        const saved = localStorage.getItem('vijos_products');
        setProducts(saved ? JSON.parse(saved) : initialProducts);
      });
  }, [isAuthenticated]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    let loaded = 0;
    const newImgs: string[] = [];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try { newImgs.push(await compressImage(reader.result as string)); }
        catch { newImgs.push(reader.result as string); }
        if (++loaded === files.length) {
          setEditingProduct((prev: any) => {
            const existing = prev.images || (prev.image ? [prev.image] : []);
            const updated = [...existing, ...newImgs];
            return { ...prev, image: updated[0], images: updated };
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx: number) => {
    setEditingProduct((prev: any) => {
      const updated = [...(prev.images || [prev.image])];
      updated.splice(idx, 1);
      return { ...prev, image: updated[0] || '', images: updated };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const product = {
      ...editingProduct,
      id: editingProduct.id || Date.now().toString(),
      sku: editingProduct.sku || `SKU-${Date.now()}`,
      specs: editingProduct.specs || { stone: '', metal: '', certification: '' }
    };
    const updated = isAdding ? [product, ...products] : products.map((p: any) => p.id === product.id ? product : p);
    
    setProducts(updated);
    localStorage.setItem('vijos_products', JSON.stringify(updated));
    setEditingProduct(null);
    setIsAdding(false);
    showToast(isAdding ? 'Product added successfully!' : 'Product updated!');

    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
    } catch (err) {
      console.error('Failed to sync to database:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    const updated = products.filter((p: any) => p.id !== id);
    
    setProducts(updated);
    localStorage.setItem('vijos_products', JSON.stringify(updated));
    showToast('Product deleted.');

    try {
      await fetch('/api/products', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error('Failed to sync deletion:', err);
    }
  };

  const filtered = products.filter((p: any) => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase()) || (p.sku || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = filterCategory === 'All' || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  if (!isAuthenticated) return null;

  return (
    <div className="flex bg-[#0A0B0D] min-h-screen">
      <AdminSidebar />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="fixed top-4 right-4 z-[200] flex items-center gap-3 bg-emerald-500 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-bold">
            <CheckCircle size={16} /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0 pt-16 lg:pt-0 min-h-screen overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Products</h1>
              <p className="text-[10px] text-gray-600 tracking-[0.2em] font-bold mt-1">{products.length} ITEMS IN CATALOG</p>
            </div>
            <button onClick={() => { setEditingProduct({ ...emptyProduct }); setIsAdding(true); }}
              className="flex items-center gap-2 bg-[#D8A452] text-white px-5 py-2.5 rounded-xl text-[11px] tracking-widest font-bold hover:bg-[#C8943E] transition-all shadow-lg shadow-[#D8A452]/20 w-full sm:w-auto justify-center">
              <Plus size={15} /> Add Product
            </button>
          </div>

          {/* Filters */}
          <div className="bg-[#15171C] border border-white/8 rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
              <input type="text" placeholder="Search by name, category, SKU..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/8 rounded-xl py-2.5 pl-9 pr-4 text-[12px] text-white placeholder-gray-600 outline-none focus:border-[#D8A452]/40 transition-all" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['All', ...CATEGORIES].slice(0, 7).map(cat => (
                <button key={cat} onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-2 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${filterCategory === cat ? 'bg-[#D8A452] text-white' : 'bg-white/5 text-gray-500 hover:text-white border border-white/8'}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product List */}
          <div className="space-y-3">
            {filtered.map((product: any) => (
              <motion.div key={product.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-[#15171C] border border-white/8 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-white/15 transition-all group">

                {/* Image */}
                <div className="w-full sm:w-16 h-40 sm:h-16 rounded-xl overflow-hidden bg-white/5 flex-shrink-0 border border-white/8">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[9px] bg-[#D8A452]/10 border border-[#D8A452]/20 text-[#D8A452] px-2.5 py-1 rounded-full font-bold">{product.category}</span>
                    {product.sku && <span className="text-[9px] text-gray-600 font-bold">#{product.sku}</span>}
                    {product.stock !== undefined && (
                      <span className={`text-[9px] px-2.5 py-1 rounded-full font-bold border ${product.stock > 5 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : product.stock > 0 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white truncate">{product.name}</h3>
                  <p className="text-[11px] text-gray-600 line-clamp-1">{product.description}</p>
                </div>

                {/* Price */}
                <div className="sm:px-6 sm:border-x sm:border-white/8 text-left sm:text-right space-y-0.5 w-full sm:w-auto">
                  <p className="text-[9px] text-gray-600 font-bold tracking-widest">PRICE</p>
                  <p className="text-lg font-bold text-white">₹{Number(product.price).toLocaleString()}</p>
                  {product.originalPrice > 0 && product.originalPrice > product.price && (
                    <p className="text-[10px] text-gray-600 line-through">₹{Number(product.originalPrice).toLocaleString()}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={() => { setEditingProduct({ ...product, images: product.images || [product.image] }); setIsAdding(false); }}
                    className="flex-1 sm:flex-none h-10 sm:w-10 flex items-center justify-center gap-2 bg-white/5 text-gray-400 hover:bg-[#D8A452]/15 hover:text-[#D8A452] border border-white/8 rounded-xl transition-all text-[11px] font-bold">
                    <Edit2 size={15} strokeWidth={1.5} /> <span className="sm:hidden">Edit</span>
                  </button>
                  <button onClick={() => handleDelete(product.id)}
                    className="flex-1 sm:flex-none h-10 sm:w-10 flex items-center justify-center gap-2 bg-white/5 text-gray-400 hover:bg-red-500/15 hover:text-red-400 border border-white/8 rounded-xl transition-all text-[11px] font-bold">
                    <Trash2 size={15} strokeWidth={1.5} /> <span className="sm:hidden">Delete</span>
                  </button>
                </div>
              </motion.div>
            ))}

            {filtered.length === 0 && (
              <div className="bg-[#15171C] border border-dashed border-white/10 rounded-2xl py-24 text-center">
                <Package size={40} className="text-gray-700 mx-auto mb-4" strokeWidth={1} />
                <p className="text-gray-600 italic">No products found</p>
                {searchTerm && <button onClick={() => setSearchTerm('')} className="text-[#D8A452] text-[11px] font-bold mt-3 hover:underline">Clear Search</button>}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Edit / Add Modal */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setEditingProduct(null); setIsAdding(false); }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
              className="relative w-full sm:max-w-2xl bg-[#15171C] border border-white/10 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-y-auto max-h-[92dvh] sm:max-h-[90dvh]">

              {/* Modal Header */}
              <div className="sticky top-0 z-10 bg-[#15171C] border-b border-white/8 p-5 sm:p-6 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold text-white">{isAdding ? 'Add New Product' : 'Edit Product'}</h2>
                  <p className="text-[10px] text-[#D8A452] mt-0.5 font-bold">{isAdding ? 'New Inventory Item' : `ID: ${editingProduct.id}`}</p>
                </div>
                <button onClick={() => { setEditingProduct(null); setIsAdding(false); }} className="p-2 rounded-xl hover:bg-white/8 text-gray-500 hover:text-white transition-all">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* Product Name */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">PRODUCT NAME *</label>
                  <input type="text" required value={editingProduct.name} onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g. Emerald Heritage Necklace"
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-700 outline-none focus:border-[#D8A452]/40 transition-all" />
                </div>

                {/* Price + Original Price */}
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">SALE PRICE (₹) *</label>
                  <input type="number" required min={0} value={editingProduct.price} onChange={e => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-[#D8A452]/40 transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">ORIGINAL PRICE (₹)</label>
                  <input type="number" min={0} value={editingProduct.originalPrice || 0} onChange={e => setEditingProduct({ ...editingProduct, originalPrice: parseFloat(e.target.value) || 0 })}
                    placeholder="For showing discount"
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-700 outline-none focus:border-[#D8A452]/40 transition-all" />
                </div>

                {/* Category + Stock */}
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">CATEGORY *</label>
                  <select value={editingProduct.category} onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-[#D8A452]/40 transition-all">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">STOCK QTY *</label>
                  <input type="number" min={0} required value={editingProduct.stock ?? 10} onChange={e => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-[#D8A452]/40 transition-all" />
                </div>

                {/* SKU */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">SKU (Auto-generated if blank)</label>
                  <input type="text" value={editingProduct.sku || ''} onChange={e => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    placeholder="e.g. VJ-NEC-001"
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-700 outline-none focus:border-[#D8A452]/40 transition-all" />
                </div>

                {/* Description */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">DESCRIPTION *</label>
                  <textarea required rows={3} value={editingProduct.description} onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    placeholder="Describe this product..."
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-700 outline-none focus:border-[#D8A452]/40 transition-all resize-none" />
                </div>

                {/* Benefits */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">STONE BENEFITS / NOTES</label>
                  <textarea rows={2} value={editingProduct.benefits || ''} onChange={e => setEditingProduct({ ...editingProduct, benefits: e.target.value })}
                    className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-3 px-4 text-sm text-white placeholder-gray-700 outline-none focus:border-[#D8A452]/40 transition-all resize-none" />
                </div>

                {/* Images */}
                <div className="sm:col-span-2 space-y-3">
                  <label className="text-[10px] tracking-[0.25em] text-gray-500 font-bold">PRODUCT IMAGES</label>
                  <div className="border border-dashed border-white/15 rounded-xl p-4 bg-white/3 space-y-4">
                    <div className="flex flex-wrap gap-3">
                      {(editingProduct.images?.length > 0 ? editingProduct.images : [editingProduct.image]).map((img: string, idx: number) => (
                        <div key={idx} className="w-20 h-20 rounded-xl overflow-hidden relative group border border-white/10">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button type="button" onClick={() => removeImage(idx)} className="bg-red-500 text-white p-1 rounded-full"><X size={12} /></button>
                          </div>
                          {idx === 0 && <div className="absolute top-1 left-1 bg-[#D8A452] text-white text-[7px] px-1.5 py-0.5 rounded font-bold">MAIN</div>}
                        </div>
                      ))}
                    </div>
                    <label className="inline-flex items-center gap-2 cursor-pointer bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:border-[#D8A452]/40 px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all">
                      <Plus size={14} /> Add Images
                      <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
                    </label>
                    <p className="text-[10px] text-gray-700">First image = main display. JPG, PNG, WEBP. Max 2MB each.</p>
                  </div>
                </div>

                {/* Specs */}
                <div className="sm:col-span-2 border-t border-white/8 pt-5 space-y-4">
                  <p className="text-[10px] tracking-[0.25em] text-[#D8A452] font-bold">TECHNICAL SPECIFICATIONS</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { key: 'stone', label: 'MAIN STONE', placeholder: 'e.g. 5ct Emerald' },
                      { key: 'metal', label: 'METAL TYPE', placeholder: 'e.g. 18K Gold' },
                      { key: 'certification', label: 'CERTIFICATION', placeholder: 'e.g. IGI' },
                    ].map(({ key, label, placeholder }) => (
                      <div key={key} className="space-y-2">
                        <label className="text-[9px] tracking-[0.25em] text-gray-600 font-bold">{label}</label>
                        <input type="text" value={editingProduct.specs?.[key] || ''} placeholder={placeholder}
                          onChange={e => setEditingProduct({ ...editingProduct, specs: { ...editingProduct.specs, [key]: e.target.value } })}
                          className="w-full bg-[#0D0E11] border border-white/10 rounded-xl py-2.5 px-3 text-[12px] text-white placeholder-gray-700 outline-none focus:border-[#D8A452]/40 transition-all" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="sm:col-span-2 flex gap-3 pt-2">
                  <button type="submit" className="flex-1 flex items-center justify-center gap-2 bg-[#D8A452] text-white py-3.5 rounded-xl text-[12px] font-bold tracking-widest hover:bg-[#C8943E] transition-all shadow-lg shadow-[#D8A452]/20">
                    <Save size={16} /> {isAdding ? 'Add to Catalog' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => { setEditingProduct(null); setIsAdding(false); }}
                    className="px-6 py-3.5 rounded-xl text-[12px] font-bold text-gray-500 bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProductsPage;
