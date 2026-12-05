import { atom } from 'jotai';
import type { User } from '../../types/index';

const TOKEN_KEY = 'token';

// The token is restored from sessionStorage so a page refresh keeps the session.
export const tokenAtom = atom<string | null>(sessionStorage.getItem(TOKEN_KEY));

// TODO: Fetch the user from the API when a session is restored.
export const userAtom = atom<User | null>(null);

export const setCredentialsAtom = atom(
  null,
  (_get, set, { token, user }: { token: string; user: User }) => {
    sessionStorage.setItem(TOKEN_KEY, token);
    set(tokenAtom, token);
    set(userAtom, user);
  },
);

export const logoutAtom = atom(null, (_get, set) => {
  sessionStorage.removeItem(TOKEN_KEY);
  set(tokenAtom, null);
  set(userAtom, null);
});
