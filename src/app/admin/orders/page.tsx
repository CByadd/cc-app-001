"use client";

import React, { useState, useEffect } from 'react';
import AdminSidebar from "@/components/AdminSidebar";
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Search, Eye, X, MapPin, CreditCard, User, Package, CheckCircle, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ALL_STATUSES = ['Pending Verification', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const STATUS_STYLE: Record<string, string> = {
  'Pending Verification': 'bg-amber-500/10 text-amber-400 border-amber-500/25',
  'Processing': 'bg-blue-500/10 text-blue-400 border-blue-500/25',
  'Shipped': 'bg-purple-500/10 text-purple-400 border-purple-500/25',
  'Delivered': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  'Cancelled': 'bg-red-500/10 text-red-400 border-red-500/25',
};

const AdminOrdersPage = () => {
  const { isAuthenticated } = useAdminAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    const saved = localStorage.getItem('vijos_orders');
    if (saved) setOrders(JSON.parse(saved));
  }, [isAuthenticated]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const updateStatus = (orderId: string, newStatus: string) => {
    const updated = orders.map((o: any) => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updated);
    localStorage.setItem('vijos_orders', JSON.stringify(updated));
    if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status: newStatus });
    showToast(`Order status updated to "${newStatus}"`);
  };

  const filteredOrders = orders.filter((o: any) => {
    const matchSearch = (o.details?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) || o.id.toLowerCase().includes(searchTerm.toLowerCase()) || (o.details?.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'All' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  if (!isAuthenticated) return null;

  return (
    <div className="flex bg-[#0A0B0D] min-h-screen">
      <AdminSidebar />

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
          <div className="pt-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Orders</h1>
            <p className="text-[10px] text-gray-600 tracking-[0.2em] font-bold mt-1">{orders.length} TOTAL ORDERS</p>
          </div>

          {/* Filters */}
          <div className="bg-[#15171C] border border-white/8 rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
              <input type="text" placeholder="Search by name, email, order ID..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/8 rounded-xl py-2.5 pl-9 pr-4 text-[12px] text-white placeholder-gray-600 outline-none focus:border-[#D8A452]/40 transition-all" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['All', ...ALL_STATUSES].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)}
                  className={`px-3 py-2 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${filterStatus === s ? 'bg-[#D8A452] text-white' : 'bg-white/5 text-gray-500 hover:text-white border border-white/8'}`}>
                  {s === 'All' ? 'All' : s.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block bg-[#15171C] border border-white/8 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-white/8">
                    <th className="px-5 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">ORDER ID</th>
                    <th className="px-5 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">CUSTOMER</th>
                    <th className="px-5 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">DATE</th>
                    <th className="px-5 py-4 text-center text-[9px] tracking-[0.25em] text-gray-600 font-bold">AMOUNT</th>
                    <th className="px-5 py-4 text-center text-[9px] tracking-[0.25em] text-gray-600 font-bold">STATUS</th>
                    <th className="px-5 py-4 text-right text-[9px] tracking-[0.25em] text-gray-600 font-bold">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredOrders.length > 0 ? filteredOrders.map((order, i) => (
                    <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                      className="hover:bg-white/3 transition-colors">
                      <td className="px-5 py-4 text-[11px] font-bold text-[#D8A452]">{order.id}</td>
                      <td className="px-5 py-4">
                        <p className="text-[13px] font-bold text-white">{order.details?.fullName || 'Guest'}</p>
                        <p className="text-[10px] text-gray-600">{order.details?.email}</p>
                      </td>
                      <td className="px-5 py-4 text-[11px] text-gray-500">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</td>
                      <td className="px-5 py-4 text-center text-[13px] font-bold text-white">₹{(order.total || 0).toLocaleString()}</td>
                      <td className="px-5 py-4 text-center">
                        <StatusDropdown order={order} onUpdate={updateStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button onClick={() => setSelectedOrder(order)}
                          className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-500 hover:text-white hover:border-[#D8A452]/40 transition-all">
                          <Eye size={15} strokeWidth={1.5} />
                        </button>
                      </td>
                    </motion.tr>
                  )) : (
                    <tr><td colSpan={6} className="px-5 py-20 text-center text-[11px] text-gray-700 italic">No orders found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden space-y-3">
            {filteredOrders.map(order => (
              <div key={order.id} className="bg-[#15171C] border border-white/8 rounded-2xl p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-bold text-[#D8A452] mb-1">{order.id}</p>
                    <p className="text-sm font-bold text-white">{order.details?.fullName || 'Guest'}</p>
                    <p className="text-[10px] text-gray-600">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <p className="text-base font-bold text-white">₹{(order.total || 0).toLocaleString()}</p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/5">
                  <StatusDropdown order={order} onUpdate={updateStatus} />
                  <button onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-[11px] font-bold text-gray-400 hover:text-white transition-all">
                    <Eye size={14} /> Details
                  </button>
                </div>
              </div>
            ))}
            {filteredOrders.length === 0 && (
              <div className="bg-[#15171C] border border-dashed border-white/10 rounded-2xl py-20 text-center">
                <Package size={36} className="text-gray-700 mx-auto mb-3" strokeWidth={1} />
                <p className="text-gray-700 italic text-sm">No orders found</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
              className="relative w-full sm:max-w-2xl bg-[#15171C] border border-white/10 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-y-auto max-h-[92dvh] sm:max-h-[90dvh]">

              {/* Modal Header */}
              <div className="sticky top-0 z-10 bg-[#15171C] border-b border-white/8 p-5 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-white">Order Details</h2>
                  <p className="text-[10px] text-[#D8A452] font-bold mt-0.5">{selectedOrder.id}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-xl hover:bg-white/8 text-gray-500 hover:text-white transition-all"><X size={20} /></button>
              </div>

              <div className="p-5 space-y-5">
                {/* Status Update */}
                <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
                  <p className="text-[10px] tracking-[0.25em] text-gray-600 font-bold">UPDATE STATUS</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_STATUSES.map(s => (
                      <button key={s} onClick={() => updateStatus(selectedOrder.id, s)}
                        className={`px-3 py-2 rounded-xl text-[10px] font-bold border transition-all ${selectedOrder.status === s ? STATUS_STYLE[s] : 'bg-white/5 text-gray-600 border-white/10 hover:border-white/20'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Customer */}
                  <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2 text-[#D8A452]">
                      <User size={15} strokeWidth={1.5} />
                      <p className="text-[10px] tracking-[0.2em] font-bold">CUSTOMER</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white">{selectedOrder.details?.fullName}</p>
                      <p className="text-[11px] text-gray-500">{selectedOrder.details?.email}</p>
                      <p className="text-[11px] text-gray-500">{selectedOrder.details?.phone}</p>
                    </div>
                  </div>

                  {/* Shipping */}
                  <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2 text-[#D8A452]">
                      <MapPin size={15} strokeWidth={1.5} />
                      <p className="text-[10px] tracking-[0.2em] font-bold">SHIPPING ADDRESS</p>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      {selectedOrder.address?.street}<br />
                      {selectedOrder.address?.city}, {selectedOrder.address?.state} {selectedOrder.address?.zip}<br />
                      {selectedOrder.address?.country}
                    </p>
                  </div>
                </div>

                {/* Payment */}
                <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-[#D8A452]">
                    <CreditCard size={15} strokeWidth={1.5} />
                    <p className="text-[10px] tracking-[0.2em] font-bold">PAYMENT</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-white">
                        {selectedOrder.payment?.method === 'qr' ? 'UPI / QR Payment' : selectedOrder.payment?.method === 'bank' ? 'Bank Transfer' : 'Card Payment'}
                      </p>
                      <p className="text-[10px] text-gray-600 mt-0.5">Manual verification required</p>
                    </div>
                    <p className="text-xl font-bold text-[#D8A452]">₹{(selectedOrder.total || 0).toLocaleString()}</p>
                  </div>
                </div>

                {/* Order Items */}
                {selectedOrder.items?.length > 0 && (
                  <div className="bg-white/3 border border-white/8 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2 text-[#D8A452]">
                      <Package size={15} strokeWidth={1.5} />
                      <p className="text-[10px] tracking-[0.2em] font-bold">ORDER ITEMS ({selectedOrder.items.length})</p>
                    </div>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item: any) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 border border-white/8 flex-shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-bold text-white truncate">{item.name}</p>
                            <p className="text-[10px] text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-[12px] font-bold text-white">₹{(Number(item.price) * item.quantity).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Status dropdown component
const StatusDropdown = ({ order, onUpdate }: { order: any; onUpdate: (id: string, status: string) => void }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-bold border transition-all ${STATUS_STYLE[order.status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {order.status}
        <ChevronDown size={10} />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-[150]" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
              className="absolute top-full mt-1 left-0 z-[151] bg-[#1A1C22] border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-[180px]">
              {ALL_STATUSES.map(s => (
                <button key={s} onClick={() => { onUpdate(order.id, s); setOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-[11px] font-bold text-left hover:bg-white/5 transition-colors ${order.status === s ? 'text-[#D8A452]' : 'text-gray-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${STATUS_STYLE[s]?.includes('amber') ? 'bg-amber-400' : STATUS_STYLE[s]?.includes('blue') ? 'bg-blue-400' : STATUS_STYLE[s]?.includes('purple') ? 'bg-purple-400' : STATUS_STYLE[s]?.includes('emerald') ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {s}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminOrdersPage;
