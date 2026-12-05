import { api } from '../../services/api';

interface SendOtpRequest {
  customerId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
}

interface SendOtpResponse {
  otpId: string;
  message: string;
}

interface VerifyOtpRequest {
  customerId: string;
  otpId: string;
  otp: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
}

interface VerifyOtpResponse {
  transactionId: string;
  status: string;
  message: string;
}

export interface Transaction {
  id: string;
  date: string;
  beneficiary: string;
  amount: number;
  status: "success" | "pending" | "failed";
}

export const fundTransferApi = api.injectEndpoints({
  endpoints: (builder) => ({
    sendOtp: builder.mutation<SendOtpResponse, SendOtpRequest>({
      query: (data) => ({
        url: '/transfer/send-otp',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Transactions'],
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, VerifyOtpRequest>({
      query: (data) => ({
        url: '/transfer/verify-otp',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Transactions'],
    }),
    getRecentTransactions: builder.query<Transaction[], void>({
      query: () => '/recentTransfers',
      providesTags: ['Transactions'],
    }),
  }),
});

export const { useSendOtpMutation, useVerifyOtpMutation, useGetRecentTransactionsQuery } = fundTransferApi;