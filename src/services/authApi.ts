import {
  setCachedUser,
  type SessionUser,
  type UserRole,
} from './jwtSession';

export interface UserRecord extends SessionUser {
  password?: string;
}

export type SafeUser = Omit<UserRecord, 'password'>;

export interface LoginResult {
  user: SafeUser;
  token?: string;
}

export interface RegisterUserPayload {
  name: string;
  email: string;
  customerId: string;
  password: string;
  phone?: string;
  role?: UserRole;
  consentToDataUsage: boolean;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:3001';

export async function loginWithJsonServer(
  customerIdInput: string,
  passwordInput: string
): Promise<LoginResult> {
  const normalizedCustomerId = customerIdInput.trim().toUpperCase();

  // 1. Try real auth backend endpoint POST /api/auth/login (sets HttpOnly cookie)
  try {
    const authRes = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        customerId: normalizedCustomerId,
        password: passwordInput,
      }),
    });

    if (authRes.ok) {
      const data = await authRes.json();
      const user: SafeUser = data.user ?? data;
      setCachedUser(user);
      return { user, token: data.token };
    }

    if (authRes.status === 401 || authRes.status === 400) {
      const errBody = await authRes.json().catch(() => ({}));
      throw new Error(
        errBody.message || 'Invalid Customer ID and/or Password.'
      );
    }
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('Invalid Customer ID') ||
        err.message.includes('required'))
    ) {
      throw err;
    }
    // Fall through to json-server /users query when /api/auth/login isn't mounted
  }

  // 2. Fallback for static json-server on port 3001
  const url = `${API_BASE_URL}/users?customerId=${encodeURIComponent(
    normalizedCustomerId
  )}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new Error(
      'Unable to connect to server. Ensure your API server is running on port 3001.'
    );
  }

  if (!response.ok) {
    throw new Error(`Authentication server error (HTTP ${response.status}).`);
  }

  const users: UserRecord[] = await response.json();
  const matchedUser = users.find(
    (u) =>
      u.customerId.trim().toUpperCase() === normalizedCustomerId &&
      u.password === passwordInput
  );

  if (!matchedUser) {
    throw new Error('Invalid Customer ID and/or Password.');
  }

  const { password: _password, ...safeUser } = matchedUser;
  setCachedUser(safeUser);
  return { user: safeUser };
}

export async function registerWithJsonServer(
  payload: RegisterUserPayload
): Promise<SafeUser> {
  const normalizedCustomerId = payload.customerId.trim().toUpperCase();
  const normalizedEmail = payload.email.trim().toLowerCase();
  const trimmedName = payload.name.trim();

  let existingIdRes: Response;
  let existingEmailRes: Response;

  try {
    [existingIdRes, existingEmailRes] = await Promise.all([
      fetch(
        `${API_BASE_URL}/users?customerId=${encodeURIComponent(
          normalizedCustomerId
        )}`,
        { method: 'GET', headers: { Accept: 'application/json' } }
      ),
      fetch(
        `${API_BASE_URL}/users?email=${encodeURIComponent(normalizedEmail)}`,
        { method: 'GET', headers: { Accept: 'application/json' } }
      ),
    ]);
  } catch {
    throw new Error(
      'Unable to connect to server. Ensure your API server is running on port 3001.'
    );
  }

  if (!existingIdRes.ok || !existingEmailRes.ok) {
    throw new Error('Unable to verify existing accounts on server.');
  }

  const byCustomerId: UserRecord[] = await existingIdRes.json();
  if (
    byCustomerId.some(
      (u) => u.customerId.toUpperCase() === normalizedCustomerId
    )
  ) {
    throw new Error(
      `Customer ID "${normalizedCustomerId}" is already registered.`
    );
  }

  const byEmail: UserRecord[] = await existingEmailRes.json();
  if (byEmail.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error(`Email "${normalizedEmail}" is already registered.`);
  }

  const newUserRecord: UserRecord = {
    id: `USR${Date.now()}`,
    customerId: normalizedCustomerId,
    password: payload.password,
    name: trimmedName,
    email: normalizedEmail,
    phone: payload.phone?.trim() || '',
    role: payload.role ?? 'customer',
  };

  const createRes = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(newUserRecord),
  });

  if (!createRes.ok) {
    throw new Error(`Registration failed (HTTP ${createRes.status}).`);
  }

  const starterAccount = {
    id: `ACC${Date.now()}`,
    accountNumber: String(Math.floor(1000000000 + Math.random() * 9000000000)),
    customerId: normalizedCustomerId,
    accountType: 'Savings',
    balance: 0,
    currency: 'INR',
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  await fetch(`${API_BASE_URL}/accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(starterAccount),
  }).catch(() => {});

  const { password: _password, ...safeUser } = newUserRecord;
  return safeUser;
}