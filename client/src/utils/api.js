const TOKEN_KEY = 'maa_boutique_token';
const DEFAULT_PROD_API_URL = 'https://maa-boutique.onrender.com';

function resolveApiOrigin() {
  const envUrl = (import.meta.env.VITE_API_URL || '').trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '').replace(/\/api$/i, '');
  }

  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (import.meta.env.PROD && !isLocalHost) {
    return DEFAULT_PROD_API_URL;
  }

  return '';
}

const RAW_API_URL = resolveApiOrigin();

export const API_ORIGIN = RAW_API_URL;
export const CURRENCY_SYMBOL = '₹';
export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;
export const GST_RATE = 0.05;

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function resolveImageUrl(src) {
  if (!src) return '/images/hero-mobile.jpg';
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  if (src.startsWith('/uploads/') && RAW_API_URL) {
    return `${RAW_API_URL}${src}`;
  }
  return src;
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${RAW_API_URL}/api${normalizedPath}`;

  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to reach the Maa Boutique server. Please check your connection and try again.');
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => ({}))
    : {};

  if (!res.ok) {
    if (res.status === 401 && token && !normalizedPath.startsWith('/auth/login')) {
      setAuthToken(null);
    }
    throw new Error(
      data.message ||
        (res.status === 404
          ? 'API endpoint not found. Check VITE_API_URL configuration.'
          : `Request failed (${res.status})`)
    );
  }
  return data;
}

export function formatPrice(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '';
  return `₹${Math.round(Number(amount)).toLocaleString('en-IN')}`;
}

export function calculateCartTotals(subtotal, discount = 0) {
  const safeSubtotal = Math.max(0, Math.round(Number(subtotal) || 0));
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, Math.round(Number(discount) || 0)));
  const discountedSubtotal = Math.max(0, safeSubtotal - safeDiscount);
  const shipping =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const tax = Math.round(discountedSubtotal * GST_RATE);
  const total = Math.max(0, discountedSubtotal + shipping + tax);
  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    shipping,
    tax,
    total,
  };
}
