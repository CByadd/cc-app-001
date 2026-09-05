"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminSidebar from "@/components/AdminSidebar";
import { useAdminAuth } from '@/hooks/useAdminAuth';
import {
  TrendingUp, ShoppingBag, Users, IndianRupee,
  ArrowUpRight, ArrowDownRight, Clock, Package,
  ChevronRight, Plus, RefreshCw, Eye
} from 'lucide-react';
import { motion } from 'framer-motion';
import initialProducts from "@/data/products.json";

const STATUS_COLORS: Record<string, string> = {
  'Pending Verification': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Processing': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Shipped': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Delivered': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Cancelled': 'bg-red-500/10 text-red-400 border-red-500/20',
};

const AdminDashboard = () => {
  const { isAuthenticated } = useAdminAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ totalSales: 0, totalOrders: 0, totalCustomers: 0, avgOrderValue: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState<'7D' | '30D' | '3M' | '6M'>('7D');
  const [chartData, setChartData] = useState<{ labels: string[], values: number[], maxValue: number }>({ labels: [], values: [], maxValue: 100000 });

  useEffect(() => {
    if (!isAuthenticated) return;
    const savedOrders = localStorage.getItem('vijos_orders');
    const savedProducts = localStorage.getItem('vijos_products');
    const products = savedProducts ? JSON.parse(savedProducts) : initialProducts;

    if (savedOrders) {
      const orders = JSON.parse(savedOrders);
      setAllOrders(orders);
      const totalSales = orders.reduce((s: number, o: any) => s + (o.total || 0), 0);
      const uniqueCustomers = new Set(orders.map((o: any) => o.details?.email?.toLowerCase())).size;
      setStats({
        totalSales,
        totalOrders: orders.length,
        totalCustomers: uniqueCustomers,
        avgOrderValue: orders.length > 0 ? totalSales / orders.length : 0,
      });
      setRecentOrders(orders.slice(0, 5));
    }
    setTopProducts(products.slice(0, 5));
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const now = new Date();
    let labels: string[] = [];
    let values: number[] = [];

    if (timeRange === '7D') {
      const buckets: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
        buckets[d.toISOString().split('T')[0]] = 0;
      }
      allOrders.forEach((o: any) => { if (!o.date) return; const k = new Date(o.date).toISOString().split('T')[0]; if (buckets[k] !== undefined) buckets[k] += o.total || 0; });
      values = Object.values(buckets);
    } else if (timeRange === '30D') {
      const buckets: Record<string, number> = {};
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        labels.push(i % 5 === 0 ? d.getDate().toString() : '');
        buckets[d.toISOString().split('T')[0]] = 0;
      }
      allOrders.forEach((o: any) => { if (!o.date) return; const k = new Date(o.date).toISOString().split('T')[0]; if (buckets[k] !== undefined) buckets[k] += o.total || 0; });
      values = Object.values(buckets);
    } else if (timeRange === '3M') {
      values = Array(12).fill(0);
      const msPerWeek = 7 * 24 * 60 * 60 * 1000;
      for (let i = 11; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i * 7); labels.push(i % 2 === 0 ? `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}` : ''); }
      allOrders.forEach((o: any) => { if (!o.date) return; const diff = now.getTime() - new Date(o.date).getTime(); const wi = 11 - Math.floor(diff / msPerWeek); if (wi >= 0 && wi <= 11) values[wi] += o.total || 0; });
    } else {
      values = Array(6).fill(0);
      for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); labels.push(d.toLocaleDateString('en-US', { month: 'short' })); }
      allOrders.forEach((o: any) => { if (!o.date) return; const od = new Date(o.date); const md = (now.getFullYear() - od.getFullYear()) * 12 + now.getMonth() - od.getMonth(); if (md >= 0 && md < 6) values[5 - md] += o.total || 0; });
    }

    const maxVal = Math.max(...values, 0);
    setChartData({ labels, values, maxValue: maxVal === 0 ? 100000 : maxVal * 1.15 });
  }, [timeRange, allOrders, isAuthenticated]);

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  const fmtY = (n: number) => n >= 100000 ? (n / 100000).toFixed(1) + 'L' : n >= 1000 ? (n / 1000).toFixed(0) + 'K' : n.toFixed(0);

  if (!isAuthenticated) return null;

  const statCards = [
    { label: 'Total Revenue', value: fmt(stats.totalSales), icon: IndianRupee, trend: '+15.8%', up: true, color: 'text-[#D8A452]', bg: 'bg-[#D8A452]/10 border-[#D8A452]/20' },
    { label: 'Total Orders', value: stats.totalOrders.toString(), icon: ShoppingBag, trend: '+8.2%', up: true, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Customers', value: stats.totalCustomers.toString(), icon: Users, trend: '+4.3%', up: true, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Avg. Order', value: fmt(stats.avgOrderValue), icon: TrendingUp, trend: '+2.1%', up: true, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  ];

  return (
    <div className="flex bg-[#0A0B0D] min-h-screen">
      <AdminSidebar />

      <main className="flex-1 lg:ml-60 pb-24 lg:pb-0 pt-16 lg:pt-0 min-h-screen overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">

          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Dashboard</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <p className="text-[10px] text-gray-500 tracking-[0.2em] font-bold">STORE LIVE</p>
              </div>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button onClick={() => router.push('/admin/products')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-xl text-[11px] tracking-widest font-bold hover:bg-white/10 transition-all">
                <Plus size={14} /> Add Product
              </button>
              <button onClick={() => window.open('/', '_blank')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#D8A452] text-white px-4 py-2.5 rounded-xl text-[11px] tracking-widest font-bold hover:bg-[#C8943E] transition-all shadow-lg shadow-[#D8A452]/20">
                <Eye size={14} /> Live Store
              </button>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#15171C] border border-white/8 rounded-2xl p-4 sm:p-5 hover:border-white/15 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2.5 rounded-xl border ${stat.bg}`}>
                    <stat.icon size={18} className={stat.color} strokeWidth={1.5} />
                  </div>
                  <span className={`flex items-center gap-1 text-[10px] font-bold ${stat.up ? 'text-emerald-400' : 'text-red-400'}`}>
                    {stat.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />} {stat.trend}
                  </span>
                </div>
                <p className="text-[9px] text-gray-600 tracking-[0.25em] font-bold mb-1">{stat.label.toUpperCase()}</p>
                <p className="text-lg sm:text-xl font-bold text-white">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Chart + Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart */}
            <div className="lg:col-span-2 bg-[#15171C] border border-white/8 rounded-2xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-[11px] tracking-[0.25em] font-bold text-white">REVENUE PERFORMANCE</h3>
                  <p className="text-[10px] text-gray-600 mt-1">Daily transaction volume (INR)</p>
                </div>
                <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                  {(['7D', '30D', '3M', '6M'] as const).map(t => (
                    <button key={t} onClick={() => setTimeRange(t)} className={`px-3 py-1.5 text-[9px] tracking-widest font-bold rounded-md transition-all ${timeRange === t ? 'bg-[#D8A452] text-white shadow' : 'text-gray-500 hover:text-white'}`}>{t}</button>
                  ))}
                </div>
              </div>

              <div className="h-48 sm:h-64 relative">
                <div className="absolute left-0 h-full flex flex-col justify-between text-[8px] text-gray-700 font-bold pr-4 pb-6 border-r border-white/5">
                  {[1, 0.75, 0.5, 0.25, 0].map(p => <span key={p}>₹{fmtY(chartData.maxValue * p)}</span>)}
                </div>
                <div className="h-full ml-10 flex items-end gap-1">
                  {chartData.values.map((val, i) => {
                    const h = chartData.maxValue > 0 ? (val / chartData.maxValue) * 100 : 0;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                        <div className="w-full relative h-full flex items-end">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ duration: 0.8, delay: i * 0.03, ease: 'circOut' }}
                            className="w-full bg-white/8 group-hover:bg-[#D8A452]/70 transition-colors duration-300 rounded-t-md relative"
                          >
                            {val > 0 && (
                              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#D8A452] text-white text-[9px] px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 font-bold">
                                ₹{val.toLocaleString()}
                              </div>
                            )}
                          </motion.div>
                        </div>
                        <span className="text-[8px] text-gray-700 group-hover:text-[#D8A452] transition-colors font-bold text-center">{chartData.labels[i]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-[#15171C] border border-white/8 rounded-2xl p-5 sm:p-6">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-[11px] tracking-[0.25em] font-bold text-white">TOP PRODUCTS</h3>
                <button onClick={() => router.push('/admin/products')} className="text-[10px] text-[#D8A452] hover:text-white transition-colors flex items-center gap-1 font-bold">
                  All <ChevronRight size={12} />
                </button>
              </div>
              <div className="space-y-4">
                {topProducts.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-3 group">
                    <span className="text-[10px] text-gray-700 font-bold w-4">{i + 1}</span>
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/5 flex-shrink-0 border border-white/8">
                      <img src={p.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold text-white truncate">{p.name}</p>
                      <p className="text-[9px] text-[#D8A452]/70 font-bold">{p.category}</p>
                    </div>
                    <p className="text-[11px] font-bold text-white">₹{(p.price / 1000).toFixed(0)}K</p>
                  </div>
                ))}
                {topProducts.length === 0 && <p className="text-[11px] text-gray-600 text-center py-8">No products yet</p>}
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-[#15171C] border border-white/8 rounded-2xl overflow-hidden">
            <div className="flex justify-between items-center p-5 sm:p-6 border-b border-white/5">
              <div>
                <h3 className="text-[11px] tracking-[0.25em] font-bold text-white">RECENT ORDERS</h3>
                <p className="text-[10px] text-gray-600 mt-1">Latest customer transactions</p>
              </div>
              <button onClick={() => router.push('/admin/orders')} className="text-[10px] text-[#D8A452] hover:text-white transition-colors flex items-center gap-1 font-bold">
                View All <ChevronRight size={12} />
              </button>
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="px-6 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">ORDER ID</th>
                    <th className="px-6 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">CUSTOMER</th>
                    <th className="px-6 py-4 text-left text-[9px] tracking-[0.25em] text-gray-600 font-bold">STATUS</th>
                    <th className="px-6 py-4 text-right text-[9px] tracking-[0.25em] text-gray-600 font-bold">AMOUNT</th>
                    <th className="px-6 py-4 text-right text-[9px] tracking-[0.25em] text-gray-600 font-bold">DATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentOrders.length > 0 ? recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-white/3 transition-colors cursor-pointer" onClick={() => router.push('/admin/orders')}>
                      <td className="px-6 py-4 text-[11px] font-bold text-[#D8A452]">{order.id}</td>
                      <td className="px-6 py-4">
                        <p className="text-[12px] font-bold text-white">{order.details?.fullName || 'Guest'}</p>
                        <p className="text-[10px] text-gray-600">{order.details?.email || ''}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold border ${STATUS_COLORS[order.status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
                          <span className="w-1 h-1 rounded-full bg-current" />
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-[12px] font-bold text-white">₹{(order.total || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-[10px] text-gray-600 flex items-center justify-end gap-1.5">
                        <Clock size={11} /> {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-6 py-16 text-center text-[11px] text-gray-700 italic">No orders yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-white/5">
              {recentOrders.length > 0 ? recentOrders.map(order => (
                <div key={order.id} className="p-4 flex justify-between items-center" onClick={() => router.push('/admin/orders')}>
                  <div>
                    <p className="text-[10px] font-bold text-[#D8A452] mb-1">{order.id}</p>
                    <p className="text-[12px] font-bold text-white">{order.details?.fullName || 'Guest'}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-bold border mt-1 ${STATUS_COLORS[order.status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>{order.status}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">₹{(order.total || 0).toLocaleString()}</p>
                    <p className="text-[9px] text-gray-600 mt-1">{new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center text-[11px] text-gray-700 italic">No orders yet</div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
