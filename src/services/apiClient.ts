import { getDefaultStore } from 'jotai';
import type { z } from 'zod';
import { logoutAtom, tokenAtom } from '../features/auth/authAtoms';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.status = status;
  }
}

/** GETs a resource and validates the response against a zod schema. */
export async function apiGet<T>(
  path: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  const store = getDefaultStore();
  const token = store.get(tokenAtom);
  const response = await fetch(`${BASE_URL}/${path}`, {
    signal,
    headers: token ? { authorization: `Bearer ${token}` } : undefined,
  });
  if (response.status === 401) {
    // The session has expired: clear it and send the user back to login.
    store.set(logoutAtom);
    window.location.assign('/login?expired=1');
  }
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return schema.parse(await response.json());
}
