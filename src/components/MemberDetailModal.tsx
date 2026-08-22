import React, { useState } from 'react';
import { Member, PaymentStatus, KopdarSession, User } from '../types';
import { formatRupiah, formatDateIndonesian } from '../utils/formatters';
import {
  X,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  MessageCircle,
  ShieldCheck,
  Edit2,
  Trash2,
  UserCheck,
  Award,
  CalendarCheck,
} from 'lucide-react';

interface MemberDetailModalProps {
  member: Member | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  kopdarSessions: KopdarSession[];
  onUpdateMemberStatus: (memberId: string, monthKey: string, status: PaymentStatus) => void;
  onUpdateMemberInfo?: (updatedMember: Member) => void;
  onDeleteMember?: (memberId: string) => void;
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

export const MemberDetailModal: React.FC<MemberDetailModalProps> = ({
  member,
  isOpen,
  onClose,
  currentUser,
  kopdarSessions,
  onUpdateMemberStatus,
  onUpdateMemberInfo,
  onDeleteMember,
  showToast,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'anggota' | 'bendahara'>('anggota');
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  if (!isOpen || !member) return null;

  const isBendahara = currentUser.role === 'bendahara';

  // Format phone number for WhatsApp
  const cleanPhone = member.phone.replace(/[^0-9]/g, '');
  const waPhone = cleanPhone.startsWith('0') ? `62${cleanPhone.substring(1)}` : cleanPhone;
  const waUrl = `https://wa.me/${waPhone}?text=Halo%20${encodeURIComponent(
    member.name
  )},%20salam%20dari%20KasKita%20MaxCCI%20Cikampek.`;

  // Financial Stats
  const totalMonths = AVAILABLE_PERIODS.length;
  let paidMonthsCount = 0;
  let pendingMonthsCount = 0;
  let unpaidMonthsCount = 0;

  AVAILABLE_PERIODS.forEach((p) => {
    const st = member.monthlyPayments[p.key] || 'belum_bayar';
    if (st === 'lunas') paidMonthsCount++;
    else if (st === 'pending') pendingMonthsCount++;
    else unpaidMonthsCount++;
  });

  const unpaidTotalAmount = unpaidMonthsCount * 10000;

  // Kopdar Stats
  let hadirKopdar = 0;
  let totalKopdar = kopdarSessions.length;

  kopdarSessions.forEach((s) => {
    if (s.attendances[member.id] === 'hadir') {
      hadirKopdar++;
    }
  });

  const kopdarPercent = totalKopdar > 0 ? Math.round((hadirKopdar / totalKopdar) * 100) : 0;

  const startEdit = () => {
    setEditName(member.name);
    setEditPhone(member.phone);
    setEditEmail(member.email || '');
    setEditRole(member.role);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editPhone.trim()) {
      showToast('Nama dan nomor telepon wajib diisi!', 'error');
      return;
    }

    if (onUpdateMemberInfo) {
      onUpdateMemberInfo({
        ...member,
        name: editName.trim(),
        phone: editPhone.trim(),
        email: editEmail.trim() || `${editName.toLowerCase().replace(/\s+/g, '')}@maxcci.id`,
        role: editRole,
      });
      showToast(`Data anggota ${editName} berhasil diperbarui!`, 'success');
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (onDeleteMember) {
      onDeleteMember(member.id);
      showToast(`Anggota ${member.name} telah dihapus.`, 'info');
      setShowConfirmDelete(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 text-white shadow-2xl relative my-8">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center font-bold text-lg shrink-0">
              {member.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-white">{member.name}</h3>
                <span
                  className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                    member.role === 'bendahara'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {member.role}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2 font-mono">
                <Phone className="w-3 h-3 text-emerald-400" /> {member.phone} • Joined {member.joinedDate}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form or View Profile */}
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="space-y-4 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <h4 className="font-bold text-sm text-indigo-400 flex items-center gap-1.5">
              <Edit2 className="w-4 h-4" /> Edit Profil Anggota
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Nomor WhatsApp</label>
                <input
                  type="text"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role Komunitas</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as 'anggota' | 'bendahara')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="anggota">Anggota</option>
                  <option value="bendahara">Bendahara</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Quick Action Bar & Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Status Kas Terbayar
                </span>
                <div className="text-xl font-black text-emerald-400 mt-1">
                  {paidMonthsCount} / {totalMonths} <span className="text-xs text-slate-400 font-normal">Bulan</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Tunggakan: <strong className="text-rose-400">{formatRupiah(unpaidTotalAmount)}</strong>
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Kehadiran Kopdar
                </span>
                <div className="text-xl font-black text-sky-400 mt-1">
                  {kopdarPercent}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {hadirKopdar} dari {totalKopdar} Pertemuan
                </div>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-center items-center text-center">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition-all"
                >
                  <MessageCircle className="w-4 h-4" /> Hubungi WhatsApp
                </a>
                <span className="text-[10px] text-slate-500 mt-1.5 font-mono">{member.phone}</span>
              </div>
            </div>

            {/* Monthly Kas Payment Matrix for this member */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-400" /> Riwayat Kas per Bulan
                </h4>
                {isBendahara && (
                  <span className="text-[10px] text-amber-400 font-semibold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/80">
                    Klik badge untuk ubah status
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {AVAILABLE_PERIODS.map((period) => {
                  const status = member.monthlyPayments[period.key] || 'belum_bayar';
                  return (
                    <div
                      key={period.key}
                      onClick={() => {
                        if (isBendahara) {
                          const nextStatus: PaymentStatus =
                            status === 'lunas'
                              ? 'belum_bayar'
                              : status === 'belum_bayar'
                              ? 'pending'
                              : 'lunas';
                          onUpdateMemberStatus(member.id, period.key, nextStatus);
                          showToast(
                            `Status ${period.label} ${member.name} diubah ke ${nextStatus.toUpperCase()}`,
                            'info'
                          );
                        }
                      }}
                      className={`p-2 rounded-xl border text-xs flex flex-col justify-between transition-all ${
                        isBendahara ? 'cursor-pointer hover:opacity-90' : ''
                      } ${
                        status === 'lunas'
                          ? 'bg-emerald-950/50 border-emerald-800/80 text-emerald-300'
                          : status === 'pending'
                          ? 'bg-amber-950/50 border-amber-800/80 text-amber-300'
                          : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                      }`}
                    >
                      <span className="font-bold text-[11px]">{period.label}</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] uppercase font-extrabold">
                          {status === 'lunas'
                            ? 'LUNAS'
                            : status === 'pending'
                            ? 'PENDING'
                            : 'BELUM'}
                        </span>
                        {status === 'lunas' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        {status === 'pending' && <Clock className="w-3.5 h-3.5 text-amber-400" />}
                        {status === 'belum_bayar' && <XCircle className="w-3.5 h-3.5 text-rose-400" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Kopdar Attendance List */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                <CalendarCheck className="w-4 h-4 text-sky-400" /> Catatan Kehadiran Kopdar
              </h4>

              {kopdarSessions.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Belum ada riwayat kopdar.</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {kopdarSessions.map((s) => {
                    const st = s.attendances[member.id] || 'alpha';
                    return (
                      <div
                        key={s.id}
                        className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-white">{s.title}</div>
                          <div className="text-[10px] text-slate-400">{s.date} • {s.location}</div>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            st === 'hadir'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : st === 'izin'
                              ? 'bg-sky-950 text-sky-300 border border-sky-800'
                              : st === 'sakit'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800'
                              : 'bg-rose-950 text-rose-300 border border-rose-800'
                          }`}
                        >
                          {st}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bendahara Options: Edit & Delete Member */}
            {isBendahara && (
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={startEdit}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-bold flex items-center gap-1.5 border border-slate-700"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profil Anggota
                </button>

                <button
                  onClick={() => setShowConfirmDelete(true)}
                  className="px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-bold flex items-center gap-1.5 border border-rose-800"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus Anggota
                </button>
              </div>
            )}
          </>
        )}

        {/* Delete Confirmation Dialog */}
        {showConfirmDelete && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm">
            <div className="bg-slate-900 border border-rose-800 rounded-2xl max-w-sm w-full p-5 space-y-4 text-white shadow-2xl">
              <h4 className="font-bold text-base text-rose-400 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-500" /> Hapus Anggota ini?
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Apakah Anda yakin ingin menghapus data anggota <strong>{member.name}</strong> dari sistem komunitas?
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setShowConfirmDelete(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
