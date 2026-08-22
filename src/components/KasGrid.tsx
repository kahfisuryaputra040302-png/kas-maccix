import React, { useState } from 'react';
import { Member, PaymentStatus, User } from '../types';
import { MONTH_NAMES_ID, BENDAHARA_INFO, formatRupiah } from '../utils/formatters';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Filter,
  ShieldCheck,
  CreditCard,
  Edit2,
  Trash2,
  Plus,
  Check,
  UserCheck,
  Eye,
  UserPlus,
  X,
} from 'lucide-react';

interface KasGridProps {
  members: Member[];
  currentUser: User;
  onUpdateMemberStatus: (memberId: string, monthKey: string, status: PaymentStatus) => void;
  onOpenPaymentModalForMonth: (monthKey: string) => void;
  onSelectMemberForDetail?: (member: Member) => void;
  onUpdateMemberInfo?: (updatedMember: Member) => void;
  onDeleteMember?: (memberId: string) => void;
  onAddMember?: (newMember: Member) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const AVAILABLE_PERIODS = [
  { key: '2025-10', label: 'Okt 2025' },
  { key: '2025-11', label: 'Nov 2025' },
  { key: '2025-12', label: 'Des 2025' },
  { key: '2026-01', label: 'Jan 2026' },
  { key: '2026-02', label: 'Feb 2026' },
  { key: '2026-03', label: 'Mar 2026' },
  { key: '2026-04', label: 'Apr 2026' },
  { key: '2026-05', label: 'Mei 2026' },
  { key: '2026-06', label: 'Jun 2026' },
  { key: '2026-07', label: 'Jul 2026' },
  { key: '2026-08', label: 'Agu 2026' },
  { key: '2026-09', label: 'Sep 2026' },
  { key: '2026-10', label: 'Okt 2026' },
];

export const KasGrid: React.FC<KasGridProps> = ({
  members,
  currentUser,
  onUpdateMemberStatus,
  onOpenPaymentModalForMonth,
  onSelectMemberForDetail,
  onUpdateMemberInfo,
  onDeleteMember,
  onAddMember,
  showToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-08');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'all' | PaymentStatus>('all');

  // Quick Edit Modal State
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'anggota' | 'bendahara'>('anggota');

  // Delete Confirmation State
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);

  // Add Member Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'anggota' | 'bendahara'>('anggota');

  const currentPeriod = AVAILABLE_PERIODS.find((p) => p.key === selectedMonthKey) || {
    key: selectedMonthKey,
    label: selectedMonthKey,
  };
  const isBendahara = currentUser.role === 'bendahara';

  const handleOpenEdit = (m: Member, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingMember(m);
    setEditName(m.name);
    setEditPhone(m.phone);
    setEditEmail(m.email || '');
    setEditRole(m.role);
  };

  const handleSaveEditMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    if (!editName.trim() || !editPhone.trim()) {
      showToast('Nama dan nomor telepon wajib diisi!', 'error');
      return;
    }

    if (onUpdateMemberInfo) {
      onUpdateMemberInfo({
        ...editingMember,
        name: editName.trim(),
        phone: editPhone.trim(),
        email: editEmail.trim() || `${editName.toLowerCase().replace(/\s+/g, '')}@maxcci.id`,
        role: editRole,
      });
      showToast(`Data anggota ${editName} berhasil diperbarui!`, 'success');
    }
    setEditingMember(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingMember) return;
    if (onDeleteMember) {
      onDeleteMember(deletingMember.id);
      showToast(`Anggota ${deletingMember.name} telah berhasil dihapus dari sistem.`, 'info');
    }
    setDeletingMember(null);
  };

  const handleCreateNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      showToast('Nama dan nomor WhatsApp wajib diisi!', 'error');
      return;
    }

    const newId = `m-${Date.now()}`;
    const initialPayments: Record<string, PaymentStatus> = {};
    AVAILABLE_PERIODS.forEach((p) => {
      initialPayments[p.key] = 'belum_bayar';
    });

    const newMemberObj: Member = {
      id: newId,
      name: newName.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '')}@maxcci.id`,
      role: newRole,
      joinedDate: new Date().toISOString().split('T')[0],
      monthlyPayments: initialPayments,
    };

    if (onAddMember) {
      onAddMember(newMemberObj);
      showToast(`Anggota baru ${newName} berhasil ditambahkan!`, 'success');
    }

    // Reset Form
    setNewName('');
    setNewPhone('');
    setNewEmail('');
    setNewRole('anggota');
    setIsAddModalOpen(false);
  };

  // Filtered members list
  const filteredMembers = members.filter((member) => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.phone.includes(searchTerm);
    const memberStatus = member.monthlyPayments[selectedMonthKey] || 'belum_bayar';
    const matchesStatus =
      selectedStatusFilter === 'all' ? true : memberStatus === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate monthly stats
  const totalCount = members.length;
  const paidCount = members.filter(
    (m) => (m.monthlyPayments[selectedMonthKey] || 'belum_bayar') === 'lunas'
  ).length;
  const pendingCount = members.filter(
    (m) => m.monthlyPayments[selectedMonthKey] === 'pending'
  ).length;
  const unpaidCount = totalCount - paidCount - pendingCount;

  // Personal Member Data if regular member is logged in
  const loggedInMemberData = members.find((m) => m.id === currentUser.id);
  let memberPaidCount = 0;
  let memberUnpaidCount = 0;
  if (loggedInMemberData) {
    AVAILABLE_PERIODS.forEach((p) => {
      const st = loggedInMemberData.monthlyPayments[p.key] || 'belum_bayar';
      if (st === 'lunas') memberPaidCount++;
      else memberUnpaidCount++;
    });
  }

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">Status Pembayaran Uang Kas</h2>
            <span className="text-xs bg-indigo-950 text-indigo-300 border border-indigo-800 px-2 py-0.5 rounded-full font-bold">
              Periode Okt 2025 - Okt 2026
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {isBendahara
              ? 'Dashboard Master Bendahara: Pengelolaan penuh 26 anggota komunitas MaxCCI Cikampek.'
              : `Portal Anggota: Akses informasi kas pribadi Anda & transparansi kas komunitas.`}
          </p>
        </div>

        {/* Bendahara Privilege Badge */}
        <div
          className={`border p-3 rounded-xl flex items-center gap-2.5 text-xs ${
            isBendahara
              ? 'bg-amber-950/50 border-amber-800/80 text-amber-200'
              : 'bg-slate-800/80 border-slate-700/80 text-slate-300'
          }`}
        >
          <ShieldCheck
            className={`w-5 h-5 shrink-0 ${isBendahara ? 'text-amber-400' : 'text-indigo-400'}`}
          />
          <div>
            <span className="text-slate-400">Hak Akses Sistem: </span>
            <strong
              className={isBendahara ? 'text-amber-300 font-bold' : 'text-indigo-300 font-semibold'}
            >
              {isBendahara ? '👑 MASTER BENDAHARA (Akses Penuh)' : `👤 AKUN ANGGOTA (${currentUser.name})`}
            </strong>
            <p className="text-[10px] text-slate-400">
              {isBendahara
                ? 'Anda memiliki wewenang mengedit/menghapus anggota & menyetujui kas.'
                : 'Hanya Bendahara (Kahfi) yang berwenang mengubah data master seluruh anggota.'}
            </p>
          </div>
        </div>
      </div>

      {/* SPECIAL CARD FOR REGULAR MEMBER: PERSONAL KAS OVERVIEW */}
      {!isBendahara && loggedInMemberData && (
        <div className="bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-900 border-2 border-indigo-500/40 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-indigo-800/50 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white text-base shadow-md">
                {loggedInMemberData.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-white">{loggedInMemberData.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                    Akun Anda
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  WhatsApp: {loggedInMemberData.phone}
                </p>
              </div>
            </div>

            <button
              onClick={() => onOpenPaymentModalForMonth(selectedMonthKey)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow flex items-center gap-1.5 transition-all"
            >
              <CreditCard className="w-4 h-4" /> Bayar Kas Saya
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Sudah Lunas</span>
              <div className="text-base font-black text-emerald-400 mt-0.5">
                {memberPaidCount} dari {AVAILABLE_PERIODS.length} Bulan
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Tunggakan</span>
              <div className="text-base font-black text-rose-400 mt-0.5">
                {memberUnpaidCount} Bulan ({formatRupiah(memberUnpaidCount * 10000)})
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Bulan {currentPeriod.label}</span>
              <div className="mt-0.5">
                {(loggedInMemberData.monthlyPayments[selectedMonthKey] || 'belum_bayar') === 'lunas' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Lunas
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                    <XCircle className="w-3.5 h-3.5" /> Belum Bayar
                  </span>
                )}
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col justify-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Rekening Kas</span>
              <div className="text-xs font-bold text-white mt-0.5">
                SeaBank: {BENDAHARA_INFO.seabank}
              </div>
            </div>
          </div>

          {/* 13 Months Badges for the logged in member */}
          <div>
            <div className="text-[11px] font-bold text-indigo-300 mb-1.5">
              Riwayat Iuran Kas Pribadi (13 Periode):
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {AVAILABLE_PERIODS.map((p) => {
                const st = loggedInMemberData.monthlyPayments[p.key] || 'belum_bayar';
                const isPaid = st === 'lunas';
                const isPending = st === 'pending';
                return (
                  <div
                    key={p.key}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border ${
                      isPaid
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                        : isPending
                        ? 'bg-amber-950/80 text-amber-300 border-amber-800'
                        : 'bg-rose-950/70 text-rose-300 border-rose-900'
                    }`}
                  >
                    <span>{p.label.split(' ')[0]}</span>
                    {isPaid ? (
                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                    ) : isPending ? (
                      <Clock className="w-2.5 h-2.5 text-amber-400" />
                    ) : (
                      <X className="w-2.5 h-2.5 text-rose-400" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Transfer Quick Bayar Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              Bayar Kas Bulan {currentPeriod.label}
            </div>
            <div className="text-xs font-extrabold text-white mt-0.5">
              SeaBank: {BENDAHARA_INFO.seabank} | DANA: {BENDAHARA_INFO.danaOvo} (a/n {BENDAHARA_INFO.name})
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Transfer ke rekening bendahara & upload bukti bayar untuk konfirmasi otomatis
            </div>
          </div>
        </div>

        <button
          onClick={() => onOpenPaymentModalForMonth(selectedMonthKey)}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all"
        >
          <CreditCard className="w-4 h-4" /> Bayar Kas ({currentPeriod.label})
        </button>
      </div>

      {/* Month Picker Pills */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
          Pilih Periode Bulan Pembayaran:
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {AVAILABLE_PERIODS.map((period) => {
            const mKey = period.key;
            const isSelected = mKey === selectedMonthKey;
            const monthPaidCount = members.filter(
              (m) => m.monthlyPayments[mKey] === 'lunas'
            ).length;

            return (
              <button
                key={mKey}
                onClick={() => setSelectedMonthKey(mKey)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all flex flex-col items-center min-w-[90px] border ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md font-bold'
                    : 'bg-slate-800/60 text-slate-300 border-slate-700/60 hover:bg-slate-800'
                }`}
              >
                <span>{period.label}</span>
                <span
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {monthPaidCount}/{totalCount} Lunas
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Monthly Summary & Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Total Stat Cards */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Lunas Bulan Ini</div>
            <div className="text-lg font-black text-emerald-400 mt-0.5">{paidCount} Anggota</div>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-400" />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Menunggu Verifikasi</div>
            <div className="text-lg font-black text-amber-400 mt-0.5">{pendingCount} Anggota</div>
          </div>
          <Clock className="w-6 h-6 text-amber-400" />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Belum Bayar</div>
            <div className="text-lg font-black text-rose-400 mt-0.5">{unpaidCount} Anggota</div>
          </div>
          <XCircle className="w-6 h-6 text-rose-400" />
        </div>

        {/* Filter dropdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value as 'all' | PaymentStatus)}
            className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-lg p-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Semua Status</option>
            <option value="lunas">Hanya Lunas</option>
            <option value="pending">Hanya Menunggu</option>
            <option value="belum_bayar">Hanya Belum Bayar</option>
          </select>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Cari nama anggota atau nomor telepon..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Members Kas Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-800/40">
          <div className="text-xs font-bold text-white uppercase tracking-wider">
            Laporan Kas {currentPeriod.label} ({filteredMembers.length} Anggota)
          </div>
          <div className="flex items-center gap-2">
            {isBendahara && (
              <>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow flex items-center gap-1.5 transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5" /> + Tambah Anggota
                </button>
                <div className="text-[11px] text-amber-300 font-semibold bg-amber-950/80 border border-amber-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
                  <Edit2 className="w-3 h-3" /> Mode Pengeditan Bendahara Aktif
                </div>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-bold">Nama Anggota</th>
                <th className="py-3 px-4 font-bold">Nomor HP</th>
                <th className="py-3 px-4 font-bold">Role</th>
                <th className="py-3 px-4 font-bold">Status Kas ({currentPeriod.label})</th>
                <th className="py-3 px-4 font-bold text-right">Aksi & Pengaturan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Tidak ditemukan anggota dengan kriteria pencarian ini.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const status = member.monthlyPayments[selectedMonthKey] || 'belum_bayar';
                  const isUserSelf = member.id === currentUser.id;

                  return (
                    <tr
                      key={member.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isUserSelf ? 'bg-indigo-950/20' : ''
                      }`}
                    >
                      <td
                        onClick={() => onSelectMemberForDetail && onSelectMemberForDetail(member)}
                        className={`py-3.5 px-4 font-semibold text-white flex items-center gap-2.5 ${
                          onSelectMemberForDetail ? 'cursor-pointer group' : ''
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-800 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          {member.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-white font-bold flex items-center gap-1.5 group-hover:text-indigo-400 transition-colors">
                            {member.name}
                            {isUserSelf && (
                              <span className="text-[9px] bg-indigo-900 text-indigo-300 px-1.5 py-0.2 rounded font-normal">
                                Saya
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            Bergabung: {member.joinedDate}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-300">{member.phone}</td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            member.role === 'bendahara'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {member.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {status === 'lunas' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            Lunas (Rp 20.000)
                          </span>
                        )}
                        {status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800">
                            <Clock className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                            Menunggu Konfirmasi
                          </span>
                        )}
                        {status === 'belum_bayar' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800">
                            <XCircle className="w-3.5 h-3.5 text-rose-400" />
                            Belum Bayar
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* Member View Details */}
                          {onSelectMemberForDetail && (
                            <button
                              onClick={() => onSelectMemberForDetail(member)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-[11px] border border-slate-700 flex items-center gap-1 transition-colors"
                              title="Cek Detail Profil & Kas Anggota"
                            >
                              <Eye className="w-3 h-3 text-indigo-400" /> Cek
                            </button>
                          )}

                          {isBendahara && (
                            <>
                              {/* Direct Edit Member Button */}
                              <button
                                onClick={(e) => handleOpenEdit(member, e)}
                                className="px-2 py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 hover:text-white font-medium text-[11px] border border-indigo-800/80 flex items-center gap-1 transition-colors"
                                title={`Edit Data ${member.name}`}
                              >
                                <Edit2 className="w-3 h-3 text-indigo-400" /> Edit
                              </button>

                              {/* Direct Delete Member Button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeletingMember(member);
                                }}
                                className="px-2 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-300 hover:text-rose-100 font-medium text-[11px] border border-rose-800/60 flex items-center gap-1 transition-colors"
                                title={`Hapus ${member.name}`}
                              >
                                <Trash2 className="w-3 h-3 text-rose-400" /> Hapus
                              </button>
                            </>
                          )}

                          {isBendahara ? (
                            /* Bendahara Quick Status Controls */
                            status !== 'lunas' ? (
                              <button
                                onClick={() => {
                                  onUpdateMemberStatus(member.id, selectedMonthKey, 'lunas');
                                  showToast(
                                    `Status kas ${member.name} diubah menjadi LUNAS!`,
                                    'success'
                                  );
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] shadow flex items-center gap-1 transition-colors"
                              >
                                <Check className="w-3 h-3" /> Lunas
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  onUpdateMemberStatus(member.id, selectedMonthKey, 'belum_bayar');
                                  showToast(
                                    `Status kas ${member.name} diubah menjadi Belum Bayar.`,
                                    'info'
                                  );
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[10px] border border-slate-700"
                              >
                                Batal
                              </button>
                            )
                          ) : (
                            /* Regular Member View */
                            status !== 'lunas' && (
                              <button
                                onClick={() => onOpenPaymentModalForMonth(selectedMonthKey)}
                                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-bold shadow flex items-center gap-1.5 ml-auto"
                              >
                                <CreditCard className="w-3.5 h-3.5" /> Bayar Kas
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-indigo-400" /> Edit Data Anggota
              </h3>
              <button
                onClick={() => setEditingMember(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditMember} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nomor WhatsApp</label>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Role Komunitas</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as 'anggota' | 'bendahara')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="anggota">Anggota</option>
                  <option value="bendahara">Bendahara</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-rose-800 rounded-2xl max-w-sm w-full p-5 space-y-4 text-white shadow-2xl">
            <div className="flex items-center gap-2.5 text-rose-400 font-bold text-base">
              <div className="w-9 h-9 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-rose-500" />
              </div>
              Hapus Anggota Ini?
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus data anggota <strong>{deletingMember.name}</strong> ({deletingMember.phone}) dari daftar anggota aktif komunitas?
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingMember(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-400" /> Tambah Anggota Baru
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewMember} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rian Pratama"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nomor WhatsApp</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 081234567890"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email (Opsional)</label>
                <input
                  type="email"
                  placeholder="Contoh: rian@maxcci.id"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as 'anggota' | 'bendahara')}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="anggota">Anggota</option>
                  <option value="bendahara">Bendahara</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow"
                >
                  Tambahkan Anggota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
