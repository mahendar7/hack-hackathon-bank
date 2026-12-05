import { atom } from 'jotai';
import {
  fetchAccount,
  fetchAccountHolderName,
  fetchAccounts,
  fetchTransactions,
} from './accountsApi';
import type { DateSearch } from './schemas';

// TODO: Replace with the logged-in user's customer ID once authentication is ready.
export const MOCK_CUSTOMER_ID = 'CUST001';

export const RECENT_LIMIT = 3;
export const LAST_LIMIT = 10;

export type Resource<T> =
  | { state: 'loading' }
  | { state: 'hasData'; data: T }
  | { state: 'hasError'; error: unknown };

/** An atom that loads its data when first used and cancels the request when unused. */
function resourceAtom<T>(load: (signal: AbortSignal) => Promise<T>) {
  const resource = atom<Resource<T>>({ state: 'loading' });
  resource.onMount = (set) => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) set({ state: 'hasData', data });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) set({ state: 'hasError', error });
      },
    );
    return () => controller.abort();
  };
  return resource;
}

/** The customer's accounts together with their most recent transactions. */
export const createSummaryAtom = (customerId: string) =>
  resourceAtom(async (signal) => {
    const accounts = await fetchAccounts(customerId, signal);
    const transactions = await fetchTransactions(
      { accountIds: accounts.map((a) => a.id), limit: RECENT_LIMIT },
      signal,
    );
    return { accounts, transactions };
  });

export const createAccountAtom = (accountId: string, customerId: string) =>
  resourceAtom(async (signal) => {
    const [account, holderName] = await Promise.all([
      fetchAccount(accountId, signal),
      fetchAccountHolderName(customerId, signal),
    ]);
    return { account, holderName };
  });

/** The latest transactions, or every match when a date search is active. */
export const createTransactionsAtom = (accountId: string, search: DateSearch | null) =>
  resourceAtom((signal) =>
    fetchTransactions(
      {
        accountIds: [accountId],
        ...(search ? search : { limit: LAST_LIMIT }),
      },
      signal,
    ),
  );

/** The active date search, tied to the account it was made on. */
export const dateSearchAtom = atom<(DateSearch & { accountId: string }) | null>(null);
