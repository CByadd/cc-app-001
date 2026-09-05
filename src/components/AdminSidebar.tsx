"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, Users, Settings, LogOut, Package, Edit2, Menu, X, ShieldCheck, ChevronRight, ChevronDown, Truck } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuItem {
  name: string;
  icon: typeof LayoutDashboard;
  href: string;
  children?: Array<{ name: string; href: string }>;
}

const menuItems: MenuItem[] = [
  { name: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
  { name: 'Products', icon: Package, href: '/admin/products' },
  { name: 'Orders', icon: ShoppingBag, href: '/admin/orders' },
  { name: 'Customers', icon: Users, href: '/admin/customers' },
  { name: 'Content', icon: Edit2, href: '/admin/content' },
  { name: 'Shipping', icon: Truck, href: '/admin/shipping' },
  {
    name: 'Website Settings',
    icon: Settings,
    href: '/admin/settings',
    children: [
      { name: 'Store Settings', href: '/admin/settings' },
      { name: 'Contact & Social Media', href: '/admin/settings/contact' },
    ],
  },
];

const AdminSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<string[]>(() => []);

  const isGroupActive = (item: MenuItem) =>
    Boolean(
      item.children?.some((c) => c.href === pathname || pathname.startsWith(c.href + '/'))
    );
  const isGroupOpen = (item: MenuItem) => openGroups.includes(item.name) || isGroupActive(item);

  const toggleGroup = (name: string) => {
    setOpenGroups((prev) => (prev.includes(name) ? prev.filter((g) => g !== name) : [...prev, name]));
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('admin_auth');
      router.push('/admin/login');
    }
  };

  const SidebarInner = () => (
    <div className="h-full flex flex-col">
      {/* Logo */}
      <div className="px-6 py-8 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#D8A452]/15 border border-[#D8A452]/25 flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={18} className="text-[#D8A452]" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-sm font-serif tracking-[0.25em] text-white leading-none">VIJOS</h2>
            <p className="text-[8px] tracking-[0.4em] text-[#D8A452]/60 font-bold mt-1">ADMIN PORTAL</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <p className="text-[8px] tracking-[0.3em] text-gray-600 font-bold px-3 mb-3">NAVIGATION</p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.children
            ? isGroupActive(item)
            : pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href + '/'));

          if (item.children) {
            const open = isGroupOpen(item);
            return (
              <div key={item.name} className="space-y-1">
                <button
                  onClick={() => toggleGroup(item.name)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[11px] tracking-[0.15em] font-bold transition-all duration-200 group relative ${
                    isActive
                      ? 'bg-[#D8A452]/12 text-[#D8A452] border border-[#D8A452]/20'
                      : 'text-gray-500 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#D8A452] rounded-r-full" />
                  )}
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2 : 1.5}
                    className={isActive ? 'text-[#D8A452]' : 'group-hover:text-white transition-colors'}
                  />
                  <span>{item.name}</span>
                  {open ? (
                    <ChevronDown size={12} className="ml-auto opacity-50" />
                  ) : (
                    <ChevronRight size={12} className="ml-auto opacity-50" />
                  )}
                </button>
                {open && (
                  <div className="pl-4 space-y-1">
                    {item.children.map((child) => {
                      const childActive = child.href === pathname;
                      return (
                        <Link
                          key={child.name}
                          href={child.href}
                          onClick={() => setIsOpen(false)}
                          className={`flex items-center gap-2 pl-4 pr-3 py-2.5 rounded-lg text-[10px] tracking-[0.15em] font-bold transition-all duration-200 ${
                            childActive
                              ? 'text-[#D8A452] bg-[#D8A452]/8'
                              : 'text-gray-600 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <span className={`w-1 h-1 rounded-full ${childActive ? 'bg-[#D8A452]' : 'bg-gray-700'}`} />
                          {child.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-[11px] tracking-[0.15em] font-bold transition-all duration-200 group relative ${
                isActive
                  ? 'bg-[#D8A452]/12 text-[#D8A452] border border-[#D8A452]/20'
                  : 'text-gray-500 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#D8A452] rounded-r-full" />
              )}
              <item.icon
                size={17}
                strokeWidth={isActive ? 2 : 1.5}
                className={isActive ? 'text-[#D8A452]' : 'group-hover:text-white transition-colors'}
              />
              <span>{item.name}</span>
              {isActive && <ChevronRight size={12} className="ml-auto opacity-50" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-6 border-t border-white/5 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-3 rounded-xl text-[11px] tracking-[0.15em] font-bold text-gray-600 hover:text-white hover:bg-white/5 transition-all duration-200"
        >
          <ShoppingBag size={17} strokeWidth={1.5} />
          View Store
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[11px] tracking-[0.15em] font-bold text-gray-600 hover:text-red-400 hover:bg-red-500/8 transition-all duration-200"
        >
          <LogOut size={17} strokeWidth={1.5} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* === DESKTOP SIDEBAR === */}
      <aside className="hidden lg:flex w-60 h-screen bg-[#0D0E11] flex-col fixed left-0 top-0 z-50 border-r border-white/5">
        <SidebarInner />
      </aside>

      {/* === MOBILE: Top Bar === */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0D0E11] border-b border-white/8 flex items-center justify-between px-4 z-[60]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-[#D8A452]" />
          <span className="text-sm font-serif tracking-[0.2em] text-white">VIJOS Admin</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-[#D8A452]/15 border border-[#D8A452]/25 flex items-center justify-center">
          <span className="text-[10px] font-bold text-[#D8A452]">A</span>
        </div>
      </div>

      {/* === MOBILE: Bottom Nav Bar === */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0D0E11] border-t border-white/8 z-[60] px-2 py-2 safe-area-bottom">
        <div className="flex items-center justify-around">
          {menuItems.slice(0, 5).map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                  isActive ? 'text-[#D8A452]' : 'text-gray-600 hover:text-gray-400'
                }`}
              >
                <item.icon size={20} strokeWidth={isActive ? 2 : 1.5} />
                <span className="text-[8px] tracking-wide font-bold">{item.name}</span>
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-gray-600 hover:text-red-400 transition-all"
          >
            <LogOut size={20} strokeWidth={1.5} />
            <span className="text-[8px] tracking-wide font-bold">Logout</span>
          </button>
        </div>
      </div>

      {/* === MOBILE: Slide-out Drawer === */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-[65]"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 left-0 w-60 bg-[#0D0E11] z-[70] border-r border-white/8 shadow-2xl"
            >
              <SidebarInner />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default AdminSidebar;
