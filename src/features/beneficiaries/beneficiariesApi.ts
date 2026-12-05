import { api } from '../../services/api';
import type { Beneficiary } from '../../types/index';

export const beneficiariesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getBeneficiaries: builder.query<Beneficiary[], void>({
      query: () => '/beneficiaries',
      providesTags: ['Beneficiaries'],
    }),
    addBeneficiary: builder.mutation<Beneficiary, Omit<Beneficiary, 'id'>>({
      query: (data) => ({
        url: '/beneficiaries',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Beneficiaries'],
    }),
    deleteBeneficiary: builder.mutation<void, string>({
      query: (id) => ({
        url: `/beneficiaries/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Beneficiaries'],
    }),
  }),
});

export const {
  useGetBeneficiariesQuery,
  useAddBeneficiaryMutation,
  useDeleteBeneficiaryMutation,
} = beneficiariesApi;
