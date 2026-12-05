import { api } from "../../services/api";
import {
  accountSchema,
  accountsSchema,
  profilesSchema,
  transactionsSchema,
  type Transaction,
} from "./schemas";

export interface TransactionsQuery {
  accountIds: string[];
  limit?: number;
  from?: string;
  to?: string;
}

function transactionsUrl({ accountIds, limit, from, to }: TransactionsQuery) {
  const params = new URLSearchParams(accountIds.map((id) => ["accountId", id]));
  params.set("_sort", "timestamp");
  params.set("_order", "desc");
  if (limit) params.set("_limit", String(limit));
  // from/to are YYYY-MM-DD in the user's local time; both days are inclusive.
  if (from)
    params.set("timestamp_gte", new Date(`${from}T00:00:00`).toISOString());
  if (to) params.set("timestamp_lte", new Date(`${to}T23:59:59`).toISOString());
  return `transactions?${params}`;
}

// Every response is validated with zod before it reaches a component.
export const accountsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAccounts: build.query<Account[], string>({
      query: (customerId) => `accounts?${new URLSearchParams({ customerId })}`,
      transformResponse: (response: unknown) => accountsSchema.parse(response),
      providesTags: ["Accounts"],
    }),
    getAccount: build.query<Account, string>({
      query: (id) => `accounts/${encodeURIComponent(id)}`,
      transformResponse: (response: unknown) => accountSchema.parse(response),
      providesTags: ["Accounts"],
    }),
    // Reads the name from profiles because the users resource includes passwords.
    getAccountHolderName: build.query<string, string>({
      query: (customerId) => `profiles?${new URLSearchParams({ customerId })}`,
      transformResponse: (response: unknown) => {
        const [profile] = profilesSchema.parse(response);
        return profile ? `${profile.firstName} ${profile.lastName}` : "";
      },
    }),
    // Callers must pass at least one account ID, or every customer's rows come back.
    getTransactions: build.query<Transaction[], TransactionsQuery>({
      query: transactionsUrl,
      transformResponse: (response: unknown) =>
        transactionsSchema.parse(response),
      providesTags: ["Transactions"],
    }),
  }),
});

export const {
  useGetAccountsQuery,
  useGetAccountQuery,
  useGetAccountHolderNameQuery,
  useGetTransactionsQuery,
} = accountsApi;

export interface Account {
  id: string;
  accountNumber: string;
  customerId: string;
  accountType: string;
  balance: number;
  currency: string;
  status: string;
  createdAt: string;
}
