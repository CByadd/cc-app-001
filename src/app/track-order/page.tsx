"use client";

import React, { useState, useEffect } from 'react';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search, Package, Sparkles, Truck, CheckCircle2, MapPin, XCircle, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Check if there's a redirected order from checkout
  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('vijos_orders') || '[]');
    if (savedOrders.length > 0) {
      // Auto-load the latest order for convenience
      const latest = savedOrders[0];
      setOrderId(latest.id);
      setEmail(latest.details.email);
      loadOrderDetails(latest.id, latest.details.email, savedOrders);
    }
  }, []);

  const loadOrderDetails = (searchId: string, searchEmail: string, ordersList: any[]) => {
    const match = ordersList.find(
      (o: any) =>
        o.id.toLowerCase().trim() === searchId.toLowerCase().trim() &&
        o.details.email.toLowerCase().trim() === searchEmail.toLowerCase().trim()
    );

    if (match) {
      setTrackingData(match);
      setErrorMessage('');
    } else {
      setTrackingData(null);
      setErrorMessage('No order found matching this Order ID and Email.');
    }
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setTimeout(() => {
      const savedOrders = JSON.parse(localStorage.getItem('vijos_orders') || '[]');
      loadOrderDetails(orderId, email, savedOrders);
      setLoading(false);
    }, 800);
  };

  const handleCancelOrder = () => {
    if (!trackingData) return;
    const confirmCancel = window.confirm("Are you sure you want to cancel this order? This action cannot be undone.");
    if (confirmCancel) {
      const savedOrders = JSON.parse(localStorage.getItem('vijos_orders') || '[]');
      const updatedOrders = savedOrders.map((o: any) => {
        if (o.id === trackingData.id) {
          return { ...o, status: 'Cancelled' };
        }
        return o;
      });
      localStorage.setItem('vijos_orders', JSON.stringify(updatedOrders));
      setTrackingData((prev: any) => ({ ...prev, status: 'Cancelled' }));
      
      // Update admin orders list state too if stored separately
      alert("Order cancelled successfully.");
    }
  };

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  // Generate vertical timeline steps based on status
  const getTimelineSteps = (status: string, date: string) => {
    const parsedDate = new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    
    if (status === 'Cancelled') {
      return [
        { name: 'Order Placed', description: 'Your order request was confirmed.', date: parsedDate, completed: true },
        { name: 'Order Cancelled', description: 'This order was cancelled by the customer.', date: 'Cancelled', completed: false, active: true, error: true }
      ];
    }

    const steps = [
      { name: 'Order Confirmed', description: 'Your masterpiece order is validated.', date: parsedDate, completed: true },
      { 
        name: 'Sourcing Stones', 
        description: 'Selecting the perfect natural stones for your piece.', 
        date: status === 'Delivered' || status === 'Shipped' ? 'Completed' : (status === 'Processing' ? 'In Progress' : 'Pending'), 
        completed: status === 'Delivered' || status === 'Shipped',
        active: status === 'Processing'
      },
      { 
        name: 'Handcrafting & QC', 
        description: 'Our master artisans are forging and setting your jewellery.', 
        date: status === 'Delivered' || status === 'Shipped' ? 'Completed' : (status === 'Pending Verification' ? 'In Progress' : 'Pending'), 
        completed: status === 'Delivered' || status === 'Shipped',
        active: status === 'Pending Verification'
      },
      { 
        name: 'Dispatched', 
        description: 'Securely packaged and fully insured shipping to your doorstep.', 
        date: status === 'Delivered' ? 'Completed' : (status === 'Shipped' ? 'In Progress' : 'Pending'), 
        completed: status === 'Delivered',
        active: status === 'Shipped'
      },
      { 
        name: 'Delivered', 
        description: 'Enjoy your beautiful handcrafted legacy piece.', 
        date: status === 'Delivered' ? 'Completed' : 'Pending', 
        completed: status === 'Delivered',
        active: false
      }
    ];

    return steps;
  };

  const steps = trackingData ? getTimelineSteps(trackingData.status, trackingData.date) : [];

  return (
    <main className="relative min-h-screen page-top bg-white">
      <Navbar />

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 max-w-6xl">
        <div className="text-center mb-10 sm:mb-16 space-y-4 sm:space-y-6">
          <h2 className="text-sm tracking-[0.4em] text-primary font-medium">Concierge</h2>
          <h1 className="page-heading">TRACK ORDER</h1>
          <p className="text-gray-500 font-light max-w-xl mx-auto tracking-widest text-[10px]">
            Follow the journey of your ornament from the artisan's bench to your doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">
          {/* Form Side */}
          <div className="lg:col-span-4">
            <div className="bg-beige/40 p-6 sm:p-8 space-y-8 border border-beige-dark rounded-2xl shadow-sm">
              <div className="space-y-3">
                <h3 className="text-xl font-serif tracking-widest">Tracking Details</h3>
                <p className="text-xs text-gray-500 font-light tracking-widest leading-relaxed">
                  Please enter the credentials provided in your confirmation.
                </p>
              </div>

              <form onSubmit={handleTrack} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Order ID</label>
                  <input 
                    type="text" 
                    required
                    placeholder="E.G. ORD-1782747386463" 
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="w-full bg-white border border-beige-dark rounded-xl py-3 px-4 text-xs tracking-widest focus:border-primary transition-colors outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold ml-1">Email Address</label>
                  <input 
                    type="email" 
                    required
                    placeholder="YOUR@EMAIL.COM" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-beige-dark rounded-xl py-3 px-4 text-xs tracking-widest focus:border-primary transition-colors outline-none"
                  />
                </div>

                {errorMessage && (
                  <p className="text-xs font-semibold text-rose-600 tracking-wide">{errorMessage}</p>
                )}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full premium-button flex items-center justify-center gap-3 py-4 disabled:opacity-50 text-xs font-bold"
                >
                  {loading ? 'Consulting Records...' : (
                    <>Track Journey <Search size={15} /></>
                  )}
                </button>
              </form>

              <div className="pt-6 border-t border-beige-dark">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 bg-white flex items-center justify-center text-primary border border-beige-dark rounded-xl">
                    <MapPin size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h4 className="text-[10px] tracking-widest font-bold">Concierge Help</h4>
                    <p className="text-[10px] text-gray-400 tracking-widest">Connect for updates</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Result Side */}
          <div className="lg:col-span-8">
            {trackingData ? (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8 bg-white border border-beige-dark rounded-2xl p-6 sm:p-10 shadow-sm"
              >
                {/* Header Block */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 border-b border-beige-dark pb-6">
                  <div className="space-y-2">
                    <span className="text-[10px] text-primary tracking-[0.3em] font-bold">Order ID: {trackingData.id}</span>
                    <h3 className={`text-2xl font-serif tracking-widest ${trackingData.status === 'Cancelled' ? 'text-rose-600' : 'text-foreground'}`}>
                      {trackingData.status.toUpperCase()}
                    </h3>
                    <p className="text-[10px] text-gray-400 tracking-widest">
                      Placed on: {new Date(trackingData.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:items-end">
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400 tracking-[0.3em] font-bold block mb-1">Estimated Delivery</span>
                      <p className="text-sm font-semibold tracking-widest">
                        {trackingData.status === 'Cancelled' ? 'N/A' : (trackingData.estimatedDelivery || '7-14 Business Days')}
                      </p>
                    </div>
                    {/* Cancellation Action - Flipkart style */}
                    {(trackingData.status === 'Pending Verification' || trackingData.status === 'Processing') && (
                      <button 
                        onClick={handleCancelOrder}
                        className="border border-rose-600 text-rose-600 px-5 py-2 text-[10px] tracking-widest font-bold hover:bg-rose-600 hover:text-white transition-colors duration-300 rounded-lg"
                      >
                        CANCEL ORDER
                      </button>
                    )}
                  </div>
                </div>

                {/* Grid layout: Left is timeline, Right is order items & totals */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                  {/* Timeline */}
                  <div className="space-y-0 relative pl-2">
                    <div className="absolute left-[21px] top-4 bottom-4 w-[1px] bg-beige-dark" />
                    
                    {steps.map((step: any, i: number) => (
                      <div key={i} className="relative flex gap-4 pb-8 last:pb-0">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center z-10 relative bg-white transition-colors duration-500 ${
                          step.completed ? 'border-primary text-primary' : 
                          step.active ? (step.error ? 'border-rose-600 text-rose-600 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.2)]' : 'border-primary text-primary animate-pulse shadow-[0_0_15px_rgba(197,160,89,0.3)]') : 
                          'border-beige-dark text-gray-300'
                        }`}>
                          {step.completed ? <CheckCircle2 size={16} /> : (
                            step.error ? <XCircle size={16} /> :
                            i === 0 ? <Package size={14} /> : 
                            i === 1 ? <Sparkles size={14} /> : 
                            i === 2 ? <Package size={14} /> : 
                            <Truck size={14} />
                          )}
                        </div>
                        
                        <div className="space-y-1 pt-1 flex-1">
                          <div className="flex justify-between items-center">
                            <h4 className={`text-xs tracking-widest font-bold ${step.active ? (step.error ? 'text-rose-600' : 'text-primary') : 'text-gray-800'}`}>
                              {step.name}
                            </h4>
                            <span className={`text-[8px] tracking-widest font-medium px-2 py-0.5 border ${
                              step.error ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-beige-light border-beige-dark text-gray-400'
                            }`}>
                              {step.date}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 font-light tracking-widest leading-relaxed max-w-xs">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Items & Summary */}
                  <div className="bg-beige/25 rounded-2xl p-5 border border-beige-dark space-y-4 h-fit">
                    <h4 className="text-[10px] tracking-[0.25em] font-bold text-gray-500 uppercase">Order Summary</h4>
                    <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                      {trackingData.items?.map((item: any) => (
                        <div key={item.id} className="flex gap-3 items-center text-xs">
                          <img src={item.image} alt={item.name} className="w-10 h-10 object-cover border border-beige-dark rounded-lg bg-white" />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold truncate text-[11px]">{item.name}</p>
                            <p className="text-[9px] text-gray-400">Qty: {item.quantity} × {fmt(item.price)}</p>
                          </div>
                          <p className="font-bold text-[11px]">{fmt(item.price * item.quantity)}</p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-beige-dark pt-3 space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Payment Mode</span>
                        <span className="font-bold uppercase tracking-wider text-primary text-[10px]">{trackingData.payment?.method || 'razorpay'}</span>
                      </div>
                      {trackingData.payment?.razorpayPaymentId && (
                        <div className="flex justify-between">
                          <span className="text-gray-400">Payment ID</span>
                          <span className="font-bold text-[9px] tracking-wider text-gray-500">{trackingData.payment.razorpayPaymentId}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-beige-dark pt-3 font-bold text-sm text-foreground">
                        <span>Total Paid</span>
                        <span className="text-primary">{fmt(trackingData.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-beige/10 p-4 border border-dashed border-beige-dark text-center italic text-[11px] text-gray-400 tracking-wider">
                  "Every piece at Vijos is handcrafted with patience. We appreciate your journey with us."
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-16 border border-beige-dark border-dashed space-y-6 text-center opacity-50 bg-beige/5 rounded-2xl min-h-[350px]">
                <div className="w-16 h-16 bg-beige-light rounded-full flex items-center justify-center text-gray-300">
                  <Truck size={32} strokeWidth={1} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-serif tracking-widest">Order Journey</h3>
                  <p className="text-[10px] text-gray-400 tracking-widest max-w-[280px] mx-auto">Enter your tracking details to visualize the handcrafted progress of your items.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
