import React, { useState } from 'react';
import { KopdarSession, AttendanceStatus, Member, User } from '../types';
import { formatDateIndonesian, COMMUNITY_INFO } from '../utils/formatters';
import {
  CalendarCheck,
  MapPin,
  Clock,
  Plus,
  Users,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertCircle,
  Edit3,
  X,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';

interface KopdarAttendanceProps {
  kopdarSessions: KopdarSession[];
  members: Member[];
  currentUser: User;
  onUpdateAttendance: (
    sessionId: string,
    memberId: string,
    status: AttendanceStatus
  ) => void;
  onAddKopdarSession: (session: Omit<KopdarSession, 'id' | 'attendances'>) => void;
  onDeleteKopdarSession?: (sessionId: string) => void;
  onSelectMemberForDetail?: (member: Member) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const KopdarAttendance: React.FC<KopdarAttendanceProps> = ({
  kopdarSessions,
  members,
  currentUser,
  onUpdateAttendance,
  onAddKopdarSession,
  onDeleteKopdarSession,
  onSelectMemberForDetail,
  showToast,
}) => {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    kopdarSessions.length > 0 ? kopdarSessions[kopdarSessions.length - 1]?.id || '' : ''
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<KopdarSession | null>(null);

  // New Kopdar Form
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newTime, setNewTime] = useState('19:00 WIB');
  const [newLocation, setNewLocation] = useState('Kedai Kopi Bersama, Karawang');
  const [newDescription, setNewDescription] = useState('');

  const isBendahara = currentUser.role === 'bendahara';

  const activeSession = kopdarSessions.find((s) => s.id === selectedSessionId) || kopdarSessions[0];

  // Calculate session stats
  const totalMembers = members.length;
  let hadirCount = 0;
  let izinCount = 0;
  let sakitCount = 0;
  let alphaCount = 0;

  if (activeSession) {
    members.forEach((m) => {
      const st = activeSession.attendances[m.id];
      if (st === 'hadir') hadirCount++;
      else if (st === 'izin') izinCount++;
      else if (st === 'sakit') sakitCount++;
      else if (st === 'alpha') alphaCount++;
    });
  }

  const attendancePercent = totalMembers > 0 ? Math.round((hadirCount / totalMembers) * 100) : 0;

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) {
      showToast('Judul dan Lokasi Kopdar wajib diisi!', 'error');
      return;
    }

    onAddKopdarSession({
      title: newTitle.trim(),
      date: newDate,
      time: newTime.trim(),
      location: newLocation.trim(),
      description: newDescription.trim() || 'Pertemuan rutin bulanan komunitas.',
    });

    setIsAddModalOpen(false);
    showToast('Jadwal Kopdar baru berhasil dibuat!', 'success');
  };

  const handleConfirmDeleteSession = () => {
    if (sessionToDelete && onDeleteKopdarSession) {
      onDeleteKopdarSession(sessionToDelete.id);
      showToast(`Jadwal Kopdar "${sessionToDelete.title}" telah dihapus.`, 'info');
      setSessionToDelete(null);
      // Select next available session if possible
      const remaining = kopdarSessions.filter((s) => s.id !== sessionToDelete.id);
      if (remaining.length > 0) {
        setSelectedSessionId(remaining[remaining.length - 1].id);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400 p-0.5 bg-slate-950 shrink-0 shadow-lg">
            <img
              src={COMMUNITY_INFO.logoUrl}
              alt={COMMUNITY_INFO.fullName}
              className="w-full h-full object-cover rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">Absensi Kopdar {COMMUNITY_INFO.name}</h2>
              <span className="text-xs bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded-full font-bold">
                Cikampek
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Catat dan pantau tingkat kehadiran anggota {COMMUNITY_INFO.fullName} pada setiap kopdar bulanan.
            </p>
          </div>
        </div>

        {isBendahara && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Buat Jadwal Kopdar Baru
          </button>
        )}
      </div>

      {/* Kopdar Session Selector Pills */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
          Pilih Bulan / Pertemuan Kopdar:
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {kopdarSessions.map((session) => {
            const isSelected = session.id === selectedSessionId;
            return (
              <button
                key={session.id}
                onClick={() => setSelectedSessionId(session.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all flex flex-col items-start border min-w-[140px] ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md font-bold'
                    : 'bg-slate-800/60 text-slate-300 border-slate-700/60 hover:bg-slate-800'
                }`}
              >
                <span className="truncate max-w-[160px]">{session.title}</span>
                <span
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  📅 {session.date}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Session Details Card */}
      {activeSession && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                Detail Pertemuan Active
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">{activeSession.title}</h3>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-2">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  {formatDateIndonesian(activeSession.date)} ({activeSession.time})
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  {activeSession.location}
                </span>
              </div>
            </div>

            {/* Attendance Percentage Badge & Delete Button */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/80 text-center">
                <div className="text-[10px] font-bold text-slate-400 uppercase">
                  Tingkat Kehadiran
                </div>
                <div className="text-xl font-black text-emerald-400 mt-0.5">
                  {attendancePercent}%
                </div>
                <div className="text-[10px] text-slate-400">
                  {hadirCount} dari {totalMembers} Anggota
                </div>
              </div>

              {isBendahara && onDeleteKopdarSession && (
                <button
                  onClick={() => setSessionToDelete(activeSession)}
                  className="p-3 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 text-rose-300 text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all"
                  title="Hapus Jadwal Kopdar Ini"
                >
                  <Trash2 className="w-5 h-5 text-rose-400" />
                  <span className="text-[10px]">Hapus</span>
                </button>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-300 bg-slate-800/40 p-3 rounded-xl border border-slate-700/50">
            💬 <strong>Agenda:</strong> {activeSession.description}
          </p>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-bold uppercase text-emerald-400">Hadir</span>
              <div className="text-lg font-black text-emerald-300">{hadirCount}</div>
            </div>
            <div className="bg-sky-950/40 border border-sky-800/60 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-bold uppercase text-sky-400">Izin</span>
              <div className="text-lg font-black text-sky-300">{izinCount}</div>
            </div>
            <div className="bg-amber-950/40 border border-amber-800/60 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-bold uppercase text-amber-400">Sakit</span>
              <div className="text-lg font-black text-amber-300">{sakitCount}</div>
            </div>
            <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-2.5 text-center">
              <span className="text-[10px] font-bold uppercase text-rose-400">Alpha</span>
              <div className="text-lg font-black text-rose-300">{alphaCount}</div>
            </div>
          </div>

          {/* Attendance Checklist Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden mt-4">
            <div className="p-3 bg-slate-800/60 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-white uppercase tracking-wider">
                Daftar Absensi Anggota
              </span>
              <span className="text-[10px] text-slate-400">
                {isBendahara
                  ? 'Anda dapat mengubah status absensi siapapun sebagai Bendahara.'
                  : 'Anggota dapat mengubah status absensinya sendiri.'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 font-bold">Nama Anggota</th>
                    <th className="py-2.5 px-4 font-bold">Role</th>
                    <th className="py-2.5 px-4 font-bold">Status Absen</th>
                    <th className="py-2.5 px-4 font-bold text-right">Ubah Absensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {members.map((member) => {
                    const status = activeSession.attendances[member.id] || 'alpha';
                    const isUserSelf = member.id === currentUser.id;
                    const canEditThisMember = isBendahara || isUserSelf;

                    return (
                      <tr key={member.id} className="hover:bg-slate-900/60 transition-colors">
                        <td
                          onClick={() => onSelectMemberForDetail && onSelectMemberForDetail(member)}
                          className={`py-3 px-4 font-bold text-white flex items-center gap-2 ${
                            onSelectMemberForDetail ? 'cursor-pointer hover:text-indigo-400' : ''
                          }`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-slate-800 text-indigo-300 flex items-center justify-center text-[11px] shrink-0 font-bold">
                            {member.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              {member.name}
                              {isUserSelf && (
                                <span className="text-[9px] bg-indigo-900 text-indigo-300 px-1.5 rounded">
                                  Saya
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] font-normal text-slate-400 font-mono">
                              {member.phone}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                              member.role === 'bendahara'
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          {status === 'hadir' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Hadir
                            </span>
                          )}
                          {status === 'izin' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-800">
                              <HelpCircle className="w-3 h-3 text-sky-400" /> Izin
                            </span>
                          )}
                          {status === 'sakit' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                              <AlertCircle className="w-3 h-3 text-amber-400" /> Sakit
                            </span>
                          )}
                          {status === 'alpha' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                              <XCircle className="w-3 h-3 text-rose-400" /> Alpha
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right">
                          {canEditThisMember ? (
                            <div className="inline-flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                              {(['hadir', 'izin', 'sakit', 'alpha'] as const).map((st) => (
                                <button
                                  key={st}
                                  onClick={() => {
                                    onUpdateAttendance(activeSession.id, member.id, st);
                                    showToast(
                                      `Absensi ${member.name} diubah menjadi ${st.toUpperCase()}`,
                                      'info'
                                    );
                                  }}
                                  className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded transition-all ${
                                    status === st
                                      ? st === 'hadir'
                                        ? 'bg-emerald-600 text-white'
                                        : st === 'izin'
                                        ? 'bg-sky-600 text-white'
                                        : st === 'sakit'
                                        ? 'bg-amber-600 text-white'
                                        : 'bg-rose-600 text-white'
                                      : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">
                              Hanya Bendahara / Pemilik
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add New Kopdar Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-lg text-white">Buat Jadwal Kopdar Baru</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Judul Acara Kopdar
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kopdar Rutin September & Pembentukan Panitia"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Jam
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="19:00 WIB"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Lokasi Pertemuan
                </label>
                <input
                  type="text"
                  required
                  placeholder="Kedai Kopi Bersama / Balai Warga"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Deskripsi / Agenda Pembahasan
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Tuliskan topik utama yang akan dibahas saat kopdar."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg"
                >
                  Simpan Kopdar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Kopdar Confirmation Modal */}
      {sessionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-rose-800 rounded-2xl max-w-sm w-full p-5 space-y-4 text-white shadow-2xl">
            <h3 className="font-bold text-base text-rose-400 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-rose-500" /> Hapus Jadwal Kopdar?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus jadwal kopdar <strong>"{sessionToDelete.title}"</strong> ({sessionToDelete.date}) beserta seluruh riwayat absensinya?
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setSessionToDelete(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDeleteSession}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Ya, Hapus Kopdar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
