export const POLICY_STATUS = ['pending', 'active', 'expired', 'cancelled'];
export const PAYMENT_STATUS = ['pending', 'paid', 'failed'];
export const CLAIM_STATUS = ['pending', 'processing', 'approved', 'rejected'];
export const ROLES = ['admin', 'technician', 'customer'];
import { API_URL } from './config';
export const BASE_URL = API_URL;

export const PLANS = {
  basic: { name: 'Basic Cover', price: 100 },
  full: { name: 'Full Cover', price: 250 },
};

export const titleCase = (s) =>
  s ? String(s).replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()) : '';

export const opts = (arr) => arr.map((v) => ({ value: v, label: titleCase(v) }));

export function fmtDateTime(v) {
  if (!v) return '—';
  const d = new Date(v);
  if (isNaN(d)) return String(v);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
}

export function fmtDate(v) {
  if (!v) return '—';
  const d = new Date(v);
  if (isNaN(d)) return String(v);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const toInputDate = (v) => (v ? String(v).slice(0, 10) : '');

export const money = (n) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(n) || 0);

export const initial = (n) => (n || '?').trim().charAt(0).toUpperCase();

const DEFAULT_MEDIA_BASE = `${BASE_URL.replace(/\/+$/, '')}/media`;

export function getMediaUrl(pathOrUrl, baseUrl = DEFAULT_MEDIA_BASE) {
  if (!pathOrUrl) return '';

  const value = String(pathOrUrl).trim();
  if (!value) return '';

  const normalizedBase = String(baseUrl).replace(/\/+$/, '');

  // Agar already full HTTP/HTTPS URL hai
  if (/^https?:\/\//i.test(value)) {
    return value.replace(/\/storage\//, '/api/media/');
  }

  // Extra prefixes hata kar clean relative path nikalna
  const cleanPath = value
    .replace(/^\/?storage\/app\/public\//i, '')
    .replace(/^\/?storage\//i, '')
    .replace(/^\/?api\/media\//i, '')
    .replace(/^\/+/, '');

  return cleanPath ? `${normalizedBase}/${cleanPath}` : '';
}