import type { RootState } from '../app/store';
import { logout } from '../features/auth/authSlice';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL || '/api',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithLogout = async (
  args: Parameters<typeof baseQuery>[0],
  api: Parameters<typeof baseQuery>[1],
  extraOptions: Parameters<typeof baseQuery>[2]
) => {
  const result = await baseQuery(args, api, extraOptions);
  if (result.error && result.error.status === 401) {
    api.dispatch(logout());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (api as any).dispatch((api as any).util.resetApiState());
    // Redirect to login with expired flag
    if (typeof window !== 'undefined') {
      window.location.href = '/login?expired=1';
    }
  }
  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithLogout as typeof baseQuery,
  tagTypes: ['Accounts', 'Transactions', 'Beneficiaries'],
  endpoints: () => ({}),
});
