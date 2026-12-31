import { Platform } from 'react-native';

import { User } from '@/types';

const TOKEN_STORAGE_KEY = 'padmapath_auth_token';
const USER_STORAGE_KEY = 'padmapath_auth_user';

function readWebStorage(key: string): string | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeWebStorage(key: string, value: string | null) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota/private mode errors
  }
}

function resolveApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const { hostname, port } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:4000/api';
    }
    const isPrivateLanHost =
      /^192\.168\./.test(hostname) ||
      /^10\./.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname) ||
      hostname.endsWith('.local');
    if (isPrivateLanHost && port === '8081') {
      return `http://${hostname}:4000/api`;
    }
    // On deployed domains (e.g. Vercel), route to same-origin /api serverless functions
    return '/api';
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:4000/api';
  }
  return 'http://localhost:4000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

let authToken: string | null = readWebStorage(TOKEN_STORAGE_KEY);

export function setApiToken(token: string | null) {
  authToken = token;
  writeWebStorage(TOKEN_STORAGE_KEY, token);
}

export function getApiToken(): string | null {
  if (!authToken) {
    authToken = readWebStorage(TOKEN_STORAGE_KEY);
  }
  return authToken;
}

export function setStoredUser(user: User | null) {
  writeWebStorage(USER_STORAGE_KEY, user ? JSON.stringify(user) : null);
}

export function getStoredUser(): User | null {
  const raw = readWebStorage(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export async function apiRequest<T = unknown>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
  } = {}
): Promise<T> {
  const token = getApiToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(
      `Unable to reach the PadmaPath API (${API_BASE_URL}). Please ensure the backend server is running.`
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return data as T;
}
