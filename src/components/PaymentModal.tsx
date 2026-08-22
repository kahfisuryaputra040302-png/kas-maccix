import React, { useState, useEffect } from 'react';
import { BENDAHARA_INFO, formatRupiah, MONTH_NAMES_ID, createWhatsAppUrl } from '../utils/formatters';
import { User, PaymentProof } from '../types';
import {
  X,
  CreditCard,
  Upload,
  Copy,
  Check,
  Building2,
  Phone,
  Info,
  CheckCircle2,
  FileImage,
  Smartphone,
  MessageCircle,
} from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSubmitProof: (proof: Omit<PaymentProof, 'id' | 'submittedAt' | 'status'>) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  defaultMonthKey?: string;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSubmitProof,
  showToast,
  defaultMonthKey,
}) => {
  const currentYear = new Date().getFullYear();
  const currentMonthIdx = new Date().getMonth(); // 0-11

  const [activeTab, setActiveTab] = useState<'transfer' | 'upload'>('transfer');
  const [selectedMonth, setSelectedMonth] = useState<number>(
    defaultMonthKey ? parseInt(defaultMonthKey.split('-')[1], 10) : currentMonthIdx + 1
  );
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [nominal, setNominal] = useState<number>(BENDAHARA_INFO.standardKasNominal);
  const [method, setMethod] = useState<'SeaBank' | 'DANA/OVO' | 'Tunai'>('SeaBank');
  const [notes, setNotes] = useState<string>('');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Sync selected month if defaultMonthKey changes
  useEffect(() => {
    if (defaultMonthKey) {
      const parts = defaultMonthKey.split('-');
      if (parts.length === 2) {
        setSelectedYear(parseInt(parts[0], 10));
        setSelectedMonth(parseInt(parts[1], 10));
      }
    }
  }, [defaultMonthKey]);

  if (!isOpen) return null;

  const handleCopy = (text: string, label: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`${label} (${text}) berhasil disalin!`, 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Ukuran foto terlalu besar. Maksimal 5MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setProofImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!proofImage && activeTab === 'upload') {
      showToast('Silakan unggah foto / tangkapan layar bukti transfer!', 'error');
      return;
    }

    const monthKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
    const monthLabel = `${MONTH_NAMES_ID[selectedMonth - 1]} ${selectedYear}`;

    setIsSubmitting(true);

    setTimeout(() => {
      // Use fallback template SVG if image was omitted
      const finalImage =
        proofImage ||
        `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="100%" height="100%" fill="%23f8fafc"/><rect x="20" y="20" width="260" height="360" rx="12" fill="%23ffffff" stroke="%233b82f6" stroke-width="2"/><text x="150" y="60" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="%231e3a8a">BUKTI BAYAR KAS</text><text x="40" y="120" font-family="sans-serif" font-size="12" fill="%2364748b">Anggota:</text><text x="40" y="140" font-family="sans-serif" font-weight="bold" font-size="14" fill="%230f172a">${currentUser.name}</text><text x="40" y="180" font-family="sans-serif" font-size="12" fill="%2364748b">Metode:</text><text x="40" y="200" font-family="sans-serif" font-weight="bold" font-size="14" fill="%230f172a">${method}</text><text x="40" y="240" font-family="sans-serif" font-size="12" fill="%2364748b">Periode & Nominal:</text><text x="40" y="260" font-family="sans-serif" font-weight="bold" font-size="14" fill="%230f172a">${monthLabel}</text><text x="40" y="290" font-family="sans-serif" font-weight="bold" font-size="22" fill="%232563eb">Rp ${nominal.toLocaleString('id-ID')}</text></svg>`;

      onSubmitProof({
        memberId: currentUser.id,
        memberName: currentUser.name,
        memberPhone: currentUser.phone,
        month: monthKey,
        monthLabel,
        amount: nominal,
        method,
        imageUrl: finalImage,
        notes: notes || `Pembayaran Kas ${monthLabel} via ${method}`,
      });

      setIsSubmitting(false);
      showToast(`Bukti pembayaran ${method} berhasil dikirim ke Bendahara Kahfi!`, 'success');
      onClose();
    }, 400);
  };

  const monthLabel = `${MONTH_NAMES_ID[selectedMonth - 1]} ${selectedYear}`;
  const waConfirmUrl = createWhatsAppUrl(
    BENDAHARA_INFO.phone,
    `Halo Mas Kahfi (Bendahara MaxCCI),\nSaya *${currentUser.name}* sudah membayar kas untuk *${monthLabel}* sebesar *${formatRupiah(nominal)}* via *${method}*.\nMohon dicek dan dikonfirmasi ya. Terima kasih! 🙏`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full shadow-2xl text-white overflow-hidden my-8">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <CreditCard className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-white">Pembayaran Uang Kas</h3>
              <p className="text-xs text-slate-400">Transfer Bank (SeaBank), E-Wallet (DANA/OVO), atau Tunai</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 bg-slate-950/70 p-1.5 border-b border-slate-800 text-xs font-medium text-center">
          <button
            type="button"
            onClick={() => setActiveTab('transfer')}
            className={`py-2.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'transfer'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Nomor Rekening & E-Wallet
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-2.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload Bukti Transfer
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Month & Year Selection */}
          <div className="bg-slate-800/50 rounded-xl p-3.5 border border-slate-700/60 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-sky-400" />
                Periode & Nominal Kas
              </span>
              <span className="text-[10px] text-amber-400 font-medium">
                {currentUser.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">
                  Bulan Kas
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {MONTH_NAMES_ID.map((name, idx) => (
                    <option key={idx} value={idx + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">
                  Tahun
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-medium">
                Nominal Iuran Kas (Standar: Rp 10.000 / Bulan)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs text-slate-400 font-bold">
                  Rp
                </span>
                <input
                  type="number"
                  value={nominal}
                  onChange={(e) => setNominal(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-emerald-400 font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  { label: 'Rp 10.000 (1 Bln)', val: 10000 },
                  { label: 'Rp 20.000 (2 Bln)', val: 20000 },
                  { label: 'Rp 30.000 (3 Bln)', val: 30000 },
                  { label: 'Rp 50.000 (5 Bln)', val: 50000 },
                  { label: 'Rp 100.000 (10 Bln)', val: 100000 },
                ].map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => setNominal(item.val)}
                    className={`text-[10px] px-2.5 py-1 rounded-md border font-semibold transition-all ${
                      nominal === item.val
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* TAB 1: TRANSFER M-BANK / DANA / SEABANK */}
          {activeTab === 'transfer' && (
            <div className="space-y-3.5">
              {/* SeaBank */}
              <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-orange-400" />
                    <span className="text-xs font-bold text-orange-400 tracking-wider uppercase">
                      SeaBank (Transfer Bank)
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    Kode Bank: 535
                  </span>
                </div>
                <div className="flex items-center justify-between bg-slate-900 px-3 py-2.5 rounded-lg border border-slate-700/60">
                  <div>
                    <div className="text-sm font-mono font-extrabold text-white">
                      {BENDAHARA_INFO.seabank}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      a/n {BENDAHARA_INFO.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(BENDAHARA_INFO.seabank, 'No. Rekening SeaBank', 'seabank_modal')
                    }
                    className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                  >
                    {copiedKey === 'seabank_modal' ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Salin
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* DANA / OVO */}
              <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold text-sky-400 tracking-wider uppercase">
                      DANA / OVO (E-Wallet)
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">E-Wallet</span>
                </div>
                <div className="flex items-center justify-between bg-slate-900 px-3 py-2.5 rounded-lg border border-slate-700/60">
                  <div>
                    <div className="text-sm font-mono font-extrabold text-white">
                      {BENDAHARA_INFO.danaOvo}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      a/n {BENDAHARA_INFO.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(BENDAHARA_INFO.danaOvo, 'Nomor DANA/OVO', 'dana_modal')
                    }
                    className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                  >
                    {copiedKey === 'dana_modal' ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Salin
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-300">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">
                    Nomor WhatsApp Bendahara:{' '}
                    <span className="text-emerald-400 font-mono">
                      {BENDAHARA_INFO.phone}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Setelah melakukan transfer, silakan upload bukti struk pembayaran pada tab 'Upload Bukti Transfer'.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <a
                  href={waConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-emerald-700/60 hover:bg-emerald-600 border border-emerald-600 text-white text-xs font-semibold shadow transition-all flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  Konfirmasi WA Bendahara
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setMethod('SeaBank');
                    setActiveTab('upload');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow transition-all flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-4 h-4" />
                  Lanjut Upload Bukti Bayar
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: UPLOAD FORM */}
          {activeTab === 'upload' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Metode Pembayaran Yang Digunakan
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['SeaBank', 'DANA/OVO', 'Tunai'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold border text-center transition-all ${
                        method === m
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload Drop Zone */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Unggah Struk / Bukti Pembayaran <span className="text-rose-400">*</span>
                </label>
                <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-slate-950/50 rounded-xl p-4 text-center cursor-pointer transition-colors relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {proofImage ? (
                    <div className="space-y-2">
                      <img
                        src={proofImage}
                        alt="Preview Bukti"
                        className="max-h-40 mx-auto rounded-lg border border-slate-700 shadow"
                      />
                      <p className="text-[11px] text-emerald-400 font-semibold flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Foto Siap Diunggah (Klik untuk mengganti)
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 py-2">
                      <FileImage className="w-8 h-8 text-indigo-400 mx-auto" />
                      <div>
                        <p className="text-xs font-medium text-slate-200">
                          Klik untuk memilih foto / Screenshot Struk Transfer
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          PNG, JPG, atau WEBP (Maksimal 5MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={`Contoh: Pembayaran kas bulan ${MONTH_NAMES_ID[selectedMonth - 1]} ${selectedYear} dari ${currentUser.name} via ${method}`}
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isSubmitting ? 'Mengirim Bukti...' : `Kirim Bukti (${method}) Ke Bendahara`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
