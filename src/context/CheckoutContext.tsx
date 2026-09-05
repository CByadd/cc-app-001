"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
}

interface CheckoutData {
  details: {
    fullName: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  payment: {
    method: "qr" | "bank" | "card" | "razorpay" | "";
    razorpayPaymentId?: string;
  };
}

interface CheckoutContextType {
  data: CheckoutData;
  step: number;
  nextStep: () => void;
  prevStep: () => void;
  updateDetails: (details: Partial<CheckoutData["details"]>) => void;
  updateAddress: (address: Partial<CheckoutData["address"]>) => void;
  updatePayment: (payment: Partial<CheckoutData["payment"]>) => void;
  finalizeOrder: (cartItems: CartItem[], cartTotal: number, razorpayPaymentId?: string, razorpayOrderId?: string, razorpaySignature?: string) => void;
  setStep: (step: number) => void;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

export const CheckoutProvider = ({ children }: { children: ReactNode }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<CheckoutData>({
    details: { fullName: "", email: "", phone: "" },
    address: { street: "", city: "", state: "", zip: "", country: "India" },
    payment: { method: "" },
  });

  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const updateDetails = (details: Partial<CheckoutData["details"]>) => {
    setData((prev) => ({ ...prev, details: { ...prev.details, ...details } }));
  };

  const updateAddress = (address: Partial<CheckoutData["address"]>) => {
    setData((prev) => ({ ...prev, address: { ...prev.address, ...address } }));
  };

  const updatePayment = (payment: Partial<CheckoutData["payment"]>) => {
    setData((prev) => ({ ...prev, payment: { ...prev.payment, ...payment } }));
  };

  const finalizeOrder = (cartItems: CartItem[], cartTotal: number, razorpayPaymentId?: string, razorpayOrderId?: string, razorpaySignature?: string) => {
    const existingOrders = JSON.parse(localStorage.getItem('vijos_orders') || '[]');
    const newOrder = {
      ...data,
      id: `ORD-${Date.now()}`,
      date: new Date().toISOString(),
      status: razorpayPaymentId ? 'Processing' : 'Pending Verification',
      items: cartItems,
      total: cartTotal,
      payment: {
        ...data.payment,
        method: razorpayPaymentId ? ('razorpay' as const) : data.payment.method,
        ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
        ...(razorpayOrderId ? { razorpayOrderId } : {}),
        ...(razorpaySignature ? { razorpaySignature } : {}),
      }
    };
    localStorage.setItem('vijos_orders', JSON.stringify([newOrder, ...existingOrders]));
  };

  return (
    <CheckoutContext.Provider
      value={{
        data,
        step,
        nextStep,
        prevStep,
        updateDetails,
        updateAddress,
        updatePayment,
        finalizeOrder,
        setStep,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (!context) {
    throw new Error("useCheckout must be used within a CheckoutProvider");
  }
  return context;
};
