import React, { useState } from 'react';
import { BENDAHARA_INFO, COMMUNITY_INFO, createWhatsAppUrl, formatRupiah } from '../utils/formatters';
import { Copy, Check, MessageSquare, CreditCard, Phone, ShieldCheck, Building2, Smartphone } from 'lucide-react';

interface BendaharaInfoCardProps {
  onOpenPaymentModal?: () => void;
  showToast?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const BendaharaInfoCard: React.FC<BendaharaInfoCardProps> = ({
  onOpenPaymentModal,
  showToast,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, label: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    if (showToast) {
      showToast(`${label} (${text}) berhasil disalin!`, 'success');
    }
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const waUrl = createWhatsAppUrl(
    BENDAHARA_INFO.phone,
    'Halo Bendahara Mas Kahfi, saya ingin konfirmasi pembayaran kas / bukti bayar MaxCCI.'
  );

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-5 md:p-6 shadow-xl border border-slate-700/60 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Left side: Community Brand & Bendahara Details */}
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-amber-400 p-0.5 bg-slate-950 shrink-0 shadow-xl">
            <img
              src={COMMUNITY_INFO.logoUrl}
              alt={COMMUNITY_INFO.fullName}
              className="w-full h-full object-cover rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-950 bg-amber-400 px-2.5 py-0.5 rounded-full">
                {COMMUNITY_INFO.name} Cikampek
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> Bendahara: {BENDAHARA_INFO.name}
              </span>
            </div>
            <h2 className="text-lg md:text-xl font-black text-white mt-1">
              Kas & Kopdar {COMMUNITY_INFO.fullName}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp Bendahara Kahfi:{' '}
              <span className="font-mono font-bold text-emerald-300">
                {BENDAHARA_INFO.phone}
              </span>
            </p>
          </div>
        </div>

        {/* Payment Account Cards (SeaBank & DANA) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto">
          {/* SeaBank Account */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-md">
            <div>
              <div className="text-[10px] uppercase font-bold text-orange-400 tracking-wider flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Transfer SeaBank
              </div>
              <div className="text-sm font-mono font-extrabold text-white mt-0.5">
                {BENDAHARA_INFO.seabank}
              </div>
              <div className="text-[11px] text-slate-400">a/n {BENDAHARA_INFO.name}</div>
            </div>
            <button
              onClick={() => handleCopy(BENDAHARA_INFO.seabank, 'Nomor Rekening SeaBank', 'seabank_card')}
              className="p-2 bg-slate-700/80 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-colors border border-slate-600/60 flex items-center gap-1 text-xs font-semibold shrink-0"
              title="Salin No Rekening SeaBank"
            >
              {copiedKey === 'seabank_card' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedKey === 'seabank_card' ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>

          {/* DANA Quick copy */}
          <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-md">
            <div>
              <div className="text-[10px] uppercase font-bold text-sky-400 tracking-wider flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5" /> DANA / OVO
              </div>
              <div className="text-sm font-mono font-extrabold text-white mt-0.5">
                {BENDAHARA_INFO.danaOvo}
              </div>
              <div className="text-[11px] text-slate-400">a/n {BENDAHARA_INFO.name}</div>
            </div>
            <button
              onClick={() => handleCopy(BENDAHARA_INFO.danaOvo, 'Nomor DANA', 'dana_card')}
              className="p-2 bg-slate-700/80 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-colors border border-slate-600/60 flex items-center gap-1 text-xs font-semibold shrink-0"
              title="Salin Nomor DANA"
            >
              {copiedKey === 'dana_card' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedKey === 'dana_card' ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Action CTA buttons */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <CreditCard className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>Iuran Kas Standar: <strong className="text-white">{formatRupiah(BENDAHARA_INFO.standardKasNominal)} / Bulan</strong> (SeaBank / DANA / Tunai)</span>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            Chat Bendahara (WA)
          </a>

          {onOpenPaymentModal && (
            <button
              onClick={onOpenPaymentModal}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-sky-500 hover:from-indigo-600 hover:to-sky-600 text-white text-xs font-bold shadow-md transition-colors"
            >
              <CreditCard className="w-4 h-4" />
              Bayar Kas (Upload Bukti)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
