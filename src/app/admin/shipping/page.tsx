"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save, Truck, Plus, Pencil, Trash2, ToggleLeft, ToggleRight,
  X, AlertCircle, CheckCircle, Loader2, RefreshCw
} from "lucide-react";

interface ShippingSettings {
  shippingEnabled: boolean;
  defaultCharge: number;
  freeShippingThreshold: number;
}

interface ShippingMethod {
  id: number;
  name: string;
  charge: number;
  deliveryTime: string;
  isActive: boolean;
}

function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl border ${
        type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"
      }`}
    >
      {type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 hover:opacity-70"><X size={16} /></button>
    </motion.div>
  );
}

function EditModal({
  method, onClose, onSave
}: {
  method: ShippingMethod | null;
  onClose: () => void;
  onSave: (data: { name: string; charge: number; deliveryTime: string }) => Promise<string | null>;
}) {
  const [name, setName] = useState(method?.name ?? "");
  const [charge, setCharge] = useState(method?.charge ?? 0);
  const [deliveryTime, setDeliveryTime] = useState(method?.deliveryTime ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Name is required"); return; }
    if (charge < 0) { setError("Charge cannot be negative"); return; }
    if (!deliveryTime.trim()) { setError("Delivery time is required"); return; }
    setSaving(true);
    setError("");
    const err = await onSave({ name, charge, deliveryTime });
    if (err) { setError(err); setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 border border-beige-dark"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-serif tracking-widest">{method ? "Edit" : "Add"} Shipping Method</h3>
          <button onClick={onClose} className="p-2 hover:bg-beige rounded-full transition-colors"><X size={18} /></button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-xl mb-4">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">METHOD NAME</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Standard Delivery" className="premium-input" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">CHARGE (₹)</label>
              <input type="number" value={charge} onChange={(e) => setCharge(Number(e.target.value))} min="0"
                className="premium-input" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">DELIVERY TIME</label>
              <input type="text" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)}
                placeholder="e.g. 5-7 Business Days" className="premium-input" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving}
              className="premium-button flex-1 flex items-center justify-center gap-2">
              {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save</>}
            </button>
            <button type="button" onClick={onClose}
              className="px-6 py-4 text-xs tracking-widest border border-beige-dark hover:bg-beige transition-colors rounded-xl">
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminShippingPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<ShippingSettings>({
    shippingEnabled: true, defaultCharge: 99, freeShippingThreshold: 999
  });
  const [methods, setMethods] = useState<ShippingMethod[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [editMethod, setEditMethod] = useState<ShippingMethod | null | "new">(null);

  useEffect(() => {
    const auth = localStorage.getItem("admin_auth");
    if (!auth) { router.push("/admin/login"); return; }
    setIsAuthenticated(true);
    fetchData();
  }, [router]);

  const fetchData = useCallback(async () => {
    try {
      const [settingsRes, methodsRes] = await Promise.all([
        fetch("/api/shipping/settings"),
        fetch("/api/shipping/methods"),
      ]);
      if (settingsRes.ok) {
        const s = await settingsRes.json();
        setSettings(s.data);
      }
      if (methodsRes.ok) {
        const m = await methodsRes.json();
        setMethods(m.data);
      }
    } catch {
      setToast({ message: "Failed to load shipping data", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/shipping/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({ message: "Shipping settings saved successfully", type: "success" });
      } else {
        setToast({ message: data.error || "Failed to save settings", type: "error" });
      }
    } catch {
      setToast({ message: "Failed to save settings", type: "error" });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResetSettings = () => {
    setSettings({ shippingEnabled: true, defaultCharge: 99, freeShippingThreshold: 999 });
    setToast({ message: "Settings reset to defaults", type: "success" });
  };

  const handleToggleActive = async (method: ShippingMethod) => {
    try {
      const res = await fetch(`/api/shipping/methods/${method.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !method.isActive }),
      });
      if (res.ok) {
        setMethods((prev) => prev.map((m) => m.id === method.id ? { ...m, isActive: !m.isActive } : m));
        setToast({ message: `${method.name} ${method.isActive ? "deactivated" : "activated"}`, type: "success" });
      }
    } catch {
      setToast({ message: "Failed to toggle method", type: "error" });
    }
  };

  const handleSaveMethod = async (data: { name: string; charge: number; deliveryTime: string }): Promise<string | null> => {
    try {
      if (editMethod === "new") {
        const res = await fetch("/api/shipping/methods", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, isActive: true }),
        });
        const result = await res.json();
        if (res.ok) {
          setMethods((prev) => [...prev, result.data]);
          setEditMethod(null);
          setToast({ message: "Shipping method added", type: "success" });
          return null;
        }
        return result.error || "Failed to create method";
      }
      if (editMethod) {
        const res = await fetch(`/api/shipping/methods/${editMethod.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) {
          setMethods((prev) => prev.map((m) => m.id === editMethod.id ? result.data : m));
          setEditMethod(null);
          setToast({ message: "Shipping method updated", type: "success" });
          return null;
        }
        return result.error || "Failed to update method";
      }
      return null;
    } catch {
      return "Failed to save method";
    }
  };

  const handleDeleteMethod = async (method: ShippingMethod) => {
    if (!confirm(`Delete "${method.name}"?`)) return;
    try {
      const res = await fetch(`/api/shipping/methods/${method.id}`, { method: "DELETE" });
      if (res.ok) {
        setMethods((prev) => prev.filter((m) => m.id !== method.id));
        setToast({ message: `${method.name} deleted`, type: "success" });
      }
    } catch {
      setToast({ message: "Failed to delete method", type: "error" });
    }
  };

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="flex bg-beige-light min-h-screen">
        <AdminSidebar />
        <main className="flex-1 ml-0 lg:ml-64 p-6 md:p-12">
          <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
            <div className="h-12 bg-beige-dark/20 rounded w-1/3" />
            <div className="h-64 bg-beige-dark/10 rounded-2xl" />
            <div className="h-96 bg-beige-dark/10 rounded-2xl" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex bg-beige-light min-h-screen font-sans">
      <AdminSidebar />

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {editMethod !== null && (
        <EditModal
          method={editMethod === "new" ? null : editMethod}
          onClose={() => setEditMethod(null)}
          onSave={handleSaveMethod}
        />
      )}

      <main className="flex-1 ml-0 lg:ml-64 p-4 sm:p-6 md:p-12">
        <div className="max-w-4xl mx-auto space-y-10 mt-20 lg:mt-0">

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-beige-dark pb-6">
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl font-serif tracking-widest">Shipping Settings</h1>
              <p className="text-[10px] text-gray-400 tracking-widest font-bold">
                Manage global shipping configuration and delivery methods
              </p>
            </div>
            <button onClick={fetchData} className="flex items-center gap-2 text-[10px] tracking-widest text-gray-500 hover:text-primary transition-colors">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {/* Shipping Settings Card */}
          <div className="bg-white p-6 sm:p-8 md:p-10 border border-beige-dark rounded-2xl space-y-8">
            <div className="flex items-center gap-4 text-primary border-b border-beige-light pb-4">
              <Truck size={20} strokeWidth={1.5} />
              <h3 className="text-xs tracking-[0.3em] font-bold">Shipping Configuration</h3>
            </div>

            <div className="space-y-6">
              {/* Enable/Disable Toggle */}
              <div className="flex items-center justify-between p-4 bg-beige-light rounded-xl">
                <div>
                  <p className="text-sm font-bold tracking-widest">Enable Shipping Charges</p>
                  <p className="text-[10px] text-gray-400 mt-1">Turn off to offer free shipping on all orders</p>
                </div>
                <button
                  onClick={() => setSettings((s) => ({ ...s, shippingEnabled: !s.shippingEnabled }))}
                  className={`relative w-14 h-7 rounded-full transition-colors ${settings.shippingEnabled ? "bg-primary" : "bg-gray-300"}`}
                >
                  <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${settings.shippingEnabled ? "translate-x-7.5" : "translate-x-0.5"}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">DEFAULT SHIPPING CHARGE (₹)</label>
                  <input type="number" value={settings.defaultCharge} min="0"
                    onChange={(e) => setSettings((s) => ({ ...s, defaultCharge: Number(e.target.value) }))}
                    className="premium-input" disabled={!settings.shippingEnabled} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] tracking-[0.3em] text-gray-400 font-bold">FREE SHIPPING THRESHOLD (₹)</label>
                  <input type="number" value={settings.freeShippingThreshold} min="0"
                    onChange={(e) => setSettings((s) => ({ ...s, freeShippingThreshold: Number(e.target.value) }))}
                    className="premium-input" disabled={!settings.shippingEnabled} />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button onClick={handleSaveSettings} disabled={savingSettings}
                  className="premium-button flex items-center justify-center gap-2 px-8">
                  {savingSettings ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
                </button>
                <button onClick={handleResetSettings}
                  className="flex items-center justify-center gap-2 px-6 py-4 text-xs tracking-widest border border-beige-dark hover:bg-beige transition-colors rounded-xl">
                  <RefreshCw size={14} /> Reset
                </button>
              </div>
            </div>
          </div>

          {/* Shipping Methods Card */}
          <div className="bg-white p-6 sm:p-8 md:p-10 border border-beige-dark rounded-2xl space-y-8">
            <div className="flex items-center justify-between border-b border-beige-light pb-4">
              <div className="flex items-center gap-4 text-primary">
                <Truck size={20} strokeWidth={1.5} />
                <h3 className="text-xs tracking-[0.3em] font-bold">Shipping Methods</h3>
              </div>
              <button onClick={() => setEditMethod("new")}
                className="flex items-center gap-2 text-[10px] tracking-widest font-bold text-primary hover:text-primary/80 transition-colors">
                <Plus size={16} /> Add Method
              </button>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] tracking-[0.3em] text-gray-400 font-bold uppercase border-b border-beige-dark">
                    <th className="pb-4 pr-4">Name</th>
                    <th className="pb-4 pr-4">Charge (₹)</th>
                    <th className="pb-4 pr-4">Delivery Time</th>
                    <th className="pb-4 pr-4">Status</th>
                    <th className="pb-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {methods.map((method) => (
                    <tr key={method.id} className="border-b border-beige-light/50 hover:bg-beige-light/30 transition-colors">
                      <td className="py-4 pr-4 font-bold text-sm">{method.name}</td>
                      <td className="py-4 pr-4 font-mono text-primary">₹{method.charge}</td>
                      <td className="py-4 pr-4 text-sm text-gray-600">{method.deliveryTime}</td>
                      <td className="py-4 pr-4">
                        <button onClick={() => handleToggleActive(method)}
                          className={`flex items-center gap-2 text-[10px] tracking-widest font-bold px-3 py-1.5 rounded-full border transition-colors ${
                            method.isActive
                              ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                              : "bg-gray-50 text-gray-400 border-gray-200"
                          }`}>
                          {method.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                          {method.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => setEditMethod(method)}
                            className="p-2 hover:bg-beige rounded-lg transition-colors text-gray-500 hover:text-primary">
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => handleDeleteMethod(method)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors text-gray-500 hover:text-red-500">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {methods.length === 0 && (
                    <tr><td colSpan={5} className="py-12 text-center text-gray-400 text-sm">No shipping methods. Click &quot;Add Method&quot; to create one.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {methods.map((method) => (
                <div key={method.id} className="bg-beige-light/50 border border-beige-dark rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm">{method.name}</h4>
                    <button
                      onClick={() => handleToggleActive(method)}
                      className={`text-[10px] tracking-widest font-bold px-3 py-1.5 rounded-full border ${
                        method.isActive ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-gray-50 text-gray-400 border-gray-200"
                      }`}>
                      {method.isActive ? "Active" : "Inactive"}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-[10px] text-gray-400 tracking-widest block">CHARGE</span><span className="font-mono text-primary font-bold">₹{method.charge}</span></div>
                    <div><span className="text-[10px] text-gray-400 tracking-widest block">DELIVERY</span><span className="text-gray-600">{method.deliveryTime}</span></div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => setEditMethod(method)}
                      className="flex-1 flex items-center justify-center gap-2 text-[10px] tracking-widest font-bold py-2.5 border border-beige-dark rounded-lg hover:bg-beige transition-colors">
                      <Pencil size={13} /> Edit
                    </button>
                    <button onClick={() => handleDeleteMethod(method)}
                      className="flex-1 flex items-center justify-center gap-2 text-[10px] tracking-widest font-bold py-2.5 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))}
              {methods.length === 0 && (
                <div className="py-12 text-center text-gray-400 text-sm border border-dashed border-beige-dark rounded-xl">
                  No shipping methods added yet
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
