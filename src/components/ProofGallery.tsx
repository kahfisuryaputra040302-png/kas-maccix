import React, { useState } from 'react';
import { PaymentProof, User, PaymentStatus } from '../types';
import { formatRupiah, formatDateIndonesian } from '../utils/formatters';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  ShieldCheck,
  Check,
  X,
  FileText,
  Filter,
  UserCheck,
  Trash2,
  QrCode,
  CreditCard,
  Building2,
} from 'lucide-react';

interface ProofGalleryProps {
  proofs: PaymentProof[];
  currentUser: User;
  onApproveProof: (proof: PaymentProof) => void;
  onRejectProof: (proofId: string, reason: string) => void;
  onDeleteProof?: (proofId: string) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const ProofGallery: React.FC<ProofGalleryProps> = ({
  proofs,
  currentUser,
  onApproveProof,
  onRejectProof,
  onDeleteProof,
  showToast,
}) => {
  const [selectedProof, setSelectedProof] = useState<PaymentProof | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>(
    'all'
  );
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [rejectingProofId, setRejectingProofId] = useState<string | null>(null);
  const [deletingProofId, setDeletingProofId] = useState<string | null>(null);

  const isBendahara = currentUser.role === 'bendahara';

  const filteredProofs = proofs.filter((p) => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchMethod = methodFilter === 'all' || p.method === methodFilter;
    return matchStatus && matchMethod;
  });

  const handleConfirmReject = (proofId: string) => {
    if (!rejectionReason.trim()) {
      showToast('Alasan penolakan wajib diisi!', 'error');
      return;
    }
    onRejectProof(proofId, rejectionReason.trim());
    setRejectingProofId(null);
    setRejectionReason('');
    if (selectedProof?.id === proofId) {
      setSelectedProof(null);
    }
    showToast('Bukti pembayaran ditolak.', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Galeri Bukti Pembayaran Kas</h2>
          <p className="text-xs text-slate-400 mt-1">
            Riwayat penyimpanan struk & bukti bayar SeaBank, DANA, OVO, & Tunai dari seluruh anggota.
          </p>
        </div>

        {/* Filter dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Method filter */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 p-2 rounded-xl border border-slate-700/80">
            <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none"
            >
              <option value="all" className="bg-slate-900">Semua Metode</option>
              <option value="SeaBank" className="bg-slate-900">SeaBank</option>
              <option value="DANA/OVO" className="bg-slate-900">DANA / OVO</option>
              <option value="Tunai" className="bg-slate-900">Tunai</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2 bg-slate-800/80 p-2 rounded-xl border border-slate-700/80">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')
              }
              className="bg-transparent text-xs text-white focus:outline-none"
            >
              <option value="all" className="bg-slate-900">
                Semua Status ({proofs.length})
              </option>
              <option value="pending" className="bg-slate-900">
                Menunggu ({proofs.filter((p) => p.status === 'pending').length})
              </option>
              <option value="approved" className="bg-slate-900">
                Disetujui ({proofs.filter((p) => p.status === 'approved').length})
              </option>
              <option value="rejected" className="bg-slate-900">
                Ditolak ({proofs.filter((p) => p.status === 'rejected').length})
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Proofs Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProofs.length === 0 ? (
          <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
            Tidak ada bukti pembayaran dengan filter ini.
          </div>
        ) : (
          filteredProofs.map((proof) => (
            <div
              key={proof.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all shadow-sm"
            >
              <div className="space-y-3">
                {/* Header Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400 bg-indigo-950/80 border border-indigo-800 px-2.5 py-0.5 rounded-full">
                    {proof.monthLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {proof.method === 'QRIS' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/90 border border-emerald-700 px-2 py-0.5 rounded-full">
                        <QrCode className="w-2.5 h-2.5" /> QRIS
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-300 bg-slate-800 px-2 py-0.5 rounded-full">
                        {proof.method}
                      </span>
                    )}

                    {proof.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-950/80 border border-amber-800 px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3 h-3 animate-spin" /> Menunggu
                      </span>
                    )}
                    {proof.status === 'approved' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Disetujui
                      </span>
                    )}
                    {proof.status === 'rejected' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-950/80 border border-rose-800 px-2.5 py-0.5 rounded-full">
                        <XCircle className="w-3 h-3" /> Ditolak
                      </span>
                    )}
                  </div>
                </div>

                {/* Member Details */}
                <div>
                  <h4 className="font-bold text-white text-base">{proof.memberName}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Nominal:{' '}
                    <strong className="text-emerald-400 font-bold">
                      {formatRupiah(proof.amount)}
                    </strong>{' '}
                    via <strong className={proof.method === 'QRIS' ? 'text-emerald-400' : 'text-sky-300'}>{proof.method}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Dikirim: {formatDateIndonesian(proof.submittedAt)}
                  </p>
                </div>

                {/* Image Thumbnail Box */}
                <div
                  onClick={() => setSelectedProof(proof)}
                  className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden cursor-pointer group relative aspect-video flex items-center justify-center"
                >
                  <img
                    src={proof.imageUrl}
                    alt={`Bukti Bayar ${proof.memberName}`}
                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-xs text-white font-bold">
                    <Eye className="w-4 h-4" /> Lihat Struk Lengkap
                  </div>
                </div>

                {proof.notes && (
                  <p className="text-xs text-slate-300 bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/50">
                    "{proof.notes}"
                  </p>
                )}

                {proof.status === 'rejected' && proof.rejectionReason && (
                  <p className="text-xs text-rose-300 bg-rose-950/50 p-2 rounded-lg border border-rose-800/80">
                    Alasan Ditolak: {proof.rejectionReason}
                  </p>
                )}
              </div>

              {/* Action Buttons for Bendahara or Owner */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                {isBendahara && proof.status === 'pending' && (
                  <div className="flex-1 flex items-center gap-2">
                    <button
                      onClick={() => {
                        onApproveProof(proof);
                        showToast(`Bukti bayar ${proof.memberName} disetujui!`, 'success');
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1 transition-colors"
                    >
                      <Check className="w-4 h-4" /> Setujui
                    </button>
                    <button
                      onClick={() => setRejectingProofId(proof.id)}
                      className="py-2 px-3 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <X className="w-4 h-4" /> Tolak
                    </button>
                  </div>
                )}

                {(isBendahara || proof.memberPhone === currentUser.phone) && onDeleteProof && (
                  <button
                    onClick={() => setDeletingProofId(proof.id)}
                    className="py-2 px-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800/80 text-rose-400 hover:text-rose-300 text-xs font-semibold flex items-center gap-1 transition-colors ml-auto"
                    title="Hapus Bukti Pembayaran Ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Rejection Modal */}
      {rejectingProofId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 space-y-4 text-white shadow-2xl">
            <h3 className="font-bold text-base text-rose-400">Tolak Bukti Pembayaran</h3>
            <p className="text-xs text-slate-300">
              Berikan alasan agar anggota dapat mengirimkan ulang bukti bayar yang benar.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Contoh: Nominal transfer kurang, atau foto tidak terbaca."
              rows={3}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setRejectingProofId(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => handleConfirmReject(rejectingProofId)}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 text-white shadow-2xl overflow-hidden relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-lg text-white">Struk {selectedProof.memberName}</h3>
                <p className="text-xs text-slate-400">{selectedProof.monthLabel} • {selectedProof.method}</p>
              </div>
              <button
                onClick={() => setSelectedProof(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-center max-h-[60vh] overflow-auto">
              <img
                src={selectedProof.imageUrl}
                alt="Detail Struk"
                className="max-h-[50vh] object-contain rounded-lg shadow"
              />
            </div>

            <div className="text-xs text-slate-300 space-y-1 bg-slate-800/60 p-3 rounded-xl border border-slate-700/60">
              <p>Nominal: <strong className="text-emerald-400">{formatRupiah(selectedProof.amount)}</strong></p>
              <p>Metode: <strong className={selectedProof.method === 'QRIS' ? 'text-emerald-400 font-bold' : 'text-sky-300'}>{selectedProof.method}</strong></p>
              <p>Nomor Kontak: <strong>{selectedProof.memberPhone}</strong></p>
              {selectedProof.notes && <p>Catatan: "{selectedProof.notes}"</p>}
            </div>

            {isBendahara && selectedProof.status === 'pending' && (
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    onApproveProof(selectedProof);
                    setSelectedProof(null);
                    showToast(`Bukti bayar ${selectedProof.memberName} disetujui!`, 'success');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                >
                  Setujui Kas Sekarang
                </button>
              </div>
            )}

            {(isBendahara || selectedProof.memberPhone === currentUser.phone) && onDeleteProof && (
              <div className="pt-2 border-t border-slate-800 flex justify-end">
                <button
                  onClick={() => {
                    setDeletingProofId(selectedProof.id);
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" /> Hapus Bukti Pembayaran
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Proof Confirmation Modal */}
      {deletingProofId && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-rose-800 rounded-2xl max-w-sm w-full p-5 space-y-4 text-white shadow-2xl">
            <h3 className="font-bold text-base text-rose-400 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-rose-500" /> Hapus Bukti Pembayaran?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus bukti pembayaran kas ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setDeletingProofId(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  if (onDeleteProof && deletingProofId) {
                    onDeleteProof(deletingProofId);
                    showToast('Bukti pembayaran berhasil dihapus.', 'info');
                    setDeletingProofId(null);
                    if (selectedProof?.id === deletingProofId) {
                      setSelectedProof(null);
                    }
                  }
                }}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

