import type { CurrencyCode } from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; locale: string; rateFromNGN: number }
> = {
  NGN: { symbol: '₦', label: 'Nigerian Naira (NGN)', locale: 'en-NG', rateFromNGN: 1 },
  USD: { symbol: '$', label: 'US Dollar (USD)', locale: 'en-US', rateFromNGN: 1 / 1550 },
  GBP: { symbol: '£', label: 'British Pound (GBP)', locale: 'en-GB', rateFromNGN: 1 / 1960 },
  EUR: { symbol: '€', label: 'Euro (EUR)', locale: 'en-IE', rateFromNGN: 1 / 1680 },
  GHS: { symbol: '₵', label: 'Ghanaian Cedi (GHS)', locale: 'en-GH', rateFromNGN: 1 / 102 },
  KES: { symbol: 'KSh ', label: 'Kenyan Shilling (KES)', locale: 'en-KE', rateFromNGN: 1 / 12 },
};

export function formatCurrency(
  amountInBase: number,
  currency: CurrencyCode = 'NGN',
  options?: { compact?: boolean; decimals?: number }
): string {
  const safe = Number.isFinite(amountInBase) ? amountInBase : 0;
  const meta = CURRENCY_META[currency] || CURRENCY_META.NGN;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);

  if (options?.compact) {
    if (abs >= 1_000_000_000) {
      return `${sign}${meta.symbol}${(abs / 1_000_000_000).toFixed(1)}B`;
    }
    if (abs >= 1_000_000) {
      return `${sign}${meta.symbol}${(abs / 1_000_000).toFixed(2)}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${meta.symbol}${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}k`;
    }
  }

  const decimals = options?.decimals ?? (currency === 'NGN' || currency === 'KES' ? 0 : 2);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${meta.symbol}${formatted}`;
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('en-US');
}

export function formatDate(iso: string, opts?: { includeTime?: boolean }): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  if (opts?.includeTime) {
    return date.toLocaleString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-NG', { day: '2-digit', month: 'short' });
}

export function toInputDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function safeExternalImageUrl(url?: string): string | null {
  if (!url) return null;
  if (url.startsWith('data:image/png;base64,') || url.startsWith('data:image/jpeg;base64,') || url.startsWith('data:image/webp;base64,')) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^\+?\d{7,15}$/.test(cleaned);
}

export function daysAgoIso(days: number, hour = 10, minute = 30): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
