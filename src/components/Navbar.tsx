import React, { useState } from 'react';
import { User, Role } from '../types';
import { BENDAHARA_INFO, COMMUNITY_INFO } from '../utils/formatters';
import {
  Wallet,
  LayoutDashboard,
  CalendarCheck,
  Receipt,
  FileSpreadsheet,
  Users,
  ShieldAlert,
  UserCheck,
  Menu,
  X,
  CreditCard,
  LogOut,
  UserPlus,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  onOpenAuthModal: () => void;
  onOpenPaymentModal: () => void;
  pendingProofCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuthModal,
  onOpenPaymentModal,
  pendingProofCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kas', label: 'Status Kas', icon: Wallet },
    {
      id: 'proofs',
      label: 'Bukti Bayar',
      icon: Receipt,
      badge: pendingProofCount > 0 ? pendingProofCount : undefined,
    },
    { id: 'kopdar', label: 'Absen Kopdar', icon: CalendarCheck },
    { id: 'reports', label: 'Laporan Kas', icon: FileSpreadsheet },
    { id: 'bendahara', label: 'Kontak Bendahara', icon: Users },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-amber-400 p-0.5 bg-slate-950 shadow-lg group-hover:scale-105 transition-transform shrink-0">
              <img
                src={COMMUNITY_INFO.logoUrl}
                alt={COMMUNITY_INFO.fullName}
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight bg-gradient-to-r from-amber-300 via-white to-amber-400 bg-clip-text text-transparent">
                  KasKita MaxCCI
                </span>
                <span className="text-[9px] uppercase font-extrabold tracking-wider text-amber-950 bg-amber-400 px-1.5 py-0.2 rounded font-mono">
                  Cikampek
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                {COMMUNITY_INFO.fullName} • {COMMUNITY_INFO.tagline}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-inner'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-amber-500 text-slate-950 rounded-full animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Area */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Payment Button */}
            <button
              onClick={onOpenPaymentModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow hover:shadow-emerald-900/30 transition-all"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Bayar Kas
            </button>

            {/* Current User Role Badge & Account Switcher */}
            <button
              onClick={onOpenAuthModal}
              className="flex items-center gap-2.5 p-1.5 pl-3 pr-2 bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 rounded-xl transition-all text-left"
              title="Klik untuk ganti akun / login"
            >
              <div>
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-200">
                  <span className="truncate max-w-[110px]">{currentUser.name}</span>
                  {currentUser.role === 'bendahara' ? (
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>
                <span
                  className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded-full inline-block ${
                    currentUser.role === 'bendahara'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800/80'
                      : 'bg-indigo-950 text-indigo-300 border border-indigo-800/80'
                  }`}
                >
                  {currentUser.role === 'bendahara' ? 'Bendahara' : 'Anggota'}
                </span>
              </div>
              <div className="p-1 rounded-lg bg-slate-700 text-slate-300">
                <UserPlus className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex items-center gap-2 sm:hidden">
            <button
              onClick={onOpenPaymentModal}
              className="p-2 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
            >
              <CreditCard className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-3">
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                {currentUser.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-xs font-bold text-white">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400 capitalize">
                  Akses Sebagai:{' '}
                  <strong
                    className={
                      currentUser.role === 'bendahara' ? 'text-amber-400' : 'text-indigo-400'
                    }
                  >
                    {currentUser.role}
                  </strong>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuthModal();
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-medium text-slate-200"
            >
              Ganti Akun
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-slate-800/50 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-auto px-1.5 py-0.2 text-[9px] font-bold bg-amber-500 text-slate-950 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
