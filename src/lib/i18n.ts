import { createContext, useContext } from 'react';
import type { Lang } from '@/types/nexora';

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}

export function pickLang(lang: Lang, bn: string, en: string): string {
  return lang === 'bn' ? bn : en;
}

export function maskPhone(phone: string, canViewRaw: boolean): string {
  if (canViewRaw) return phone;
  if (phone.length < 7) return '***';
  return `${phone.slice(0, 5)}****${phone.slice(-2)}`;
}

export function maskAddress(address: string, canViewRaw: boolean): string {
  if (canViewRaw) return address;
  const parts = address.split(',');
  return parts.length > 1 ? `***, ${parts[parts.length - 1].trim()}` : '*** (Hidden for non-owner role)';
}

export interface UIContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (bn: string, en: string) => string;
  dataSaver: boolean;
  setDataSaver: (v: boolean) => void;
  persona: 'seller' | 'reseller' | 'admin';
  setPersona: (p: 'seller' | 'reseller' | 'admin') => void;
  tourOpen: boolean;
  setTourOpen: (v: boolean) => void;
  toast: (msgBn: string, msgEn: string, tone?: 'success' | 'warning' | 'error') => void;
}

export const UIContext = createContext<UIContextValue | null>(null);

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
