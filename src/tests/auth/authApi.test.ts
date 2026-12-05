import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loginWithJsonServer } from '../../services/authApi';
import {
  checkAuthToken,
  clearCachedUser,
  getCachedUser,
  setCachedUser,
} from '../../services/jwtSession';

type Handler = (url: URL, init?: RequestInit) => Response | Promise<Response>;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Replaces fetch; authApi calls fetch(url, init) with a string URL. */
function stubFetch(handler: Handler) {
  const calls: { url: URL; init?: RequestInit }[] = [];
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    calls.push({ url, init });
    return handler(url, init);
  });
  return calls;
}

const dbUser = {
  id: 'USR001',
  customerId: 'CUST001',
  password: 'secret123',
  name: 'Rajesh Kumar',
  email: 'rajesh@example.com',
  role: 'customer' as const,
};
const safeUser = {
  id: dbUser.id,
  customerId: dbUser.customerId,
  name: dbUser.name,
  email: dbUser.email,
  role: dbUser.role,
};

beforeEach(() => {
  localStorage.clear();
});

describe('loginWithJsonServer', () => {
  describe('auth endpoint', () => {
    it('logs in, normalises the customer ID and caches the user', async () => {
      const calls = stubFetch((url) =>
        url.pathname.endsWith('/api/auth/login')
          ? json({ authenticated: true, token: 'jwt-123', user: safeUser })
          : json({}, 404),
      );

      const result = await loginWithJsonServer('  cust001 ', 'secret123');

      expect(result).toEqual({ user: safeUser, token: 'jwt-123' });
      expect(getCachedUser()).toEqual(safeUser);

      expect(calls).toHaveLength(1);
      expect(calls[0].init?.method).toBe('POST');
      expect(calls[0].init?.credentials).toBe('include');
      expect(JSON.parse(String(calls[0].init?.body))).toEqual({
        customerId: 'CUST001',
        password: 'secret123',
      });
    });

    it('throws the server message on 401 without falling back', async () => {
      const calls = stubFetch(() =>
        json({ message: 'Invalid Customer ID and/or Password.' }, 401),
      );

      await expect(loginWithJsonServer('CUST001', 'wrong')).rejects.toThrow(
        'Invalid Customer ID and/or Password.',
      );
      expect(calls).toHaveLength(1);
      expect(getCachedUser()).toBeNull();
    });

    it('uses a default message when a 400 has no body', async () => {
      stubFetch(() => new Response('not json', { status: 400 }));

      await expect(loginWithJsonServer('CUST001', 'x')).rejects.toThrow(
        'Invalid Customer ID and/or Password.',
      );
    });
  });

  describe('json-server fallback', () => {
    const fallbackServer =
      (users: unknown[], authStatus = 404): Handler =>
      (url) => {
        if (url.pathname.endsWith('/api/auth/login')) return json({}, authStatus);
        if (url.pathname.endsWith('/users')) {
          const id = url.searchParams.get('customerId');
          return json((users as typeof dbUser[]).filter((u) => u.customerId === id));
        }
        return json({}, 404);
      };

    it('falls back to /users when the auth endpoint is missing', async () => {
      const calls = stubFetch(fallbackServer([dbUser]));

      const result = await loginWithJsonServer('cust001', 'secret123');

      expect(result).toEqual({ user: safeUser });
      expect(result.user).not.toHaveProperty('password');
      expect(getCachedUser()).toEqual(safeUser);
      expect(calls[1].url.searchParams.get('customerId')).toBe('CUST001');
    });

    it('falls back when the auth endpoint cannot be reached', async () => {
      stubFetch((url) => {
        if (url.pathname.endsWith('/api/auth/login')) throw new TypeError('Failed to fetch');
        return fallbackServer([dbUser])(url);
      });

      await expect(loginWithJsonServer('CUST001', 'secret123')).resolves.toEqual({
        user: safeUser,
      });
    });

    it('rejects a wrong password', async () => {
      stubFetch(fallbackServer([dbUser]));

      await expect(loginWithJsonServer('CUST001', 'wrongpass')).rejects.toThrow(
        'Invalid Customer ID and/or Password.',
      );
      expect(getCachedUser()).toBeNull();
    });

    it('rejects an unknown customer', async () => {
      stubFetch(fallbackServer([dbUser]));

      await expect(loginWithJsonServer('CUST999', 'secret123')).rejects.toThrow(
        'Invalid Customer ID and/or Password.',
      );
    });

    it('reports a server error status', async () => {
      stubFetch((url) =>
        url.pathname.endsWith('/users') ? json({}, 500) : json({}, 404),
      );

      await expect(loginWithJsonServer('CUST001', 'secret123')).rejects.toThrow(
        'Authentication server error (HTTP 500).',
      );
    });

    it('reports when no server is reachable at all', async () => {
      stubFetch(() => {
        throw new TypeError('Failed to fetch');
      });

      await expect(loginWithJsonServer('CUST001', 'secret123')).rejects.toThrow(
        /Unable to connect to server/,
      );
    });
  });
});

describe('jwtSession', () => {
  it('stores, reads and clears the cached user', () => {
    setCachedUser(safeUser);
    localStorage.setItem('mybank_jwt_token', 'old');

    expect(getCachedUser()).toEqual(safeUser);

    clearCachedUser();
    expect(getCachedUser()).toBeNull();
    expect(localStorage.getItem('mybank_jwt_token')).toBeNull();
  });

  it('returns null for a corrupted cache entry', () => {
    sessionStorage.setItem('mybank_user', '{not json');

    expect(getCachedUser()).toBeNull();
  });

  describe('checkAuthToken', () => {
    it('caches the user from a valid token', async () => {
      const calls = stubFetch(() =>
        json({ valid: true, expired: false, user: safeUser, expiresAt: 123 }),
      );

      const result = await checkAuthToken();

      expect(result.valid).toBe(true);
      expect(getCachedUser()).toEqual(safeUser);
      expect(calls[0].url.pathname).toMatch(/\/api\/auth\/checkToken$/);
      expect(calls[0].init?.credentials).toBe('include');
      expect(new Headers(calls[0].init?.headers).has('Authorization')).toBe(false);
    });

    it('sends a bearer token when given one', async () => {
      const calls = stubFetch(() => json({ valid: true, user: safeUser }));

      await checkAuthToken('jwt-abc');

      expect(new Headers(calls[0].init?.headers).get('Authorization')).toBe(
        'Bearer jwt-abc',
      );
      expect(JSON.parse(String(calls[0].init?.body))).toEqual({ token: 'jwt-abc' });
    });

    it('clears the cache and reports expiry on 401', async () => {
      setCachedUser(safeUser);
      stubFetch(() => json({ valid: false }, 401));

      await expect(checkAuthToken()).resolves.toEqual({ valid: false, expired: true });
      expect(getCachedUser()).toBeNull();
    });

    it('clears the cache when the server says the token is invalid', async () => {
      setCachedUser(safeUser);
      stubFetch(() => json({ valid: false }));

      await checkAuthToken();
      expect(getCachedUser()).toBeNull();
    });

    it('throws on other server errors', async () => {
      stubFetch(() => json({}, 500));

      await expect(checkAuthToken()).rejects.toThrow('Token check failed (HTTP 500)');
    });
  });
});
