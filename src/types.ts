export type Role = 'bendahara' | 'anggota';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: Role;
  avatar?: string;
  joinedDate: string;
}

export type PaymentStatus = 'lunas' | 'pending' | 'belum_bayar';

export interface MonthlyKasStatus {
  month: number; // 1 - 12
  year: number;
  status: PaymentStatus;
  amount: number;
  paidAt?: string;
  proofId?: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: Role;
  joinedDate: string;
  monthlyPayments: Record<string, PaymentStatus>; // key: "YYYY-MM", e.g., "2026-08": "lunas"
}

export type TransactionType = 'pemasukan' | 'pengeluaran';

export type TransactionCategory =
  | 'Iuran Kas'
  | 'Donasi / Sponsor'
  | 'Konsumsi Kopdar'
  | 'Sewa Tempat Kopdar'
  | 'Merchandise Komunitas'
  | 'Operasional'
  | 'Lain-lain';

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  date: string; // ISO String
  recordedBy: string; // Name of Bendahara
  description?: string;
  proofUrl?: string; // Optional image proof for expenses
}

export interface PaymentProof {
  id: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  month: string; // e.g. "2026-08"
  monthLabel: string; // e.g. "Agustus 2026"
  amount: number;
  method: 'QRIS' | 'DANA/OVO' | 'SeaBank' | 'Tunai';
  imageUrl: string; // Base64 DataURL or image URL
  notes?: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type AttendanceStatus = 'hadir' | 'izin' | 'sakit' | 'alpha';

export interface AttendanceRecord {
  memberId: string;
  memberName: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface KopdarSession {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  description: string;
  attendances: Record<string, AttendanceStatus>; // memberId -> AttendanceStatus
  notes?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
