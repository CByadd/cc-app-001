"use client";

import React, { useState, useEffect } from 'react';
import AdminSidebar from "@/components/AdminSidebar";
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Search, Users, ChevronDown, ChevronUp, Mail, Phone, ShoppingBag, IndianRupee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminCustomersPage = () => {
  const { isAuthenticated } = useAdminAuth();
  const [customers, setCustomers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'spent' | 'orders' | 'name'>('spent');
  const [expandedEmail, setExpandedEmail] = useState<string | null>(null);
  const [allOrders, setAllOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const saved = localStorage.getItem('vijos_orders');
    if (saved) {
      const orders = JSON.parse(saved);
      setAllOrders(orders);
      const map: Record<string, any> = {};
      orders.forEach((order: any) => {
        const email = (order.details?.email || 'unknown').toLowerCase();
        if (!map[email]) {
          map[email] = {
            name: order.details?.fullName || 'Unknown',
            email,
            phone: order.details?.phone || '-',
            totalOrders: 0,
            totalSpent: 0,
            lastOrder: order.date,
            orders: [],
          };
        }
        map[email].totalOrders += 1;
        map[email].totalSpent += order.total || 0;
        map[email].orders.push(order);
        if (new Date(order.date) > new Date(map[email].lastOrder)) map[email].lastOrder = order.date;
      });
      setCustomers(Object.values(map));
    }
  }, [isAuthenticated]);

  const sorted = [...customers].sort((a, b) => {
    if (sortBy === 'spent') return b.totalSpent - a.totalSpent;
    if (sortBy === 'orders') return b.totalOrders - a.totalOrders;
    return a.name.localeCompare(b.name);
  });

  const filtered = sorted.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  if (!isAuthenticated) return null;

  return (
    <div className="flex bg-[#0A0B0D] min-h-screen">
      <AdminSidebar />

      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0 pt-16 lg:pt-0 min-h-screen overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Customers</h1>
              <p className="text-[10px] text-gray-600 tracking-[0.2em] font-bold mt-1">{customers.length} TOTAL CUSTOMERS</p>
            </div>
            {/* Summary cards */}
            <div className="flex gap-3 w-full sm:w-auto">
              <div className="flex-1 sm:flex-none bg-[#15171C] border border-white/8 rounded-xl p-3 text-center">
                <p className="text-[9px] text-gray-600 font-bold">TOTAL REVENUE</p>
                <p className="text-sm font-bold text-[#D8A452]">{fmt(customers.reduce((s, c) => s + c.totalSpent, 0))}</p>
              </div>
              <div className="flex-1 sm:flex-none bg-[#15171C] border border-white/8 rounded-xl p-3 text-center">
                <p className="text-[9px] text-gray-600 font-bold">AVG. SPEND</p>
                <p className="text-sm font-bold text-white">{customers.length > 0 ? fmt(customers.reduce((s, c) => s + c.totalSpent, 0) / customers.length) : '₹0'}</p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-[#15171C] border border-white/8 rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
              <input type="text" placeholder="Search by name, email, phone..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/8 rounded-xl py-2.5 pl-9 pr-4 text-[12px] text-white placeholder-gray-600 outline-none focus:border-[#D8A452]/40 transition-all" />
            </div>
            <div className="flex gap-2">
              {([['spent', 'By Spend'], ['orders', 'By Orders'], ['name', 'By Name']] as const).map(([val, label]) => (
                <button key={val} onClick={() => setSortBy(val)}
                  className={`px-3 py-2 rounded-xl text-[10px] font-bold transition-all ${sortBy === val ? 'bg-[#D8A452] text-white' : 'bg-white/5 text-gray-500 border border-white/8 hover:text-white'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block bg-[#15171C] border border-white/8 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="px-5 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">CUSTOMER</th>
                  <th className="px-5 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">CONTACT</th>
                  <th className="px-5 py-4 text-center text-[9px] tracking-[0.25em] text-gray-600 font-bold">ORDERS</th>
                  <th className="px-5 py-4 text-center text-[9px] tracking-[0.25em] text-gray-600 font-bold">TOTAL SPENT</th>
                  <th className="px-5 py-4 text-right text-[9px] tracking-[0.25em] text-gray-600 font-bold">LAST ORDER</th>
                  <th className="px-5 py-4 text-right text-[9px] tracking-[0.25em] text-gray-600 font-bold">DETAILS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.length > 0 ? filtered.map((c, i) => (
                  <React.Fragment key={c.email}>
                    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                      className="hover:bg-white/3 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#D8A452]/15 border border-[#D8A452]/25 flex items-center justify-center flex-shrink-0">
                            <span className="text-[13px] font-bold text-[#D8A452]">{c.name.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-[13px] font-bold text-white">{c.name}</p>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${c.totalOrders > 3 ? 'bg-[#D8A452]/10 text-[#D8A452] border-[#D8A452]/20' : 'bg-white/5 text-gray-600 border-white/10'}`}>
                              {c.totalOrders > 3 ? 'VIP Client' : 'Regular'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-[11px] text-gray-400 flex items-center gap-1.5"><Mail size={11} /> {c.email}</p>
                        <p className="text-[11px] text-gray-600 flex items-center gap-1.5 mt-1"><Phone size={11} /> {c.phone}</p>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="text-sm font-bold text-white">{c.totalOrders}</span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="text-sm font-bold text-[#D8A452]">{fmt(c.totalSpent)}</span>
                      </td>
                      <td className="px-5 py-4 text-right text-[11px] text-gray-600">
                        {new Date(c.lastOrder).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button onClick={() => setExpandedEmail(expandedEmail === c.email ? null : c.email)}
                          className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-500 hover:text-white hover:border-[#D8A452]/40 transition-all">
                          {expandedEmail === c.email ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </td>
                    </motion.tr>
                    <AnimatePresence>
                      {expandedEmail === c.email && (
                        <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <td colSpan={6} className="px-5 py-4 bg-white/2 border-b border-white/5">
                            <div className="space-y-2">
                              <p className="text-[9px] tracking-[0.25em] text-gray-600 font-bold mb-3">ORDER HISTORY</p>
                              {c.orders.map((order: any) => (
                                <div key={order.id} className="flex items-center justify-between py-2 px-3 bg-white/3 rounded-xl">
                                  <div className="flex items-center gap-3">
                                    <span className="text-[10px] font-bold text-[#D8A452]">{order.id}</span>
                                    <span className="text-[10px] text-gray-600">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${({ 'Delivered': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', 'Shipped': 'bg-purple-500/10 text-purple-400 border-purple-500/20', 'Processing': 'bg-blue-500/10 text-blue-400 border-blue-500/20', 'Cancelled': 'bg-red-500/10 text-red-400 border-red-500/20' } as Record<string, string>)[order.status] || 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>{order.status}</span>
                                    <span className="text-[12px] font-bold text-white">₹{(order.total || 0).toLocaleString()}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                )) : (
                  <tr><td colSpan={6} className="px-5 py-20 text-center text-[11px] text-gray-700 italic">No customers found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden space-y-3">
            {filtered.map(c => (
              <div key={c.email} className="bg-[#15171C] border border-white/8 rounded-2xl overflow-hidden">
                <div className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#D8A452]/15 border border-[#D8A452]/25 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-[#D8A452]">{c.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{c.name}</p>
                    <p className="text-[10px] text-gray-500 truncate">{c.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#D8A452]">{fmt(c.totalSpent)}</p>
                    <p className="text-[10px] text-gray-600">{c.totalOrders} orders</p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-0 grid grid-cols-2 gap-2 border-t border-white/5 mt-0 pt-3">
                  <p className="text-[10px] text-gray-600 flex items-center gap-1.5"><Phone size={10} /> {c.phone}</p>
                  <p className="text-[10px] text-gray-600 text-right">Last: {new Date(c.lastOrder).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                </div>
                <button onClick={() => setExpandedEmail(expandedEmail === c.email ? null : c.email)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 border-t border-white/5 text-[10px] text-gray-600 hover:text-white transition-colors font-bold">
                  {expandedEmail === c.email ? <><ChevronUp size={12} /> Hide Orders</> : <><ChevronDown size={12} /> View Orders</>}
                </button>
                <AnimatePresence>
                  {expandedEmail === c.email && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="p-3 space-y-2 border-t border-white/5">
                        {c.orders.map((order: any) => (
                          <div key={order.id} className="flex justify-between items-center py-2 px-3 bg-white/3 rounded-xl">
                            <div>
                              <p className="text-[10px] font-bold text-[#D8A452]">{order.id}</p>
                              <p className="text-[9px] text-gray-600">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[11px] font-bold text-white">₹{(order.total || 0).toLocaleString()}</p>
                              <p className="text-[9px] text-gray-600">{order.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="bg-[#15171C] border border-dashed border-white/10 rounded-2xl py-20 text-center">
                <Users size={36} className="text-gray-700 mx-auto mb-3" strokeWidth={1} />
                <p className="text-gray-700 italic text-sm">No customers yet</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default AdminCustomersPage;
