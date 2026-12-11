import type { PriceStatus, VerificationStatus } from '../types';

export function formatPeso(amount: number, decimals = 2): string {
  if (!Number.isFinite(amount)) return '₱0.00';
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getVerificationLabel(status: VerificationStatus): string {
  return status === 'VERIFIED'
    ? 'VERIFIED CURRENT MARKET PRICE'
    : 'DEMO DATA';
}

export function getPriceStatusStyle(status: PriceStatus): {
  textColor: string;
  symbol: string;
} {
  switch (status) {
    case 'Price Increased':
      return { textColor: 'text-red-700', symbol: '▲' };
    case 'Price Decreased':
      return { textColor: 'text-[#2E7D32]', symbol: '▼' };
    default:
      return { textColor: 'text-[#525252]', symbol: '—' };
  }
}

export const BUKIDNON_MUNICIPALITIES = [
  'Malaybalay City',
  'Valencia City',
  'Maramag',
  'Don Carlos',
  'Manolo Fortich',
  'Quezon',
  'San Fernando',
  'Impasug-ong',
  'Sumilao',
  'Baungon',
  'Lantapan',
  'Talakag',
  'Pangantucan',
  'Kalilangan',
  'Kadingilan',
  'Dangcagan',
  'Kitaotao',
  'Cabanglasan',
  'Libona',
  'Malitbog',
  'Kibawe',
  'Damulog',
];
