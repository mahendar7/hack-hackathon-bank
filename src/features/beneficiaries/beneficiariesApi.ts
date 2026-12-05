import { api } from '../../services/api';
import type { Account, Beneficiary } from '../../types/index';

export type NewBeneficiary = Omit<Beneficiary, 'id' | 'createdAt' | 'updatedAt'>;
export type BeneficiaryUpdate = Pick<Beneficiary, 'id' | 'name' | 'bankName' | 'relationship'>;

export const beneficiariesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getBeneficiaries: builder.query<Beneficiary[], string>({
      query: (customerId) => ({
        url: '/beneficiaries',
        params: { customerId, _sort: 'name', _order: 'asc' },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((b) => ({ type: 'Beneficiaries' as const, id: b.id })),
              { type: 'Beneficiaries' as const, id: 'LIST' },
            ]
          : [{ type: 'Beneficiaries' as const, id: 'LIST' }],
    }),
    getCustomerAccounts: builder.query<Account[], string>({
      query: (customerId) => ({ url: '/accounts', params: { customerId } }),
      providesTags: [{ type: 'Accounts', id: 'LIST' }],
    }),
    addBeneficiary: builder.mutation<Beneficiary, NewBeneficiary>({
      query: (body) => ({
        url: '/beneficiaries',
        method: 'POST',
        body: { ...body, createdAt: new Date().toISOString() },
      }),
      invalidatesTags: [{ type: 'Beneficiaries', id: 'LIST' }],
    }),
    updateBeneficiary: builder.mutation<Beneficiary, BeneficiaryUpdate>({
      query: ({ id, ...changes }) => ({
        url: `/beneficiaries/${id}`,
        method: 'PATCH',
        body: { ...changes, updatedAt: new Date().toISOString() },
      }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Beneficiaries', id },
        { type: 'Beneficiaries', id: 'LIST' },
      ],
    }),
    deleteBeneficiary: builder.mutation<void, string>({
      query: (id) => ({ url: `/beneficiaries/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [
        { type: 'Beneficiaries', id },
        { type: 'Beneficiaries', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetBeneficiariesQuery,
  useGetCustomerAccountsQuery,
  useAddBeneficiaryMutation,
  useUpdateBeneficiaryMutation,
  useDeleteBeneficiaryMutation,
} = beneficiariesApi;

/** Pulls a readable message out of an RTK Query error (json-server / middleware shape). */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: unknown }).data;
    if (data && typeof data === 'object' && 'message' in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
  }
  return fallback;
}
