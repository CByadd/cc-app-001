"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { XCircle, RefreshCw, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const msg = searchParams.get("error");
    if (msg) {
      setErrorMessage(decodeURIComponent(msg));
    }
  }, [searchParams]);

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
          <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center">
            <XCircle size={56} className="text-red-400" strokeWidth={1.5} />
          </div>
        </motion.div>

        <div className="space-y-4">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif tracking-widest"
          >
            Payment Failed
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-sm sm:text-base text-gray-500 tracking-widest"
          >
            {errorMessage || "Your payment could not be processed. Please try again."}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-beige/50 border border-beige-dark rounded-2xl p-6 space-y-3 text-left"
        >
          <p className="text-xs text-gray-500 tracking-widest">
            Common reasons for payment failure:
          </p>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-red-400 mt-0.5">•</span>
              <span>Insufficient balance or card limit</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 mt-0.5">•</span>
              <span>Incorrect UPI PIN, OTP, or card details</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 mt-0.5">•</span>
              <span>Transaction timed out or cancelled</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 mt-0.5">•</span>
              <span>Bank server temporarily unavailable</span>
            </li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            href="/checkout"
            className="premium-button flex items-center justify-center gap-3"
          >
            <RefreshCw size={16} />
            Try Again
          </Link>
          <Link
            href="/cart"
            className="flex items-center justify-center gap-2 px-8 py-4 text-xs tracking-widest border border-beige-dark hover:bg-beige transition-colors"
          >
            <ArrowLeft size={16} /> Back to Cart
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <main className="relative min-h-screen page-top bg-background">
      <Navbar />
      <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full" /></div>}>
        <PaymentFailedContent />
      </Suspense>
      <Footer />
    </main>
  );
}
