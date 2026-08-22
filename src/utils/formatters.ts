export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDateIndonesian = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
};

export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const getMonthYearLabel = (monthKey: string): string => {
  // monthKey is "YYYY-MM"
  const [year, monthStr] = monthKey.split('-');
  const monthIdx = parseInt(monthStr, 10) - 1;
  if (monthIdx >= 0 && monthIdx < 12) {
    return `${MONTH_NAMES_ID[monthIdx]} ${year}`;
  }
  return monthKey;
};

export const createWhatsAppUrl = (
  phone: string,
  message: string
): string => {
  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) {
    cleanPhone = '62' + cleanPhone.substring(1);
  }
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};

import logoImage from '../assets/images/maxcci_logo_1786629043272.jpg';
import qrisImage from '../assets/images/qris_poster_new_1787321793269.jpg';

export const COMMUNITY_INFO = {
  name: 'MaxCCI',
  fullName: 'Maxim Community Cikampek',
  tagline: 'Transportasi Online',
  logoUrl: logoImage,
};

export const BENDAHARA_INFO = {
  name: 'Kahfi Surya Putra',
  phone: '085691639924',
  danaOvo: '085691639924',
  seabank: '901119595750',
  qris: {
    merchantName: 'KAHFI SURYA PUTRA, TRANSPORTASI',
    nmid: 'ID1025464883277',
    imageUrl: qrisImage,
  },
  standardKasNominal: 10000,
};
