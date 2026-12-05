import { createJwtForUser, type AuthSession } from './jwtSession';

export interface UserRecord {
  id: string;
  customerId: string;
  password: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
}

export type SafeUser = Omit<UserRecord, 'password'>;

export interface LoginResult {
  user: SafeUser;
  token: string;
  session: AuthSession;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:3001';

export async function loginWithJsonServer(
  customerIdInput: string,
  passwordInput: string
): Promise<LoginResult> {
  const normalizedCustomerId = customerIdInput.trim().toUpperCase();
  const url = `${API_BASE_URL}/users?customerId=${encodeURIComponent(normalizedCustomerId)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Error(
      'Unable to connect to JSON Server. Make sure json-server is running on port 3001.'
    );
  }

  if (!response.ok) {
    throw new Error(`Authentication server error (HTTP ${response.status}).`);
  }

  const users: UserRecord[] = await response.json();

  const matchedUser = users.find(
    (user) =>
      user.customerId.trim().toUpperCase() === normalizedCustomerId &&
      user.password === passwordInput
  );

  if (!matchedUser) {
    throw new Error('Invalid Customer ID and/or Password.');
  }

  const { password: _password, ...safeUser } = matchedUser;
  const session = await createJwtForUser(safeUser, 3600);

  return {
    user: safeUser,
    token: session.token,
    session,
  };
}