import { Member, Transaction, PaymentProof, KopdarSession, User } from '../types';
import {
  INITIAL_MEMBERS,
  INITIAL_TRANSACTIONS,
  INITIAL_PROOFS,
  INITIAL_KOPDAR_SESSIONS,
} from '../data/initialData';

const KEYS = {
  MEMBERS: 'kaskita_members_v6',
  TRANSACTIONS: 'kaskita_transactions_v6',
  PROOFS: 'kaskita_proofs_v6',
  KOPDAR: 'kaskita_kopdar_v6',
  CURRENT_USER: 'kaskita_current_user_v6',
  TREASURER_PIN: 'kaskita_treasurer_pin_v1',
};

export const DEFAULT_TREASURER_PIN = '123456';

export const loadMembers = (): Member[] => {
  try {
    const data = localStorage.getItem(KEYS.MEMBERS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load members', e);
  }
  return INITIAL_MEMBERS;
};

export const saveMembers = (members: Member[]) => {
  try {
    localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
  } catch (e) {
    console.error('Failed to save members', e);
  }
};

export const loadTransactions = (): Transaction[] => {
  try {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load transactions', e);
  }
  return INITIAL_TRANSACTIONS;
};

export const saveTransactions = (txs: Transaction[]) => {
  try {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(txs));
  } catch (e) {
    console.error('Failed to save transactions', e);
  }
};

export const loadProofs = (): PaymentProof[] => {
  try {
    const data = localStorage.getItem(KEYS.PROOFS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load proofs', e);
  }
  return INITIAL_PROOFS;
};

export const saveProofs = (proofs: PaymentProof[]) => {
  try {
    localStorage.setItem(KEYS.PROOFS, JSON.stringify(proofs));
  } catch (e) {
    console.error('Failed to save proofs', e);
  }
};

export const loadKopdarSessions = (): KopdarSession[] => {
  try {
    const data = localStorage.getItem(KEYS.KOPDAR);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load kopdar sessions', e);
  }
  return INITIAL_KOPDAR_SESSIONS;
};

export const saveKopdarSessions = (sessions: KopdarSession[]) => {
  try {
    localStorage.setItem(KEYS.KOPDAR, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to save kopdar sessions', e);
  }
};

export const loadCurrentUser = (): User => {
  try {
    const data = localStorage.getItem(KEYS.CURRENT_USER);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Failed to load current user', e);
  }
  // Default to Bendahara Kahfi for smooth testing or Anggota
  return {
    id: 'm-19',
    name: 'Kahfi Surya Putra',
    phone: '085691639924',
    email: 'kahfi.bendahara@komunitas.id',
    role: 'bendahara',
    joinedDate: '2026-01-01',
  };
};

export const saveCurrentUser = (user: User) => {
  try {
    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save current user', e);
  }
};

export const loadTreasurerPin = (): string => {
  return localStorage.getItem(KEYS.TREASURER_PIN) || DEFAULT_TREASURER_PIN;
};

export const saveTreasurerPin = (pin: string) => {
  localStorage.setItem(KEYS.TREASURER_PIN, pin);
};

export const resetAllData = () => {
  localStorage.removeItem(KEYS.MEMBERS);
  localStorage.removeItem(KEYS.TRANSACTIONS);
  localStorage.removeItem(KEYS.PROOFS);
  localStorage.removeItem(KEYS.KOPDAR);
  localStorage.removeItem(KEYS.CURRENT_USER);
  localStorage.removeItem(KEYS.TREASURER_PIN);
};
