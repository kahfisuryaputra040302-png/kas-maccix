import React, { useState, useEffect } from 'react';
import {
  Member,
  Transaction,
  PaymentProof,
  KopdarSession,
  User,
  ToastMessage,
  PaymentStatus,
  AttendanceStatus,
} from './types';
import {
  loadMembers,
  saveMembers,
  loadTransactions,
  saveTransactions,
  loadProofs,
  saveProofs,
  loadKopdarSessions,
  saveKopdarSessions,
  loadCurrentUser,
  saveCurrentUser,
  resetAllData,
} from './utils/storage';
import { BENDAHARA_INFO } from './utils/formatters';

// Components
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/Toast';
import { Dashboard } from './components/Dashboard';
import { KasGrid } from './components/KasGrid';
import { ProofGallery } from './components/ProofGallery';
import { FinancialReports } from './components/FinancialReports';
import { KopdarAttendance } from './components/KopdarAttendance';
import { PaymentModal } from './components/PaymentModal';
import { AuthModal } from './components/AuthModal';
import { MemberDetailModal } from './components/MemberDetailModal';
import { BendaharaInfoCard } from './components/BendaharaInfoCard';
import { RotateCcw, HeartHandshake } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [members, setMembers] = useState<Member[]>(loadMembers);
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions);
  const [proofs, setProofs] = useState<PaymentProof[]>(loadProofs);
  const [kopdarSessions, setKopdarSessions] = useState<KopdarSession[]>(loadKopdarSessions);
  const [currentUser, setCurrentUser] = useState<User>(loadCurrentUser);

  // Modals & UI state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedMonthKeyForPayment, setSelectedMonthKeyForPayment] = useState<string | undefined>();
  const [selectedMemberForDetail, setSelectedMemberForDetail] = useState<Member | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Sync to localStorage
  useEffect(() => {
    saveMembers(members);
  }, [members]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveProofs(proofs);
  }, [proofs]);

  useEffect(() => {
    saveKopdarSessions(kopdarSessions);
  }, [kopdarSessions]);

  useEffect(() => {
    saveCurrentUser(currentUser);
  }, [currentUser]);

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // State Handler: Update Member Kas Status
  const handleUpdateMemberKasStatus = (
    memberId: string,
    monthKey: string,
    status: PaymentStatus
  ) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          return {
            ...m,
            monthlyPayments: {
              ...m.monthlyPayments,
              [monthKey]: status,
            },
          };
        }
        return m;
      })
    );
  };

  // State Handler: Submit Proof of Payment
  const handleSubmitProof = (
    proofData: Omit<PaymentProof, 'id' | 'submittedAt' | 'status'>
  ) => {
    const newProof: PaymentProof = {
      ...proofData,
      id: `prf-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };

    setProofs((prev) => [newProof, ...prev]);

    // Update member's status to pending for that month
    handleUpdateMemberKasStatus(proofData.memberId, proofData.month, 'pending');
  };

  // State Handler: Approve Payment Proof (Bendahara)
  const handleApproveProof = (proof: PaymentProof) => {
    // 1. Mark proof as approved
    setProofs((prev) =>
      prev.map((p) =>
        p.id === proof.id
          ? {
              ...p,
              status: 'approved',
              reviewedBy: currentUser.name,
              reviewedAt: new Date().toISOString(),
            }
          : p
      )
    );

    // 2. Mark member's kas as lunas for that month
    handleUpdateMemberKasStatus(proof.memberId, proof.month, 'lunas');

    // 3. Add income transaction automatically into Financial Reports
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: `Pembayaran Kas ${proof.monthLabel} (${proof.memberName})`,
      type: 'pemasukan',
      category: 'Iuran Kas',
      amount: proof.amount,
      date: new Date().toISOString(),
      recordedBy: currentUser.name,
      description: `Verifikasi bukti bayar via ${proof.method}. Catatan: ${proof.notes || '-'}`,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  // State Handler: Reject Payment Proof (Bendahara)
  const handleRejectProof = (proofId: string, reason: string) => {
    const proof = proofs.find((p) => p.id === proofId);
    if (proof) {
      // Revert member status back to belum_bayar
      handleUpdateMemberKasStatus(proof.memberId, proof.month, 'belum_bayar');
    }

    setProofs((prev) =>
      prev.map((p) =>
        p.id === proofId
          ? {
              ...p,
              status: 'rejected',
              rejectionReason: reason,
              reviewedBy: currentUser.name,
              reviewedAt: new Date().toISOString(),
            }
          : p
      )
    );
  };

  // State Handler: Financial Transactions CRUD
  const handleAddTransaction = (newTxData: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...newTxData,
      id: `tx-${Date.now()}`,
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  const handleEditTransaction = (updatedTx: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updatedTx.id ? updatedTx : t)));
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  // State Handler: Kopdar Attendance
  const handleUpdateAttendance = (
    sessionId: string,
    memberId: string,
    status: AttendanceStatus
  ) => {
    setKopdarSessions((prev) =>
      prev.map((s) => {
        if (s.id === sessionId) {
          return {
            ...s,
            attendances: {
              ...s.attendances,
              [memberId]: status,
            },
          };
        }
        return s;
      })
    );
  };

  const handleAddKopdarSession = (
    sessionData: Omit<KopdarSession, 'id' | 'attendances'>
  ) => {
    const initialAttendances: Record<string, AttendanceStatus> = {};
    members.forEach((m) => {
      initialAttendances[m.id] = 'alpha';
    });

    const newSession: KopdarSession = {
      ...sessionData,
      id: `kopdar-${Date.now()}`,
      attendances: initialAttendances,
    };

    setKopdarSessions((prev) => [...prev, newSession]);
  };

  // State Handler: Kopdar Session Management
  const handleDeleteKopdarSession = (sessionId: string) => {
    setKopdarSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };

  // State Handler: Payment Proof Deletion
  const handleDeleteProof = (proofId: string) => {
    setProofs((prev) => prev.filter((p) => p.id !== proofId));
  };

  // State Handler: Member Profile & Management
  const handleUpdateMemberInfo = (updatedMember: Member) => {
    setMembers((prev) => prev.map((m) => (m.id === updatedMember.id ? updatedMember : m)));
    if (selectedMemberForDetail?.id === updatedMember.id) {
      setSelectedMemberForDetail(updatedMember);
    }
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    if (selectedMemberForDetail?.id === memberId) {
      setSelectedMemberForDetail(null);
    }
  };

  // State Handler: Member Registration
  const handleRegisterMember = (newMember: Member) => {
    setMembers((prev) => [...prev, newMember]);
  };

  // Reset Data Handler
  const handleReset = () => {
    if (confirm('Reset ulang seluruh data ke sampel awal?')) {
      resetAllData();
      window.location.reload();
    }
  };

  const pendingProofCount = proofs.filter((p) => p.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
      {/* Toast System */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenPaymentModal={() => {
          setSelectedMonthKeyForPayment(undefined);
          setIsPaymentModalOpen(true);
        }}
        pendingProofCount={pendingProofCount}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Tab 1: Dashboard */}
        {activeTab === 'dashboard' && (
          <Dashboard
            transactions={transactions}
            members={members}
            proofs={proofs}
            kopdarSessions={kopdarSessions}
            currentUser={currentUser}
            onNavigate={setActiveTab}
            onOpenPaymentModal={() => {
              setSelectedMonthKeyForPayment(undefined);
              setIsPaymentModalOpen(true);
            }}
            showToast={showToast}
          />
        )}

        {/* Tab 2: Kas Status Matrix */}
        {activeTab === 'kas' && (
          <KasGrid
            members={members}
            currentUser={currentUser}
            onUpdateMemberStatus={handleUpdateMemberKasStatus}
            onOpenPaymentModalForMonth={(mKey) => {
              setSelectedMonthKeyForPayment(mKey);
              setIsPaymentModalOpen(true);
            }}
            onSelectMemberForDetail={(m) => setSelectedMemberForDetail(m)}
            onUpdateMemberInfo={handleUpdateMemberInfo}
            onDeleteMember={handleDeleteMember}
            onAddMember={handleRegisterMember}
            showToast={showToast}
          />
        )}

        {/* Tab 3: Proof Gallery */}
        {activeTab === 'proofs' && (
          <ProofGallery
            proofs={proofs}
            currentUser={currentUser}
            onApproveProof={handleApproveProof}
            onRejectProof={handleRejectProof}
            onDeleteProof={handleDeleteProof}
            showToast={showToast}
          />
        )}

        {/* Tab 4: Kopdar Monthly Attendance */}
        {activeTab === 'kopdar' && (
          <KopdarAttendance
            kopdarSessions={kopdarSessions}
            members={members}
            currentUser={currentUser}
            onUpdateAttendance={handleUpdateAttendance}
            onAddKopdarSession={handleAddKopdarSession}
            onDeleteKopdarSession={handleDeleteKopdarSession}
            onSelectMemberForDetail={(m) => setSelectedMemberForDetail(m)}
            showToast={showToast}
          />
        )}

        {/* Tab 5: Financial Reports */}
        {activeTab === 'reports' && (
          <FinancialReports
            transactions={transactions}
            currentUser={currentUser}
            onAddTransaction={handleAddTransaction}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            showToast={showToast}
          />
        )}

        {/* Tab 6: Bendahara Contact Info */}
        {activeTab === 'bendahara' && (
          <div className="space-y-6">
            <BendaharaInfoCard
              onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
              showToast={showToast}
            />

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-lg text-white">Tentang Transparansi KasKita</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Aplikasi <strong>KasKita</strong> diciptakan khusus untuk menjamin 100% transparansi
                laporan keuangan kas komunitas. Seluruh anggota dapat memantau status pembayaran
                uang kas bulanan, mengecek rekapan pengeluaran & pemasukan, serta mengisi absensi setiap kali kopdar diselenggarakan.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <h4 className="font-bold text-sm text-emerald-400">Hubungi Bendahara Kahfi</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    WhatsApp: <strong>085691639924</strong>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Email: <strong>kahfi.bendahara@komunitas.id</strong>
                  </p>
                </div>

                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <h4 className="font-bold text-sm text-sky-400">Rekening Pembayaran</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    DANA / OVO: <strong>085691639924</strong> (a/n Kahfi Surya Putra)
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    SeaBank: <strong>901119595750</strong> (a/n Kahfi Surya Putra)
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/80 border-t border-slate-800 py-6 mt-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-emerald-400" />
            <span>
              <strong>KasKita</strong> • Sistem Kas & Transparansi Keuangan Komunitas
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-500 text-[11px]">
            <span>Bendahara: Kahfi Surya Putra (085691639924)</span>
            <button
              onClick={handleReset}
              className="text-slate-500 hover:text-slate-300 flex items-center gap-1 underline"
              title="Reset data ke sampel awal"
            >
              <RotateCcw className="w-3 h-3" /> Reset Sample
            </button>
          </div>
        </div>
      </footer>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        currentUser={currentUser}
        onSubmitProof={handleSubmitProof}
        showToast={showToast}
        defaultMonthKey={selectedMonthKeyForPayment}
      />

      {/* Auth / Account Switcher Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        members={members}
        currentUser={currentUser}
        onSelectUser={setCurrentUser}
        onRegisterMember={handleRegisterMember}
        showToast={showToast}
      />

      {/* Member Detail & Profile Inspector Modal ("Cek Anggota") */}
      <MemberDetailModal
        member={selectedMemberForDetail}
        isOpen={!!selectedMemberForDetail}
        onClose={() => setSelectedMemberForDetail(null)}
        currentUser={currentUser}
        kopdarSessions={kopdarSessions}
        onUpdateMemberStatus={handleUpdateMemberKasStatus}
        onUpdateMemberInfo={handleUpdateMemberInfo}
        onDeleteMember={handleDeleteMember}
        showToast={showToast}
      />
    </div>
  );
}
