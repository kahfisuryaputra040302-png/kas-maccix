import React from 'react';
import { Transaction, Member, PaymentProof, KopdarSession, User } from '../types';
import { formatRupiah, MONTH_NAMES_ID, BENDAHARA_INFO } from '../utils/formatters';
import { BendaharaInfoCard } from './BendaharaInfoCard';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle,
} from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  members: Member[];
  proofs: PaymentProof[];
  kopdarSessions: KopdarSession[];
  currentUser: User;
  onNavigate: (tab: string) => void;
  onOpenPaymentModal: () => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  transactions,
  members,
  proofs,
  kopdarSessions,
  currentUser,
  onNavigate,
  onOpenPaymentModal,
  showToast,
}) => {
  const currentYear = new Date().getFullYear();
  const currentMonthIdx = new Date().getMonth(); // 0-11
  const currentMonthKey = `${currentYear}-${String(currentMonthIdx + 1).padStart(2, '0')}`;
  const currentMonthName = MONTH_NAMES_ID[currentMonthIdx];

  // Calculate Financial Totals
  const totalIncome = transactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalBalance = totalIncome - totalExpense;

  // Calculate Kas Payment Progress for current month
  const totalMembersCount = members.length;
  const paidMembersCurrentMonth = members.filter(
    (m) => m.monthlyPayments[currentMonthKey] === 'lunas'
  ).length;
  const pendingMembersCurrentMonth = members.filter(
    (m) => m.monthlyPayments[currentMonthKey] === 'pending'
  ).length;
  const paymentRatePercent = totalMembersCount > 0
    ? Math.round((paidMembersCurrentMonth / totalMembersCount) * 100)
    : 0;

  // Pending proofs for Bendahara review
  const pendingProofs = proofs.filter((p) => p.status === 'pending');

  // Kopdar Stats
  const latestKopdar = kopdarSessions[kopdarSessions.length - 1];

  // User-specific stats
  const loggedInMember = members.find((m) => m.id === currentUser.id);
  let userPaidMonths = 0;
  if (loggedInMember) {
    Object.values(loggedInMember.monthlyPayments).forEach((st) => {
      if (st === 'lunas') userPaidMonths++;
    });
  }

  return (
    <div className="space-y-6">
      {/* Personalized Welcome Banner */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
          currentUser.role === 'bendahara'
            ? 'bg-gradient-to-r from-amber-950/60 via-slate-900 to-amber-950/30 border-amber-800/80'
            : 'bg-gradient-to-r from-indigo-950/60 via-slate-900 to-indigo-950/30 border-indigo-800/80'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-md shrink-0 ${
              currentUser.role === 'bendahara'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-indigo-600 text-white'
            }`}
          >
            {currentUser.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-black text-white">
                Halo, {currentUser.name}!
              </h2>
              <span
                className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full ${
                  currentUser.role === 'bendahara'
                    ? 'bg-amber-400 text-slate-950 font-mono'
                    : 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                }`}
              >
                {currentUser.role === 'bendahara' ? '👑 Master Bendahara' : '👤 Akun Anggota'}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {currentUser.role === 'bendahara'
                ? `Otoritas Master Aktif: Mengelola data & keuangan seluruh 26 anggota komunitas.`
                : `Status Kas Anda: ${userPaidMonths}/13 Periode Lunas • WhatsApp: ${currentUser.phone}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {currentUser.role === 'anggota' ? (
            <button
              onClick={onOpenPaymentModal}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition-all"
            >
              <Wallet className="w-4 h-4" /> Bayar Kas Saya
            </button>
          ) : (
            <button
              onClick={() => onNavigate('kas')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow flex items-center justify-center gap-1.5 transition-all"
            >
              <Users className="w-4 h-4" /> Kelola 26 Anggota
            </button>
          )}
        </div>
      </div>

      {/* Bendahara Info Banner */}
      <BendaharaInfoCard
        onOpenPaymentModal={onOpenPaymentModal}
        showToast={showToast}
      />

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Saldo Kas */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Saldo Kas Kita
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">
              {formatRupiah(totalBalance)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-bold">Transparan</span> real-time
            </p>
          </div>
        </div>

        {/* Total Pemasukan */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Pemasukan
            </span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-sky-400 tracking-tight">
              {formatRupiah(totalIncome)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" /> Iuran & Donasi Masuk
            </p>
          </div>
        </div>

        {/* Total Pengeluaran */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Pengeluaran
            </span>
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-rose-400 tracking-tight">
              {formatRupiah(totalExpense)}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" /> Operasional & Kopdar
            </p>
          </div>
        </div>

        {/* Status Uang Kas Bulan Ini */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Kas {currentMonthName} {currentYear}
            </span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white">{paymentRatePercent}%</span>
              <span className="text-xs text-slate-400">
                ({paidMembersCurrentMonth}/{totalMembersCount} Lunas)
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${paymentRatePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pending Payment Proofs Alert (Special view for Bendahara or Member) */}
      {pendingProofs.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-800/80 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-200">
                Ada {pendingProofs.length} Bukti Pembayaran Menunggu Konfirmasi!
              </h4>
              <p className="text-xs text-amber-200/80 mt-0.5">
                {currentUser.role === 'bendahara'
                  ? 'Klik tombol disamping untuk memverifikasi transfer dari anggota.'
                  : 'Bendahara Kahfi sedang memverifikasi bukti transfer anggota.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('proofs')}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow transition-colors shrink-0"
          >
            Lihat Bukti Bayar
          </button>
        </div>
      )}

      {/* Grid Section: Monthly Financial Chart & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Financial Transparency Summary */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-white">Transparansi Arus Kas Komunitas</h3>
              <p className="text-xs text-slate-400">Pemasukan vs Pengeluaran Terverifikasi</p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              Lihat Semua Laporan <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Category Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Iuran Kas Anggota</div>
              <div className="text-sm font-extrabold text-emerald-400 mt-1">
                {formatRupiah(
                  transactions
                    .filter((t) => t.category === 'Iuran Kas')
                    .reduce((a, b) => a + b.amount, 0)
                )}
              </div>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Sponsor & Donasi</div>
              <div className="text-sm font-extrabold text-sky-400 mt-1">
                {formatRupiah(
                  transactions
                    .filter((t) => t.category === 'Donasi / Sponsor')
                    .reduce((a, b) => a + b.amount, 0)
                )}
              </div>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Biaya Kopdar</div>
              <div className="text-sm font-extrabold text-rose-400 mt-1">
                {formatRupiah(
                  transactions
                    .filter(
                      (t) =>
                        t.category === 'Konsumsi Kopdar' || t.category === 'Sewa Tempat Kopdar'
                    )
                    .reduce((a, b) => a + b.amount, 0)
                )}
              </div>
            </div>
          </div>

          {/* Transaction List Feed (Latest 5) */}
          <div className="space-y-2.5 pt-2">
            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Transaksi Terakhir
            </div>
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      tx.type === 'pemasukan'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {tx.type === 'pemasukan' ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{tx.title}</div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{tx.category}</span>
                      <span>•</span>
                      <span>Pencatat: {tx.recordedBy}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`text-xs font-extrabold ${
                      tx.type === 'pemasukan' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'pemasukan' ? '+' : '-'} {formatRupiah(tx.amount)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(tx.date).toLocaleDateString('id-ID')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Transfer Rekening Bendahara & Quick Actions */}
        <div className="space-y-6">
          {/* Transfer Rekening Card Widget */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                <Wallet className="w-4 h-4" /> Rekening Pembayaran
              </span>
              <button
                onClick={onOpenPaymentModal}
                className="text-[11px] bg-indigo-950 text-indigo-300 border border-indigo-800 px-2 py-0.5 rounded-full font-bold hover:bg-indigo-900"
              >
                Bayar Kas
              </button>
            </div>

            <div
              onClick={onOpenPaymentModal}
              className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center gap-3 cursor-pointer group hover:border-indigo-500/50 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Bendahara: {BENDAHARA_INFO.name}</div>
                <div className="text-xs font-extrabold text-white leading-tight mt-0.5">
                  DANA/OVO: {BENDAHARA_INFO.danaOvo}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-1">
                  SeaBank: <strong className="text-slate-200">{BENDAHARA_INFO.seabank}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Latest Kopdar Widget */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <Calendar className="w-4 h-4" />
                <span>Kopdar Terdekat / Terakhir</span>
              </div>
              <button
                onClick={() => onNavigate('kopdar')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Absensi & Agenda
              </button>
            </div>

            {latestKopdar ? (
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 space-y-2">
                <h4 className="font-bold text-white text-sm">{latestKopdar.title}</h4>
                <div className="text-xs text-slate-300 space-y-1">
                  <p>
                    📅 Tanggal: <strong>{latestKopdar.date} ({latestKopdar.time})</strong>
                  </p>
                  <p>
                    📍 Lokasi: <strong>{latestKopdar.location}</strong>
                  </p>
                </div>
                <p className="text-xs text-slate-400 border-t border-slate-700/80 pt-2">
                  {latestKopdar.description}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Belum ada jadwal kopdar.</p>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Aksi Cepat
            </div>

            <div className="space-y-2">
              <button
                onClick={onOpenPaymentModal}
                className="w-full p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> Bayar Kas via Transfer / E-Wallet
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('kas')}
                className="w-full p-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 text-white text-xs font-semibold flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" /> Cek Status Kas 12 Bulan
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('kopdar')}
                className="w-full p-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 text-white text-xs font-semibold flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-sky-400" /> Isikan Absen Kopdar Bulanan
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
