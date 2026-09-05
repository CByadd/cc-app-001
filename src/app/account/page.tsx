"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import initialProducts from "@/data/products.json";
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Phone, Lock, Eye, EyeOff, Key, ShieldCheck,
  ShoppingBag, Heart, LogOut, CheckCircle, Package, ArrowRight,
  ChevronDown, ChevronUp, AlertCircle, ShoppingCart, Trash2, X
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  'Pending Verification': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  'Processing': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Shipped': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'Delivered': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'Cancelled': 'bg-red-500/10 text-red-500 border-red-500/20',
};

export default function AccountPage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();

  // Auth & Session state
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeAuthTab, setActiveAuthTab] = useState<'signin' | 'signup'>('signin');
  const [isMounted, setIsMounted] = useState(false);

  // Sign In inputs
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signInShowPassword, setSignInShowPassword] = useState(false);
  const [signInError, setSignInError] = useState('');
  const [signInLoading, setSignInLoading] = useState(false);

  // Sign Up inputs
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [signUpShowPassword, setSignUpShowPassword] = useState(false);
  const [signUpError, setSignUpError] = useState('');
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  // Dashboard state
  const [activeDashboardTab, setActiveDashboardTab] = useState<'dashboard' | 'orders' | 'wishlist'>('dashboard');
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Hidden admin access state
  const [isAdminGatewayOpen, setIsAdminGatewayOpen] = useState(false);
  const [adminGatewayPasscode, setAdminGatewayPasscode] = useState('');
  const [adminGatewayError, setAdminGatewayError] = useState('');

  useEffect(() => {
    setIsMounted(true);
    const loggedIn = localStorage.getItem('vijos_logged_in_customer');
    if (loggedIn) {
      try {
        const parsedUser = JSON.parse(loggedIn);
        setCurrentUser(parsedUser);
        loadOrders(parsedUser.email);
      } catch (e) {
        localStorage.removeItem('vijos_logged_in_customer');
      }
    }
  }, []);

  const loadOrders = (email: string) => {
    const savedOrders = localStorage.getItem('vijos_orders');
    if (savedOrders) {
      try {
        const allOrders = JSON.parse(savedOrders);
        const filtered = allOrders.filter((o: any) => o.details?.email?.toLowerCase() === email.toLowerCase());
        setUserOrders(filtered);
      } catch (e) {
        setUserOrders([]);
      }
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInLoading(true);
    setSignInError('');

    await new Promise(r => setTimeout(r, 600));

    const users = JSON.parse(localStorage.getItem('vijos_users') || '[]');
    const matchedUser = users.find(
      (u: any) => u.email.toLowerCase() === signInEmail.toLowerCase() && u.password === signInPassword
    );

    if (matchedUser) {
      const userSession = {
        name: matchedUser.name,
        email: matchedUser.email,
        phone: matchedUser.phone,
      };
      localStorage.setItem('vijos_logged_in_customer', JSON.stringify(userSession));
      setCurrentUser(userSession);
      loadOrders(matchedUser.email);
      setSignInEmail('');
      setSignInPassword('');
    } else {
      setSignInError('Invalid email or password. Please try again.');
    }
    setSignInLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpLoading(true);
    setSignUpError('');

    if (signUpPassword !== signUpConfirmPassword) {
      setSignUpError('Passwords do not match.');
      setSignUpLoading(false);
      return;
    }

    await new Promise(r => setTimeout(r, 600));

    const users = JSON.parse(localStorage.getItem('vijos_users') || '[]');
    const emailExists = users.some((u: any) => u.email.toLowerCase() === signUpEmail.toLowerCase());

    if (emailExists) {
      setSignUpError('An account with this email already exists.');
      setSignUpLoading(false);
      return;
    }

    const newUser = {
      name: signUpName,
      email: signUpEmail,
      phone: signUpPhone,
      password: signUpPassword,
    };

    users.push(newUser);
    localStorage.setItem('vijos_users', JSON.stringify(users));

    setSignUpSuccess(true);
    setTimeout(() => {
      setActiveAuthTab('signin');
      setSignInEmail(signUpEmail);
      setSignUpName('');
      setSignUpEmail('');
      setSignUpPhone('');
      setSignUpPassword('');
      setSignUpConfirmPassword('');
      setSignUpSuccess(false);
    }, 1500);

    setSignUpLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('vijos_logged_in_customer');
    setCurrentUser(null);
    setUserOrders([]);
    setActiveDashboardTab('dashboard');
  };

  const handleAdminGatewaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminGatewayPasscode === 'Vijos@Admin' || adminGatewayPasscode === 'Vijos@123') {
      setIsAdminGatewayOpen(false);
      setAdminGatewayPasscode('');
      setAdminGatewayError('');
      router.push('/admin/login');
    } else {
      setAdminGatewayError('Incorrect Security Key. Access denied.');
    }
  };

  const toggleOrderExpand = (id: string) => {
    setExpandedOrderId(prev => (prev === id ? null : id));
  };

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  if (!isMounted) return null;

  return (
    <main className="relative min-h-screen bg-[#FEFDF9] text-[#1C2A43]">
      <Navbar />

      <div className="pt-28 sm:pt-36 pb-20 min-h-[calc(100vh-100px)]">
        <div className="container mx-auto px-4 sm:px-6">
          <AnimatePresence mode="wait">
            {!currentUser ? (
              // Auth Section (Sign In / Sign Up)
              <motion.div
                key="auth-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="max-w-md mx-auto relative mt-8"
              >
                {/* Custom Admin Gateway Trigger */}
                <button
                  onClick={() => setIsAdminGatewayOpen(true)}
                  className="absolute -top-10 right-0 text-gray-300 hover:text-[#D8A452] transition-colors p-2 flex items-center gap-1.5 text-[10px] tracking-luxury"
                  title="Gateway Access"
                >
                  <Key size={12} /> GATEWAY
                </button>

                <div className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-2xl shadow-xl overflow-hidden p-6 sm:p-10 relative">
                  {/* Title */}
                  <div className="text-center mb-8">
                    <span className="text-[10px] tracking-[0.4em] text-[#D8A452] font-black">VIJOS HOUSE</span>
                    <h1 className="text-3xl font-serif tracking-widest mt-1">CUSTOMER ACCESS</h1>
                    <div className="h-[1px] w-12 bg-[#D8A452] mx-auto mt-4" />
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-[#EAE3D5] mb-8">
                    <button
                      onClick={() => { setActiveAuthTab('signin'); setSignInError(''); }}
                      className={`flex-1 pb-4 text-xs tracking-[0.25em] font-bold transition-all text-center ${
                        activeAuthTab === 'signin' ? 'text-[#D8A452] border-b-2 border-[#D8A452]' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      SIGN IN
                    </button>
                    <button
                      onClick={() => { setActiveAuthTab('signup'); setSignUpError(''); }}
                      className={`flex-1 pb-4 text-xs tracking-[0.25em] font-bold transition-all text-center ${
                        activeAuthTab === 'signup' ? 'text-[#D8A452] border-b-2 border-[#D8A452]' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      CREATE ACCOUNT
                    </button>
                  </div>

                  {/* Form Container */}
                  <AnimatePresence mode="wait">
                    {activeAuthTab === 'signin' ? (
                      <motion.form
                        key="signin-form"
                        initial={{ opacity: 0, x: -15 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 15 }}
                        onSubmit={handleSignIn}
                        className="space-y-5"
                      >
                        <div className="space-y-2">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">EMAIL ADDRESS</label>
                          <div className="relative">
                            <Mail size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="email"
                              value={signInEmail}
                              onChange={e => { setSignInEmail(e.target.value); setSignInError(''); }}
                              placeholder="e.g. customer@vijos.com"
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3.5 pl-8 pr-4 text-sm tracking-wide transition-all"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">PASSWORD</label>
                          <div className="relative">
                            <Lock size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type={signInShowPassword ? 'text' : 'password'}
                              value={signInPassword}
                              onChange={e => { setSignInPassword(e.target.value); setSignInError(''); }}
                              placeholder="••••••••"
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3.5 pl-8 pr-12 text-sm tracking-wide transition-all"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setSignInShowPassword(!signInShowPassword)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {signInShowPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        {signInError && (
                          <div className="flex items-center gap-2 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                            <AlertCircle size={16} className="shrink-0" />
                            <span>{signInError}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={signInLoading}
                          className="w-full bg-[#1C2A43] text-white py-4 text-[10px] tracking-[0.35em] font-black hover:bg-[#D8A452] transition-colors rounded-xl shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                        >
                          {signInLoading ? 'AUTHENTICATING...' : 'SIGN IN'} <ArrowRight size={14} />
                        </button>
                      </motion.form>
                    ) : (
                      <motion.form
                        key="signup-form"
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -15 }}
                        onSubmit={handleSignUp}
                        className="space-y-4"
                      >
                        <div className="space-y-1">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">FULL NAME</label>
                          <div className="relative">
                            <User size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={signUpName}
                              onChange={e => { setSignUpName(e.target.value); setSignUpError(''); }}
                              placeholder="e.g. Priya Sharma"
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3 pl-8 pr-4 text-sm tracking-wide transition-all"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">EMAIL ADDRESS</label>
                          <div className="relative">
                            <Mail size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="email"
                              value={signUpEmail}
                              onChange={e => { setSignUpEmail(e.target.value); setSignUpError(''); }}
                              placeholder="e.g. priya@example.com"
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3 pl-8 pr-4 text-sm tracking-wide transition-all"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">PHONE NUMBER</label>
                          <div className="relative">
                            <Phone size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="tel"
                              value={signUpPhone}
                              onChange={e => { setSignUpPhone(e.target.value); setSignUpError(''); }}
                              placeholder="e.g. +91 98765 43210"
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3 pl-8 pr-4 text-sm tracking-wide transition-all"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">PASSWORD</label>
                          <div className="relative">
                            <Lock size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type={signUpShowPassword ? 'text' : 'password'}
                              value={signUpPassword}
                              onChange={e => { setSignUpPassword(e.target.value); setSignUpError(''); }}
                              placeholder="Min 6 characters"
                              minLength={6}
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3 pl-8 pr-12 text-sm tracking-wide transition-all"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setSignUpShowPassword(!signUpShowPassword)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {signUpShowPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] tracking-[0.3em] text-gray-400 font-black">CONFIRM PASSWORD</label>
                          <div className="relative">
                            <Lock size={16} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type={signUpShowPassword ? 'text' : 'password'}
                              value={signUpConfirmPassword}
                              onChange={e => { setSignUpConfirmPassword(e.target.value); setSignUpError(''); }}
                              placeholder="Confirm password"
                              className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3 pl-8 pr-4 text-sm tracking-wide transition-all"
                              required
                            />
                          </div>
                        </div>

                        {signUpError && (
                          <div className="flex items-center gap-2 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                            <AlertCircle size={16} className="shrink-0" />
                            <span>{signUpError}</span>
                          </div>
                        )}

                        {signUpSuccess && (
                          <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                            <CheckCircle size={16} className="shrink-0" />
                            <span>Account created successfully! Switching to sign in...</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={signUpLoading || signUpSuccess}
                          className="w-full bg-[#1C2A43] text-white py-4 text-[10px] tracking-[0.35em] font-black hover:bg-[#D8A452] transition-colors rounded-xl shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
                        >
                          {signUpLoading ? 'CREATING...' : 'REGISTER'} <ArrowRight size={14} />
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ) : (
              // Logged-in Customer Dashboard
              <motion.div
                key="dashboard-panel"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8 mt-4"
              >
                {/* Left Side: Sidebar navigation */}
                <div className="lg:col-span-1 space-y-6">
                  {/* User Overview card */}
                  <div className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-2xl p-6 text-center shadow-sm">
                    <div className="w-20 h-20 bg-[#D8A452]/10 border border-[#D8A452]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-[#D8A452] text-2xl font-serif font-light tracking-widest">
                        {currentUser.name ? currentUser.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : 'U'}
                      </span>
                    </div>
                    <h2 className="text-xl font-serif tracking-widest mb-1 truncate">{currentUser.name}</h2>
                    <p className="text-xs text-gray-400 tracking-wider mb-4 truncate">{currentUser.email}</p>
                    <div className="h-[1px] bg-[#EAE3D5] mb-4" />
                    <p className="text-[10px] text-gray-500 tracking-widest uppercase">Phone: {currentUser.phone || 'N/A'}</p>
                  </div>

                  {/* Navigation List */}
                  <div className="bg-white border border-[#EAE3D5] rounded-2xl overflow-hidden shadow-sm flex flex-col">
                    {[
                      { id: 'dashboard', label: 'DASHBOARD', icon: User },
                      { id: 'orders', label: 'ORDER HISTORY', icon: ShoppingBag, count: userOrders.length },
                      { id: 'wishlist', label: 'WISHLIST', icon: Heart, count: wishlist.length },
                    ].map((tabInfo) => {
                      const IconComponent = tabInfo.icon;
                      return (
                        <button
                          key={tabInfo.id}
                          onClick={() => setActiveDashboardTab(tabInfo.id as any)}
                          className={`flex items-center justify-between px-6 py-4 border-b border-[#EAE3D5] last:border-b-0 text-left text-xs font-bold tracking-[0.2em] transition-colors ${
                            activeDashboardTab === tabInfo.id
                              ? 'bg-[#F8F5EF] text-[#D8A452]'
                              : 'text-gray-500 hover:bg-[#F8F5EF]/50 hover:text-[#1C2A43]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <IconComponent size={16} className={activeDashboardTab === tabInfo.id ? 'text-[#D8A452]' : 'text-gray-400'} />
                            <span>{tabInfo.label}</span>
                          </div>
                          {tabInfo.count !== undefined && (
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeDashboardTab === tabInfo.id ? 'bg-[#D8A452] text-white' : 'bg-gray-100 text-gray-500'}`}>
                              {tabInfo.count}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-6 py-4 text-xs font-bold tracking-[0.2em] text-red-500 hover:bg-red-50/50 transition-colors"
                    >
                      <LogOut size={16} className="text-red-400" />
                      <span>SIGN OUT</span>
                    </button>
                  </div>
                </div>

                {/* Right Side: Tab Panel Content */}
                <div className="lg:col-span-3 bg-white border border-[#EAE3D5] rounded-2xl p-6 sm:p-8 shadow-sm min-h-[450px]">
                  <AnimatePresence mode="wait">
                    {/* Dashboard Summary Tab */}
                    {activeDashboardTab === 'dashboard' && (
                      <motion.div
                        key="dashboard-tab"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-8"
                      >
                        <div>
                          <span className="text-[10px] tracking-[0.3em] text-[#D8A452] font-black uppercase">MEMBERSHIP PORTAL</span>
                          <h2 className="text-3xl font-serif tracking-widest mt-1">Hello, {currentUser.name.split(' ')[0]}</h2>
                          <p className="text-sm text-gray-500 font-light mt-2 leading-relaxed">
                            Welcome to your Vijos Creations account page. Here you can view your recent orders, manage your shipping settings, and check items on your wishlist.
                          </p>
                        </div>

                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                          <div className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-xl p-5 text-center">
                            <Package size={24} className="text-[#D8A452] mx-auto mb-2" strokeWidth={1.5} />
                            <h4 className="text-2xl font-serif text-[#1C2A43] font-semibold">{userOrders.length}</h4>
                            <p className="text-[10px] text-gray-400 tracking-[0.2em] uppercase font-bold mt-1">Total Orders</p>
                          </div>
                          <div className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-xl p-5 text-center">
                            <Heart size={24} className="text-rose-400 mx-auto mb-2" strokeWidth={1.5} />
                            <h4 className="text-2xl font-serif text-[#1C2A43] font-semibold">{wishlist.length}</h4>
                            <p className="text-[10px] text-gray-400 tracking-[0.2em] uppercase font-bold mt-1">Wishlist Items</p>
                          </div>
                          <div className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-xl p-5 text-center">
                            <ShoppingCart size={24} className="text-emerald-500 mx-auto mb-2" strokeWidth={1.5} />
                            <h4 className="text-2xl font-serif text-[#1C2A43] font-semibold">
                              {fmt(userOrders.reduce((sum, order) => sum + (order.total || 0), 0))}
                            </h4>
                            <p className="text-[10px] text-gray-400 tracking-[0.2em] uppercase font-bold mt-1">Total Spent</p>
                          </div>
                        </div>

                        {/* Recent Order Preview */}
                        <div className="border-t border-[#EAE3D5] pt-6">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-serif tracking-widest font-semibold">Recent Activity</h3>
                            {userOrders.length > 0 && (
                              <button
                                onClick={() => setActiveDashboardTab('orders')}
                                className="text-[10px] text-[#D8A452] hover:text-[#B98B42] font-black tracking-widest"
                              >
                                VIEW ALL ORDERS →
                              </button>
                            )}
                          </div>

                          {userOrders.length === 0 ? (
                            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-400 text-sm">
                              No orders placed yet. <br />
                              <button onClick={() => router.push('/shop')} className="text-[#D8A452] underline font-bold mt-2">Browse the Collection</button>
                            </div>
                          ) : (
                            <div className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                              <div className="space-y-1 text-center sm:text-left">
                                <p className="text-[11px] font-bold text-gray-600 tracking-wider">ORDER {userOrders[0].id}</p>
                                <p className="text-[10px] text-gray-400">{new Date(userOrders[0].date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
                              </div>
                              <div className="px-3 py-1 text-[10px] tracking-widest rounded-full border bg-emerald-50 text-emerald-600 border-emerald-100 font-bold uppercase">
                                {userOrders[0].status}
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-semibold">{fmt(userOrders[0].total)}</p>
                                <p className="text-[9px] text-gray-400 tracking-widest">{userOrders[0].items?.length || 0} items</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* Orders Tab */}
                    {activeDashboardTab === 'orders' && (
                      <motion.div
                        key="orders-tab"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-6"
                      >
                        <div>
                          <h2 className="text-2xl font-serif tracking-widest mb-1">Your Order History</h2>
                          <p className="text-xs text-gray-400 tracking-widest">Track current orders and view past details</p>
                        </div>

                        {userOrders.length === 0 ? (
                          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-400 text-sm">
                            <ShoppingBag size={36} className="mx-auto mb-3 text-gray-300" strokeWidth={1.5} />
                            <p className="font-light">You have not placed any orders yet.</p>
                            <button
                              onClick={() => router.push('/shop')}
                              className="mt-4 bg-[#1C2A43] hover:bg-[#D8A452] text-white text-[10px] font-bold tracking-[0.25em] py-3 px-8 transition-colors rounded-lg shadow-sm"
                            >
                              SHOP THE COLLECTION
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {userOrders.map((order) => {
                              const isExpanded = expandedOrderId === order.id;
                              return (
                                <div key={order.id} className="border border-[#EAE3D5] rounded-xl overflow-hidden shadow-sm bg-white">
                                  {/* Order Header */}
                                  <div
                                    onClick={() => toggleOrderExpand(order.id)}
                                    className="bg-[#F8F5EF]/60 hover:bg-[#F8F5EF] cursor-pointer transition-colors p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#EAE3D5]"
                                  >
                                    <div className="flex flex-wrap items-center gap-3">
                                      <div className="bg-white border border-[#EAE3D5] rounded-lg p-2 flex items-center justify-center shrink-0">
                                        <Package size={20} className="text-[#D8A452]" strokeWidth={1.5} />
                                      </div>
                                      <div>
                                        <h4 className="text-xs sm:text-sm font-bold text-gray-700 tracking-wider">ORDER {order.id}</h4>
                                        <p className="text-[10px] text-gray-400 mt-0.5">{new Date(order.date).toLocaleDateString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}</p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-4 sm:gap-6 self-stretch sm:self-auto justify-between sm:justify-end">
                                      <div className="text-right">
                                        <p className="text-sm font-bold text-[#1C2A43]">{fmt(order.total)}</p>
                                        <p className="text-[10px] text-gray-400 mt-0.5">{order.items?.length || 0} items</p>
                                      </div>
                                      <span className={`px-3 py-1 text-[9px] tracking-widest rounded-full border font-bold uppercase ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                                        {order.status}
                                      </span>
                                      <div>
                                        {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Expandable Order Details */}
                                  <AnimatePresence>
                                    {isExpanded && (
                                      <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: 'auto' }}
                                        exit={{ height: 0 }}
                                        className="overflow-hidden border-t border-[#EAE3D5]"
                                      >
                                        <div className="p-4 sm:p-6 bg-white space-y-6">
                                          {/* Items List */}
                                          <div className="space-y-4">
                                            <p className="text-[10px] tracking-[0.25em] text-gray-400 font-bold uppercase">ORDERED ITEMS</p>
                                            {order.items?.map((item: any, idx: number) => (
                                              <div key={idx} className="flex gap-4 items-center justify-between border-b border-gray-100 pb-3 last:border-b-0 last:pb-0">
                                                <div className="flex gap-3 items-center">
                                                  <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-12 h-12 object-cover rounded-lg border border-[#EAE3D5]"
                                                  />
                                                  <div>
                                                    <h5 className="text-xs font-semibold text-gray-700">{item.name}</h5>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">{item.category}</p>
                                                  </div>
                                                </div>
                                                <div className="text-right">
                                                  <p className="text-xs font-semibold">{fmt(item.price)}</p>
                                                  <p className="text-[10px] text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                                                </div>
                                              </div>
                                            ))}
                                          </div>

                                          {/* Address & Payment Info */}
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-gray-100 text-xs">
                                            <div className="space-y-2">
                                              <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold uppercase">DELIVERY ADDRESS</p>
                                              <p className="font-semibold text-gray-700">{order.details?.fullName}</p>
                                              <p className="text-gray-500 leading-relaxed font-light">
                                                {order.address?.street}<br />
                                                {order.address?.city}, {order.address?.state} - {order.address?.zip}<br />
                                                {order.address?.country}
                                              </p>
                                            </div>

                                            <div className="space-y-2">
                                              <p className="text-[9px] tracking-[0.25em] text-gray-400 font-bold uppercase">PAYMENT INFORMATION</p>
                                              <div className="flex items-center gap-2 mt-1">
                                                <span className="font-semibold text-gray-700 capitalize">
                                                  Method: {order.payment?.method === 'qr' ? 'UPI QR Code' : order.payment?.method === 'bank' ? 'Bank Transfer' : order.payment?.method === 'card' ? 'Credit/Debit Card' : 'Unspecified'}
                                                </span>
                                              </div>
                                              <p className="text-gray-400 text-[10px] italic">Verified status will update upon receipt confirmation.</p>
                                            </div>
                                          </div>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* Wishlist Tab */}
                    {activeDashboardTab === 'wishlist' && (
                      <motion.div
                        key="wishlist-tab"
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-6"
                      >
                        <div>
                          <h2 className="text-2xl font-serif tracking-widest mb-1">Your Curated Wishlist</h2>
                          <p className="text-xs text-gray-400 tracking-widest">Your favorite pieces selected for you</p>
                        </div>

                        {wishlist.length === 0 ? (
                          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-400 text-sm">
                            <Heart size={36} className="mx-auto mb-3 text-gray-300" strokeWidth={1.5} />
                            <p className="font-light">Your wishlist is currently empty.</p>
                            <button
                              onClick={() => router.push('/shop')}
                              className="mt-4 bg-[#1C2A43] hover:bg-[#D8A452] text-white text-[10px] font-bold tracking-[0.25em] py-3 px-8 transition-colors rounded-lg shadow-sm"
                            >
                              EXPLORE PRODUCTS
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {initialProducts
                              .filter((prod: any) => wishlist.includes(prod.id))
                              .map((product: any) => (
                                <div key={product.id} className="border border-[#EAE3D5] rounded-xl overflow-hidden shadow-sm bg-white hover:shadow-md transition-shadow flex flex-col justify-between">
                                  <div>
                                    <div className="relative aspect-square w-full bg-beige">
                                      <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                      />
                                      <button
                                        onClick={() => toggleWishlist(product.id)}
                                        className="absolute top-3 right-3 bg-white/80 hover:bg-white text-rose-500 p-2 rounded-full shadow-sm hover:scale-105 transition-transform"
                                        title="Remove from wishlist"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                    <div className="p-4 space-y-1">
                                      <span className="text-[9px] tracking-[0.2em] text-[#D8A452] font-bold uppercase">{product.category}</span>
                                      <h4 className="text-sm font-semibold text-gray-700 truncate">{product.name}</h4>
                                      <p className="text-xs text-gray-500 font-serif">{fmt(product.price)}</p>
                                    </div>
                                  </div>
                                  <div className="p-4 pt-0">
                                    <button
                                      onClick={() => {
                                        addToCart({
                                          id: product.id,
                                          name: product.name,
                                          price: product.price,
                                          image: product.image,
                                          quantity: 1,
                                          category: product.category
                                        });
                                      }}
                                      className="w-full bg-[#1C2A43] hover:bg-[#D8A452] text-white py-2.5 text-[9px] font-bold tracking-[0.25em] rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                      <ShoppingCart size={12} /> ADD TO BAG
                                    </button>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Admin Gateway Passcode Modal */}
      <AnimatePresence>
        {isAdminGatewayOpen && (
          <div className="fixed inset-0 z-[10005] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsAdminGatewayOpen(false); setAdminGatewayError(''); setAdminGatewayPasscode(''); }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#F8F5EF] border border-[#EAE3D5] rounded-2xl w-full max-w-sm p-6 relative z-10 shadow-2xl"
            >
              <button
                onClick={() => { setIsAdminGatewayOpen(false); setAdminGatewayError(''); setAdminGatewayPasscode(''); }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={18} />
              </button>

              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-full bg-[#D8A452]/10 border border-[#D8A452]/20 flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck size={22} className="text-[#D8A452]" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-serif tracking-widest">ADMIN GATEWAY</h3>
                <p className="text-[10px] text-gray-400 tracking-widest mt-1">Authorised Personnel Only</p>
              </div>

              <form onSubmit={handleAdminGatewaySubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] tracking-[0.25em] text-gray-400 font-bold uppercase">SECURITY KEY</label>
                  <input
                    type="password"
                    value={adminGatewayPasscode}
                    onChange={e => { setAdminGatewayPasscode(e.target.value); setAdminGatewayError(''); }}
                    placeholder="Enter security key"
                    className="w-full bg-transparent border-b border-[#EAE3D5] focus:border-[#D8A452] outline-none py-3 text-sm tracking-wide"
                    required
                    autoFocus
                  />
                </div>

                {adminGatewayError && (
                  <p className="text-[10px] text-red-500 tracking-wider text-center">{adminGatewayError}</p>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#1C2A43] hover:bg-[#D8A452] text-white py-3.5 text-[9px] tracking-[0.3em] font-black rounded-lg transition-colors shadow-sm"
                >
                  ENTER GATEWAY
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
}
