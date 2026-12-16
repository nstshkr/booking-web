const URL_KEY = 'booking_api_url';
const TOKEN_KEY = 'booking_token';

export function getApiUrl() {
  return localStorage.getItem(URL_KEY) || '';
}

export function saveApiUrl(url) {
  const clean = url.trim().replace(/\/+$/, '');
  localStorage.setItem(URL_KEY, clean);
  return clean;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const base = getApiUrl();
  if (!base) {
    throw new Error('Сначала укажите адрес сервера');
  }

  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${base}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Ошибка запроса (${res.status})`);
  }
  return data;
}

export async function login(email, password) {
  const base = getApiUrl();
  if (!base) throw new Error('Сначала укажите адрес сервера');

  const body = new URLSearchParams({ username: email, password });
  const res = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Ошибка входа');
  }
  setToken(data.access_token);
  return data;
}