import React, { useState } from 'react';
import { User, Role, Member } from '../types';
import { loadTreasurerPin, saveTreasurerPin, DEFAULT_TREASURER_PIN } from '../utils/storage';
import { BENDAHARA_INFO } from '../utils/formatters';
import {
  X,
  UserCheck,
  ShieldCheck,
  Lock,
  Phone,
  UserPlus,
  LogIn,
  KeyRound,
  CheckCircle2,
  Sparkles,
  Search,
  Crown,
  ShieldAlert,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: Member[];
  currentUser: User;
  onSelectUser: (user: User) => void;
  onRegisterMember: (newMember: Member) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  members,
  currentUser,
  onSelectUser,
  onRegisterMember,
  showToast,
}) => {
  const [authTab, setAuthTab] = useState<'member' | 'bendahara' | 'register'>('member');
  const [searchTerm, setSearchTerm] = useState('');
  const [phoneSearch, setPhoneSearch] = useState('');
  
  // Bendahara Login States
  const [bendaharaPin, setBendaharaPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Register States
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');

  if (!isOpen) return null;

  // Filter regular members (excluding bendahara if in member tab, or including)
  const regularMembers = members.filter((m) => m.role === 'anggota');
  const bendaharaMember = members.find((m) => m.role === 'bendahara') || {
    id: 'm-18',
    name: 'Kahfi Surya Putra',
    phone: '085691639924',
    email: 'kahfi@maxcci.id',
    role: 'bendahara' as Role,
    joinedDate: '2026-01-01',
    monthlyPayments: {},
  };

  const filteredMembers = regularMembers.filter((m) => {
    const matchName = m.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPhone = m.phone.includes(searchTerm) || m.phone.includes(phoneSearch);
    return matchName || matchPhone;
  });

  const handleSelectMember = (member: Member) => {
    const user: User = {
      id: member.id,
      name: member.name,
      phone: member.phone,
      email: member.email,
      role: 'anggota',
      joinedDate: member.joinedDate,
    };
    onSelectUser(user);
    showToast(`Berhasil masuk sebagai Anggota: ${member.name}`, 'success');
    onClose();
  };

  const handleLoginBendahara = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = loadTreasurerPin();

    if (bendaharaPin !== storedPin && bendaharaPin !== DEFAULT_TREASURER_PIN) {
      setPinError(`PIN salah! PIN Master Bendahara default: ${DEFAULT_TREASURER_PIN}`);
      showToast('PIN Bendahara salah! Periksa kembali.', 'error');
      return;
    }

    setPinError('');
    const user: User = {
      id: bendaharaMember.id,
      name: bendaharaMember.name,
      phone: bendaharaMember.phone,
      email: bendaharaMember.email,
      role: 'bendahara',
      joinedDate: bendaharaMember.joinedDate,
    };
    onSelectUser(user);
    showToast(`Otoritas Master Aktif! Selamat datang Bendahara ${bendaharaMember.name}`, 'success');
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nameInput.trim() || !phoneInput.trim()) {
      showToast('Nama dan nomor WhatsApp wajib diisi!', 'error');
      return;
    }

    const newMember: Member = {
      id: `m-${Date.now()}`,
      name: nameInput.trim(),
      phone: phoneInput.trim(),
      email: emailInput.trim() || `${nameInput.toLowerCase().replace(/\s+/g, '')}@maxcci.id`,
      role: 'anggota',
      joinedDate: new Date().toISOString().split('T')[0],
      monthlyPayments: {},
    };

    onRegisterMember(newMember);

    const user: User = {
      id: newMember.id,
      name: newMember.name,
      phone: newMember.phone,
      email: newMember.email,
      role: 'anggota',
      joinedDate: newMember.joinedDate,
    };

    onSelectUser(user);
    showToast(`Pendaftaran berhasil! Anda kini masuk sebagai ${newMember.name}`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full shadow-2xl text-white overflow-hidden my-8">
        {/* Modal Header */}
        <div className="p-5 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Akses Masuk Komunitas</h3>
              <p className="text-xs text-slate-400">Pilih akses akun anggota atau bendahara</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-3 bg-slate-950/70 p-1.5 border-b border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setAuthTab('member')}
            className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              authTab === 'member'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Anggota
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('bendahara')}
            className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              authTab === 'bendahara'
                ? 'bg-amber-600 text-white shadow'
                : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            Bendahara
          </button>
          <button
            type="button"
            onClick={() => setAuthTab('register')}
            className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              authTab === 'register'
                ? 'bg-slate-700 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Daftar
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 max-h-[72vh] overflow-y-auto space-y-4">
          {/* TAB 1: MEMBER LOGIN */}
          {authTab === 'member' && (
            <div className="space-y-4">
              <div className="bg-indigo-950/40 border border-indigo-800/60 rounded-xl p-3 text-xs text-indigo-200 leading-relaxed">
                <p className="font-bold text-indigo-300 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-400" /> Akses Anggota Pribadi
                </p>
                <p className="text-[11px] text-indigo-200/80 mt-1">
                  Pilih nama Anda atau cari nomor WhatsApp untuk masuk ke dashboard kas dan riwayat pembayaran pribadi Anda.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Cari nama anggota atau nomor HP..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Member List */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {filteredMembers.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-500">
                    Tidak ditemukan anggota dengan nama/nomor tersebut.
                  </p>
                ) : (
                  filteredMembers.map((m) => {
                    const isCurrent = currentUser.id === m.id && currentUser.role === 'anggota';
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectMember(m)}
                        className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                          isCurrent
                            ? 'bg-indigo-900/50 border-indigo-500 text-white'
                            : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-700/60 flex items-center justify-center font-bold text-xs text-indigo-300">
                            {m.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-xs flex items-center gap-1.5">
                              {m.name}
                              {isCurrent && (
                                <span className="text-[10px] text-emerald-400 font-normal">
                                  (Sedang Aktif)
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">{m.phone}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400">
                          Masuk <LogIn className="w-3 h-3" />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: BENDAHARA MASTER ACCESS */}
          {authTab === 'bendahara' && (
            <form onSubmit={handleLoginBendahara} className="space-y-4">
              <div className="bg-amber-950/40 border border-amber-800/80 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                  <span>Akses Master Bendahara Komunitas</span>
                </div>
                <p className="text-xs text-amber-200/90 leading-relaxed">
                  Hanya <strong>Bendahara ({BENDAHARA_INFO.name})</strong> yang memiliki otoritas penuh untuk:
                </p>
                <ul className="text-[11px] text-amber-200/80 list-disc list-inside space-y-0.5">
                  <li>Mengakses data dan status kas <strong>seluruh 26 anggota</strong></li>
                  <li>Mengedit, menambah, dan menghapus anggota</li>
                  <li>Menandai status lunas / verifikasi bukti bayar kas</li>
                  <li>Mencatat pemasukan & pengeluaran kas komunitas</li>
                </ul>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                  <span>PIN Keamanan Bendahara</span>
                  <span className="text-[10px] text-amber-400 font-normal">PIN Pengujian: 123456</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Masukkan 6 Digit PIN Master..."
                    value={bendaharaPin}
                    onChange={(e) => {
                      setBendaharaPin(e.target.value);
                      setPinError('');
                    }}
                    className="w-full bg-slate-950 border border-amber-800/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 tracking-widest font-mono"
                  />
                </div>
                {pinError && <p className="text-[11px] text-rose-400 mt-1">{pinError}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 text-xs font-extrabold shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" /> Masuk Sebagai Bendahara (Master)
              </button>
            </form>
          )}

          {/* TAB 3: REGISTER NEW MEMBER */}
          {authTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-300">
                Pendaftaran anggota baru KasKita MaxCCI Cikampek. Anggota yang terdaftar akan langsung memiliki akses mandiri.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rian Saputra"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nomor HP / WhatsApp
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 081234567890"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  placeholder="Contoh: rian@maxcci.id"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-2 mt-2"
              >
                <UserPlus className="w-4 h-4" /> Daftar & Masuk Akun
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

