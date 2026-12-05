import { apiGet } from '../../services/apiClient';
import { accountSchema, accountsSchema, profilesSchema, transactionsSchema } from './schemas';

export function fetchAccounts(customerId: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ customerId });
  return apiGet(`accounts?${params}`, accountsSchema, signal);
}

export function fetchAccount(id: string, signal?: AbortSignal) {
  return apiGet(`accounts/${encodeURIComponent(id)}`, accountSchema, signal);
}

// Reads the name from profiles because the users resource includes passwords.
export async function fetchAccountHolderName(customerId: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ customerId });
  const [profile] = await apiGet(`profiles?${params}`, profilesSchema, signal);
  return profile ? `${profile.firstName} ${profile.lastName}` : '';
}

export function fetchTransactions(
  {
    accountIds,
    limit,
    from,
    to,
  }: { accountIds: string[]; limit?: number; from?: string; to?: string },
  signal?: AbortSignal,
) {
  // Without account IDs the API would return every customer's transactions.
  if (accountIds.length === 0) return Promise.resolve([]);

  const params = new URLSearchParams(accountIds.map((id) => ['accountId', id]));
  params.set('_sort', 'timestamp');
  params.set('_order', 'desc');
  if (limit) params.set('_limit', String(limit));
  // from/to are YYYY-MM-DD in the user's local time; both days are inclusive.
  if (from) params.set('timestamp_gte', new Date(`${from}T00:00:00`).toISOString());
  if (to) params.set('timestamp_lte', new Date(`${to}T23:59:59`).toISOString());
  return apiGet(`transactions?${params}`, transactionsSchema, signal);
}
