"use client";

import { useState, useEffect, useCallback } from "react";

interface ShippingState {
  shippingCharge: number;
  shippingMethodName: string;
  shippingDeliveryTime: string;
  freeShippingThreshold: number;
  shippingEnabled: boolean;
  remainingForFree: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useShipping(cartTotal: number): ShippingState {
  const [shippingCharge, setShippingCharge] = useState(0);
  const [shippingMethodName, setShippingMethodName] = useState("Free");
  const [shippingDeliveryTime, setShippingDeliveryTime] = useState("");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(999);
  const [shippingEnabled, setShippingEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShippingData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const settingsRes = await fetch("/api/shipping/settings", { cache: "no-store" });
      if (!settingsRes.ok) throw new Error("Failed to fetch shipping settings");
      const settingsData = await settingsRes.json();

      const enabled = settingsData.data.shippingEnabled;
      const threshold = settingsData.data.freeShippingThreshold;

      setShippingEnabled(enabled);
      setFreeShippingThreshold(threshold);

      if (!enabled) {
        setShippingCharge(0);
        setShippingMethodName("Free");
        setShippingDeliveryTime("");
        setLoading(false);
        return;
      }

      if (cartTotal >= threshold) {
        setShippingCharge(0);
        setShippingMethodName("Free Shipping");
        setShippingDeliveryTime("");
        setLoading(false);
        return;
      }

      const methodsRes = await fetch("/api/shipping/methods", { cache: "no-store" });
      if (!methodsRes.ok) throw new Error("Failed to fetch shipping methods");
      const methodsData = await methodsRes.json();

      if (methodsData.success && methodsData.data.length > 0) {
        const active = methodsData.data.filter((m: { isActive: boolean }) => m.isActive);
        if (active.length > 0) {
          const cheapest = active.reduce((a: { charge: number }, b: { charge: number }) =>
            a.charge < b.charge ? a : b
          );
          setShippingCharge(cheapest.charge);
          setShippingMethodName(cheapest.name);
          setShippingDeliveryTime(cheapest.deliveryTime);
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load shipping data");
    } finally {
      setLoading(false);
    }
  }, [cartTotal]);

  useEffect(() => {
    fetchShippingData();
  }, [fetchShippingData]);

  useEffect(() => {
    const handleFocus = () => {
      fetchShippingData();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchShippingData]);

  const remainingForFree = Math.max(0, freeShippingThreshold - cartTotal);

  return {
    shippingCharge,
    shippingMethodName,
    shippingDeliveryTime,
    freeShippingThreshold,
    shippingEnabled,
    remainingForFree,
    loading,
    error,
    refetch: fetchShippingData,
  };
}
