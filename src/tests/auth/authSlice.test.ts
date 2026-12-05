import { describe, expect, it } from 'vitest';
import authReducer, {
  logout,
  rehydrateAuth,
  setCredentials,
  type AuthState,
} from '../../features/auth/authSlice';
import type { User } from '../../types/index';

const user = { id: 'USR001', customerId: 'CUST001', name: 'Rajesh Kumar' } as User;
const empty: AuthState = { token: null, user: null };

describe('authSlice', () => {
  it('starts signed out', () => {
    expect(authReducer(undefined, { type: '@@init' })).toEqual(empty);
  });

  it('setCredentials stores the token and user', () => {
    const state = authReducer(empty, setCredentials({ token: 'jwt-1', user }));

    expect(state).toEqual({ token: 'jwt-1', user });
    expect(sessionStorage.getItem('token')).toBe('jwt-1');
  });

  it('logout clears the token and user', () => {
    sessionStorage.setItem('token', 'jwt-1');

    const state = authReducer({ token: 'jwt-1', user }, logout());

    expect(state).toEqual(empty);
    expect(sessionStorage.getItem('token')).toBeNull();
  });

  it('rehydrateAuth restores the token from sessionStorage', () => {
    sessionStorage.setItem('token', 'jwt-2');

    expect(authReducer(empty, rehydrateAuth()).token).toBe('jwt-2');
  });

  it('rehydrateAuth leaves the state alone when nothing is stored', () => {
    expect(authReducer(empty, rehydrateAuth())).toEqual(empty);
  });
});
