"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [orderId, setOrderId] = useState<string>("");
  const [paymentId, setPaymentId] = useState<string>("");

  useEffect(() => {
    const oid = searchParams.get("order_id");
    const pid = searchParams.get("payment_id");

    if (oid) setOrderId(oid);
    if (pid) setPaymentId(pid);

    if (!oid && !pid) {
      const orders = JSON.parse(localStorage.getItem("vijos_orders") || "[]");
      if (orders.length > 0) {
        const latest = orders[0];
        setOrderId(latest.id);
        setPaymentId(latest.payment?.razorpayPaymentId || "");
      } else {
        router.push("/");
      }
    }
  }, [searchParams, router]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-lg mx-auto space-y-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="flex justify-center"
        >
          <div className="w-24 h-24 rounded-full bg-emerald-50 flex items-center justify-center">
            <CheckCircle size={56} className="text-emerald-500" strokeWidth={1.5} />
          </div>
        </motion.div>

        <div className="space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-widest"
          >
            Order Confirmed!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-sm sm:text-base text-gray-500 tracking-widest"
          >
            Thank you for your purchase. Your handcrafted masterpiece will be prepared with care.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-beige/50 border border-beige-dark rounded-2xl p-6 space-y-3 text-left"
        >
          {orderId && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono font-bold text-primary">{orderId}</span>
            </div>
          )}
          {paymentId && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Payment ID</span>
              <span className="font-mono font-bold text-primary">{paymentId}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span className="font-bold text-emerald-600">Processing</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            href="/track-order"
            className="premium-button flex items-center justify-center gap-3"
          >
            <Package size={16} />
            Track Order
          </Link>
          <Link
            href="/shop"
            className="flex items-center justify-center gap-2 px-8 py-4 text-xs tracking-widest border border-beige-dark hover:bg-beige transition-colors"
          >
            Continue Shopping <ArrowRight size={16} />
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <main className="relative min-h-screen page-top bg-background">
      <Navbar />
      <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full" /></div>}>
        <OrderSuccessContent />
      </Suspense>
      <Footer />
    </main>
  );
}
