"use client";

import React, { useState, useCallback, useRef } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckoutProvider, useCheckout } from "@/context/CheckoutContext";
import { useCart } from "@/context/CartContext";
import { useShipping } from "@/hooks/useShipping";
import StepIndicator from "@/components/checkout/StepIndicator";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ShieldCheck, Lock, MapPin, User, CreditCard, ShoppingBag,
  AlertCircle, CheckCircle, Loader2, ChevronDown, ChevronUp
} from "lucide-react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      on: (event: string, handler: (response: Record<string, unknown>) => void) => void;
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutContent() {
  const { step, nextStep, prevStep, data, updateDetails, updateAddress, updatePayment, finalizeOrder } = useCheckout();
  const { cart, cartTotal, clearCart } = useCart();
  const {
    shippingCharge, shippingMethodName, shippingDeliveryTime, freeShippingThreshold,
    shippingEnabled, loading: shippingLoading,
  } = useShipping(cartTotal);
  const router = useRouter();
  const [orderSummaryOpen, setOrderSummaryOpen] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const processingRef = useRef(false);

  const grandTotal = cartTotal + shippingCharge;

  const handleRazorpayPayment = useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;
    setIsPlacing(true);
    setErrorMessage(null);

    console.log("[CHECKOUT] Starting payment flow", {
      cartItems: cart.length,
      grandTotal,
      grandTotalPaise: Math.round(grandTotal * 100),
    });

    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        setErrorMessage("Failed to load Razorpay payment gateway. Please check your internet connection and try again.");
        setIsPlacing(false);
        processingRef.current = false;
        return;
      }
      console.log("[CHECKOUT] Razorpay script loaded");

      if (cart.length === 0) {
        setErrorMessage("Your cart is empty. Please add items before proceeding.");
        setIsPlacing(false);
        processingRef.current = false;
        return;
      }

      console.log("[CHECKOUT] Creating order...");
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(grandTotal * 100),
          currency: "INR",
          receipt: `receipt_checkout_${Date.now()}`,
          notes: {
            customer_name: data.details.fullName,
            customer_email: data.details.email,
            customer_phone: data.details.phone,
          },
        }),
      });

      const orderData = await orderRes.json();
      console.log("[CHECKOUT] Order response:", orderData);

      if (!orderRes.ok) {
        throw new Error(orderData.error || "Failed to create payment order");
      }

      const { order_id, amount, currency } = orderData;
      console.log("[CHECKOUT] Order created:", { order_id, amount, currency });

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      if (!razorpayKey) {
        throw new Error("Payment gateway configuration error. Please contact support.");
      }

      console.log("[CHECKOUT] Opening Razorpay checkout with key:", razorpayKey.substring(0, 8) + "***");

      const options: Record<string, unknown> = {
        key: razorpayKey,
        amount,
        currency,
        order_id,
        name: "Vijos Creations",
        description: `Order of ${cart.length} ${cart.length === 1 ? "item" : "items"} | ${Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(grandTotal)}`,
        image: "/favicon.ico",
        prefill: {
          name: data.details.fullName,
          email: data.details.email,
          contact: data.details.phone,
        },
        theme: { color: "#D8A452" },
        modal: {
          ondismiss: () => {
            console.log("[CHECKOUT] Modal dismissed");
            setIsPlacing(false);
            processingRef.current = false;
            setErrorMessage("Payment cancelled. You can try again when ready.");
          },
        },
        handler: async function (response: Record<string, unknown>) {
          console.log("[CHECKOUT] Payment handler called with:", {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature ? (response.razorpay_signature as string).substring(0, 10) + "..." : "MISSING",
          });

          try {
            if (!response.razorpay_payment_id || !response.razorpay_order_id || !response.razorpay_signature) {
              throw new Error("Missing payment response fields from Razorpay");
            }

            console.log("[CHECKOUT] Verifying payment...");
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            console.log("[CHECKOUT] Verification response:", verifyData);

            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.error || "Payment signature verification failed");
            }

            console.log("[CHECKOUT] Payment verified, saving order...");
            finalizeOrder(cart, grandTotal, String(response.razorpay_payment_id), String(response.razorpay_order_id), String(response.razorpay_signature));
            clearCart();
            setIsPlacing(false);
            processingRef.current = false;

            const pid = String(response.razorpay_payment_id);
            const oid = String(response.razorpay_order_id);
            console.log("[CHECKOUT] Redirecting to success: order_id=" + oid + " payment_id=" + pid);
            router.push(`/order-success?order_id=${oid}&payment_id=${pid}`);
          } catch (err: unknown) {
            const error = err as Error;
            console.error("[CHECKOUT] Payment handler error:", error.message);
            setIsPlacing(false);
            processingRef.current = false;
            router.push(`/payment-failed?error=${encodeURIComponent(error.message)}`);
          }
        },
        retry: { enabled: true, max_count: 3 },
        redirect: false,
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", function (response: Record<string, unknown>) {
        const error = response.error as Record<string, unknown> | undefined;
        const errorMsg = error?.description
          ? String(error.description)
          : error?.code
            ? `Error code: ${String(error.code)}`
            : "Something went wrong. Please try again.";
        console.error("[CHECKOUT] Payment failed:", errorMsg);
        setIsPlacing(false);
        processingRef.current = false;
        router.push(`/payment-failed?error=${encodeURIComponent(errorMsg)}`);
      });

      console.log("[CHECKOUT] Opening Razorpay modal...");
      rzp.open();
    } catch (err: unknown) {
      const error = err as Error;
      console.error("[CHECKOUT] Fatal error:", error.message);
      setErrorMessage(error.message || "An unexpected error occurred. Please try again.");
      setIsPlacing(false);
      processingRef.current = false;
    }
  }, [cart, cartTotal, grandTotal, data, finalizeOrder, clearCart, router]);

  const fmt = (n: number) =>
    Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  if (cart.length === 0 && step === 3) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
        <ShoppingBag size={48} className="mx-auto text-gray-300" strokeWidth={1} />
        <h2 className="text-2xl sm:text-3xl font-serif tracking-widest">Your cart is empty</h2>
        <p className="text-sm sm:text-base text-gray-400">Add items to your cart before checking out.</p>
        <button onClick={() => router.push("/shop")} className="premium-button">
          Browse Collection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="text-center mb-8 sm:mb-12 space-y-4">
        <h2 className="text-xs sm:text-sm tracking-[0.4em] text-primary font-semibold uppercase">Secure Checkout</h2>
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif tracking-widest">Complete Your Order</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2">
          <StepIndicator currentStep={step} />

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3"
            >
              <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm sm:text-base text-red-600">{errorMessage}</p>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User size={18} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif tracking-widest">Personal Details</h2>
                    <p className="text-xs sm:text-sm text-gray-400 tracking-widest">Your contact information</p>
                  </div>
                </div>
                <div className="space-y-5 max-w-xl">
                  {[
                    { label: "Full Name", key: "fullName", type: "text", placeholder: "e.g. Priya Sharma" },
                    { label: "Email Address", key: "email", type: "email", placeholder: "priya@example.com" },
                    { label: "Phone Number", key: "phone", type: "tel", placeholder: "+91 98765 43210" },
                  ].map(({ label, key, type, placeholder }) => (
                    <div key={key} className="space-y-2">
                      <label className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-bold">{label.toUpperCase()}</label>
                      <input
                        type={type}
                        value={(data.details as Record<string, string>)[key]}
                        onChange={(e) => updateDetails({ [key]: e.target.value } as never)}
                        placeholder={placeholder}
                        className="premium-input text-sm sm:text-base"
                        required
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-start mt-8">
                  <button
                    onClick={() => { setErrorMessage(null); nextStep(); }}
                    disabled={!data.details.fullName || !data.details.email || !data.details.phone}
                    className="premium-button flex items-center gap-3 group disabled:opacity-40 min-h-[48px]"
                  >
                    Continue to Shipping <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin size={18} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif tracking-widest">Shipping Address</h2>
                    <p className="text-xs sm:text-sm text-gray-400 tracking-widest">Where to deliver your order</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-xl">
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-bold">STREET ADDRESS</label>
                    <input type="text" value={data.address.street} onChange={(e) => updateAddress({ street: e.target.value })} placeholder="House No, Building, Area, Street" className="premium-input text-sm sm:text-base" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-bold">CITY</label>
                    <input type="text" value={data.address.city} onChange={(e) => updateAddress({ city: e.target.value })} placeholder="City" className="premium-input text-sm sm:text-base" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-bold">STATE</label>
                    <input type="text" value={data.address.state} onChange={(e) => updateAddress({ state: e.target.value })} placeholder="State" className="premium-input text-sm sm:text-base" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-bold">PIN CODE</label>
                    <input type="text" value={data.address.zip} onChange={(e) => updateAddress({ zip: e.target.value })} placeholder="e.g. 400001" className="premium-input text-sm sm:text-base" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] sm:text-xs tracking-[0.3em] text-gray-400 font-bold">COUNTRY</label>
                    <input type="text" value={data.address.country} onChange={(e) => updateAddress({ country: e.target.value })} className="premium-input text-sm sm:text-base" />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 mt-8">
                  <button onClick={prevStep} className="flex items-center justify-center gap-2 px-8 py-4 text-xs sm:text-sm tracking-widest border border-beige-dark hover:bg-beige transition-colors min-h-[48px]">
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button onClick={() => { setErrorMessage(null); nextStep(); }} disabled={!data.address.street || !data.address.city || !data.address.zip} className="premium-button flex items-center gap-3 group disabled:opacity-40 min-h-[48px]">
                    Continue to Payment <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <CreditCard size={18} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif tracking-widest">Payment</h2>
                    <p className="text-xs sm:text-sm text-gray-400 tracking-widest">Complete your secure payment</p>
                  </div>
                </div>

                <div className="max-w-xl bg-beige border border-beige-dark rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center shrink-0">
                      <ShieldCheck size={24} className="text-primary" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold tracking-widest text-foreground">Razorpay Secure Checkout</h4>
                      <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mt-1">
                        Pay securely using Credit/Debit Cards, Netbanking, UPI, Wallets, or PayLater.
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-beige-dark pt-4 space-y-3 text-xs sm:text-sm">
                    <div className="flex justify-between items-center text-[10px] sm:text-xs tracking-widest text-gray-400 font-bold uppercase">
                      <span>Gateway Mode</span>
                      <span className="text-primary">LIVE MODE</span>
                    </div>
                    <div className="flex justify-between items-center font-serif text-base sm:text-lg">
                      <span className="text-gray-500">Payable Amount</span>
                      <span className="font-bold text-primary">{fmt(grandTotal)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] sm:text-xs text-gray-400">
                      <span>Items ({cart.length})</span>
                      <span>{cart.reduce((s, i) => s + i.quantity, 0)} units</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mt-8">
                  <button
                    onClick={prevStep}
                    disabled={isPlacing}
                    className="flex items-center justify-center gap-2 px-8 py-4 text-xs sm:text-sm tracking-widest border border-beige-dark hover:bg-beige transition-colors disabled:opacity-30 min-h-[48px]"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button
                    onClick={handleRazorpayPayment}
                    disabled={isPlacing}
                    className="premium-button flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px]"
                  >
                    {isPlacing ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Lock size={15} />
                        Pay with Razorpay — {fmt(grandTotal)}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-1">
          <button
            className="lg:hidden w-full flex items-center justify-between bg-beige p-4 rounded-xl border border-beige-dark mb-4"
            onClick={() => setOrderSummaryOpen(!orderSummaryOpen)}
          >
            <span className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-widest">
              <ShoppingBag size={16} className="text-primary" />
              Order Summary ({cart.length} items)
            </span>
            <div className="flex items-center gap-2">
              <span className="text-primary font-bold">{fmt(grandTotal)}</span>
              {orderSummaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </button>

          <div className={`space-y-4 ${orderSummaryOpen ? "block" : "hidden lg:block"}`}>
            <div className="bg-beige/50 border border-beige-dark rounded-2xl p-5 sm:p-6 space-y-4">
              <h3 className="text-xs sm:text-sm tracking-[0.3em] font-bold text-foreground uppercase">Order Summary</h3>

              <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-white rounded-xl overflow-hidden border border-beige-dark flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold truncate">{item.name}</p>
                      <p className="text-[10px] sm:text-xs text-gray-400">{item.category}</p>
                      <p className="text-[10px] sm:text-xs text-primary font-bold">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-foreground">{fmt(Number(item.price) * item.quantity)}</p>
                  </div>
                ))}
                {cart.length === 0 && (
                  <p className="text-xs sm:text-sm text-gray-400 italic text-center py-4">No items in cart</p>
                )}
              </div>

              <div className="border-t border-beige-dark pt-4 space-y-2">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-bold">{fmt(cartTotal)}</span>
                </div>
                {shippingLoading ? (
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-500">Shipping</span>
                    <span className="text-gray-400"><Loader2 size={12} className="animate-spin inline" /></span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-gray-500">Shipping</span>
                      <span className={`font-bold ${shippingCharge === 0 ? 'text-emerald-600' : ''}`}>
                        {shippingCharge === 0 ? 'FREE' : fmt(shippingCharge)}
                      </span>
                    </div>
                    {shippingCharge === 0 && cartTotal > 0 && (
                      <p className="text-[9px] sm:text-[10px] text-emerald-600 tracking-widest">✓ Free shipping on orders above {fmt(freeShippingThreshold)}</p>
                    )}
                    {shippingCharge > 0 && (
                      <p className="text-[9px] sm:text-[10px] text-gray-400 tracking-widest">{shippingMethodName} — {shippingDeliveryTime}</p>
                    )}
                    {shippingCharge > 0 && freeShippingThreshold > 0 && cartTotal < freeShippingThreshold && (
                      <p className="text-[9px] sm:text-[10px] text-amber-600 tracking-widest">Add {fmt(freeShippingThreshold - cartTotal)} more for free shipping</p>
                    )}
                  </>
                )}
                <div className="flex justify-between text-sm sm:text-base font-bold border-t border-beige-dark pt-3 mt-2">
                  <span>Total</span>
                  <span className="text-primary">{fmt(grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="bg-beige/30 border border-beige-dark rounded-xl p-4 space-y-2">
              {["Secure & encrypted checkout", "Complimentary gift packaging", "7-day easy returns"].map((badge) => (
                <p key={badge} className="text-[10px] sm:text-xs text-gray-500 tracking-wide flex items-center gap-2">
                  <CheckCircle size={10} className="text-primary" /> {badge}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <CheckoutProvider>
      <main className="relative min-h-screen page-top bg-background">
        <Navbar />
        <CheckoutContent />
        <Footer />
      </main>
    </CheckoutProvider>
  );
}
