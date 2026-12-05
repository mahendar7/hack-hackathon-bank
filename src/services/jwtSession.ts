import type { SafeUser } from './authApi';

export interface JwtPayload {
  sub: string;
  customerId: string;
  role: 'customer' | 'admin';
  name: string;
  email: string;
  iat: number;
  exp: number;
}

export interface AuthSession {
  token: string;
  user: SafeUser;
  expiresAt: number; // epoch ms
}

const TOKEN_STORAGE_KEY = 'mybank_jwt_token';
const SESSION_STORAGE_KEY = 'mybank_jwt_session';

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(base64Url: string): string {
  const padded = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const normalized = padded + '='.repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

// Demo signing helper for json-server mock environment; move signing to backend in production
async function signHmacSha256(signingInput: string, secret: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const key = await globalThis.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sigBuffer = await globalThis.crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(signingInput)
    );
    const bytes = new Uint8Array(sigBuffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  return toBase64Url(`${signingInput}.${secret.slice(0, 8)}`);
}

export async function createJwtForUser(
  user: SafeUser,
  expiresInSeconds = 3600 // 1 hour default
): Promise<AuthSession> {
  const secret =
    import.meta.env.VITE_JWT_SECRET || 'mybank-dev-secret-change-in-env';
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + expiresInSeconds;

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload: JwtPayload = {
    sub: user.id,
    customerId: user.customerId,
    role: user.role,
    name: user.name,
    email: user.email,
    iat: nowSec,
    exp: expSec,
  };

  const encodedHeader = toBase64Url(JSON.stringify(header));
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = await signHmacSha256(signingInput, secret);
  const token = `${signingInput}.${signature}`;

  const session: AuthSession = {
    token,
    user,
    expiresAt: expSec * 1000,
  };

  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  // Keep compatibility if any page reads mybank_user
  localStorage.setItem('mybank_user', JSON.stringify(user));

  return session;
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(fromBase64Url(parts[1])) as JwtPayload;
  } catch {
    return null;
  }
}

export function getValidJwtSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as AuthSession;
    const payload = decodeJwtPayload(session.token);
    const nowSec = Math.floor(Date.now() / 1000);

    if (!payload || payload.exp <= nowSec) {
      clearJwtSession();
      return null;
    }

    return session;
  } catch {
    clearJwtSession();
    return null;
  }
}

export function clearJwtSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem('mybank_user');
}