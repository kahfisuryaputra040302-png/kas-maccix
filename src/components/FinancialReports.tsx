import React, { useState } from 'react';
import { Transaction, TransactionCategory, TransactionType, User } from '../types';
import { formatRupiah, formatDateIndonesian } from '../utils/formatters';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Plus,
  Search,
  Filter,
  Download,
  Printer,
  Edit,
  Trash2,
  X,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  FileSpreadsheet,
} from 'lucide-react';

interface FinancialReportsProps {
  transactions: Transaction[];
  currentUser: User;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const FinancialReports: React.FC<FinancialReportsProps> = ({
  transactions,
  currentUser,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  showToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<TransactionType>('pemasukan');
  const [formCategory, setFormCategory] = useState<TransactionCategory>('Iuran Kas');
  const [formAmount, setFormAmount] = useState<number>(20000);
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const isBendahara = currentUser.role === 'bendahara';

  // Filtered transactions
  const filteredTxs = transactions.filter((tx) => {
    const matchesSearch =
      tx.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.description && tx.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === 'all' ? true : tx.type === typeFilter;
    const matchesCat = categoryFilter === 'all' ? true : tx.category === categoryFilter;
    return matchesSearch && matchesType && matchesCat;
  });

  // Calculate totals
  const totalIncome = transactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((acc, t) => acc + t.amount, 0);

  const finalBalance = totalIncome - totalExpense;

  const handleOpenAddModal = () => {
    if (!isBendahara) {
      showToast('Penambahan transaksi hanya dapat dilakukan oleh Bendahara Kahfi!', 'error');
      return;
    }
    setEditingTx(null);
    setFormTitle('');
    setFormType('pemasukan');
    setFormCategory('Iuran Kas');
    setFormAmount(20000);
    setFormDescription('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    if (!isBendahara) {
      showToast('Pengeditan transaksi hanya dapat dilakukan oleh Bendahara!', 'error');
      return;
    }
    setEditingTx(tx);
    setFormTitle(tx.title);
    setFormType(tx.type);
    setFormCategory(tx.category);
    setFormAmount(tx.amount);
    setFormDescription(tx.description || '');
    setFormDate(new Date(tx.date).toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle.trim() || formAmount <= 0) {
      showToast('Judul dan nominal wajib diisi dengan benar!', 'error');
      return;
    }

    if (editingTx) {
      onEditTransaction({
        ...editingTx,
        title: formTitle.trim(),
        type: formType,
        category: formCategory,
        amount: formAmount,
        description: formDescription.trim(),
        date: new Date(formDate).toISOString(),
      });
      showToast('Transaksi berhasil diperbarui!', 'success');
    } else {
      onAddTransaction({
        title: formTitle.trim(),
        type: formType,
        category: formCategory,
        amount: formAmount,
        recordedBy: currentUser.name,
        description: formDescription.trim(),
        date: new Date(formDate).toISOString(),
      });
      showToast('Transaksi baru berhasil dicatat!', 'success');
    }

    setIsModalOpen(false);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Judul Transaksi', 'Jenis', 'Kategori', 'Nominal (Rp)', 'Tanggal', 'Pencatat'];
    const rows = filteredTxs.map((t) => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      t.type.toUpperCase(),
      t.category,
      t.amount,
      new Date(t.date).toLocaleDateString('id-ID'),
      t.recordedBy,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_KasKita_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Laporan Keuangan Kas berhasil diunduh dalam format CSV!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">Laporan Keuangan Transparan</h2>
            <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-bold">
              100% Terbuka
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Rincian seluruh pemasukan dan pengeluaran uang kas komunitas secara transparan.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4 text-sky-400" /> Export CSV
          </button>

          {isBendahara && (
            <button
              onClick={handleOpenAddModal}
              className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-bold shadow flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> Catat Transaksi Baru
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase">Total Pemasukan</div>
            <div className="text-xl font-black text-sky-400 mt-1">{formatRupiah(totalIncome)}</div>
          </div>
          <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase">Total Pengeluaran</div>
            <div className="text-xl font-black text-rose-400 mt-1">{formatRupiah(totalExpense)}</div>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase">Saldo Akhir Kas</div>
            <div className="text-xl font-black text-emerald-400 mt-1">{formatRupiah(finalBalance)}</div>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari transaksi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
            className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Semua Jenis Transaksi</option>
            <option value="pemasukan">Hanya Pemasukan</option>
            <option value="pengeluaran">Hanya Pengeluaran</option>
          </select>
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Semua Kategori</option>
            <option value="Iuran Kas">Iuran Kas</option>
            <option value="Donasi / Sponsor">Donasi / Sponsor</option>
            <option value="Konsumsi Kopdar">Konsumsi Kopdar</option>
            <option value="Sewa Tempat Kopdar">Sewa Tempat Kopdar</option>
            <option value="Merchandise Komunitas">Merchandise Komunitas</option>
            <option value="Operasional">Operasional</option>
            <option value="Lain-lain">Lain-lain</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 bg-slate-800/40 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Riwayat Transaksi Keuangan ({filteredTxs.length})
          </span>
          {!isBendahara && (
            <span className="text-[10px] text-slate-400">Mode Pembaca (Pengeditan khusus Bendahara)</span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-bold">Judul & Deskripsi</th>
                <th className="py-3 px-4 font-bold">Kategori</th>
                <th className="py-3 px-4 font-bold">Tanggal</th>
                <th className="py-3 px-4 font-bold">Pencatat</th>
                <th className="py-3 px-4 font-bold text-right">Nominal</th>
                {isBendahara && <th className="py-3 px-4 font-bold text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan={isBendahara ? 6 : 5} className="py-8 text-center text-slate-500">
                    Tidak ada transaksi ditemukan.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-xs flex items-center gap-2">
                        <span
                          className={`p-1 rounded ${
                            tx.type === 'pemasukan'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {tx.type === 'pemasukan' ? (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5" />
                          )}
                        </span>
                        {tx.title}
                      </div>
                      {tx.description && (
                        <div className="text-[11px] text-slate-400 mt-0.5">{tx.description}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-300">{tx.category}</td>

                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      {formatDateIndonesian(tx.date)}
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 font-semibold">{tx.recordedBy}</td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span
                        className={`font-black ${
                          tx.type === 'pemasukan' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tx.type === 'pemasukan' ? '+' : '-'} {formatRupiah(tx.amount)}
                      </span>
                    </td>

                    {isBendahara && (
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(tx)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                            title="Edit Transaksi"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
                                onDeleteTransaction(tx.id);
                                showToast('Transaksi berhasil dihapus!', 'info');
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-400 hover:text-rose-200"
                            title="Hapus Transaksi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full p-5 space-y-4 text-white shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-lg text-white">
                {editingTx ? 'Edit Transaksi Kas' : 'Catat Transaksi Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Jenis Transaksi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormType('pemasukan')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      formType === 'pemasukan'
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    + Pemasukan
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormType('pengeluaran')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      formType === 'pengeluaran'
                        ? 'bg-rose-600 text-white border-rose-500 shadow'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    - Pengeluaran
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Judul Transaksi
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Beli Kopi & Snack Kopdar Agustus"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Kategori
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as TransactionCategory)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Iuran Kas">Iuran Kas</option>
                    <option value="Donasi / Sponsor">Donasi / Sponsor</option>
                    <option value="Konsumsi Kopdar">Konsumsi Kopdar</option>
                    <option value="Sewa Tempat Kopdar">Sewa Tempat Kopdar</option>
                    <option value="Merchandise Komunitas">Merchandise Komunitas</option>
                    <option value="Operasional">Operasional</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={formAmount}
                  onChange={(e) => setFormAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-emerald-400 font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Keterangan / Catatan Transaksi
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Catatan tambahan lokasi, rincian item, dll."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
