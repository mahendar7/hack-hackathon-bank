export type UserRole = 'customer' | 'admin';

export interface SessionUser {
  id: string;
  customerId: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

export interface CheckTokenResponse {
  valid: boolean;
  expired?: boolean;
  user?: SessionUser;
  expiresAt?: number;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:3001';

const USER_CACHE_KEY = 'mybank_user';

export function setCachedUser(user: SessionUser): void {
  sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
}

export function getCachedUser(): SessionUser | null {
  try {
    const raw = sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function clearCachedUser(): void {
  sessionStorage.removeItem(USER_CACHE_KEY);
  localStorage.removeItem('mybank_jwt_token');
  localStorage.removeItem('mybank_jwt_session');
  localStorage.removeItem('mybank_user');
}

export async function checkAuthToken(
  bearerToken?: string
): Promise<CheckTokenResponse> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/auth/checkToken`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(bearerToken ? { token: bearerToken } : {}),
  });

  if (response.status === 401) {
    clearCachedUser();
    return { valid: false, expired: true };
  }

  if (!response.ok) {
    throw new Error(`Token check failed (HTTP ${response.status})`);
  }

  const data = (await response.json()) as CheckTokenResponse;
  if (data.valid && data.user) {
    setCachedUser(data.user);
  } else {
    clearCachedUser();
  }

  return data;
}

export function logoutUser(navigate?: (to: string, options?: { replace?: boolean }) => void): void {
  clearCachedUser();

  if (navigate) {
    navigate('/login', { replace: true });
  } else if (typeof window !== 'undefined') {
    window.location.replace('/login');
  }
}