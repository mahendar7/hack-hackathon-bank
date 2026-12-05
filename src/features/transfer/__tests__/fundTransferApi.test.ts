import { describe, it, expect } from 'vitest';
import { fundTransferApi, useSendOtpMutation, useVerifyOtpMutation, useGetRecentTransactionsQuery } from '../fundTransferApi';

describe('fundTransferApi', () => {
  describe('sendOtp', () => {
    it('should have sendOtp mutation endpoint', () => {
      expect(fundTransferApi.endpoints.sendOtp).toBeDefined();
    });
  });

  describe('verifyOtp', () => {
    it('should have verifyOtp mutation endpoint', () => {
      expect(fundTransferApi.endpoints.verifyOtp).toBeDefined();
    });
  });

  describe('getRecentTransactions', () => {
    it('should have getRecentTransactions query endpoint', () => {
      expect(fundTransferApi.endpoints.getRecentTransactions).toBeDefined();
    });
  });

  describe('hooks', () => {
    it('should export useSendOtpMutation hook', () => {
      expect(useSendOtpMutation).toBeDefined();
      expect(typeof useSendOtpMutation).toBe('function');
    });

    it('should export useVerifyOtpMutation hook', () => {
      expect(useVerifyOtpMutation).toBeDefined();
      expect(typeof useVerifyOtpMutation).toBe('function');
    });

    it('should export useGetRecentTransactionsQuery hook', () => {
      expect(useGetRecentTransactionsQuery).toBeDefined();
      expect(typeof useGetRecentTransactionsQuery).toBe('function');
    });
  });
});
