import type { Account, Transaction } from '../features/accounts/schemas';

export const savings: Account = {
  id: 'ACC001',
  accountNumber: '1234567890',
  customerId: 'CUST001',
  accountType: 'Savings',
  balance: 50000,
  currency: 'INR',
  status: 'active',
  createdAt: '2024-01-15T10:30:00Z',
};

export const current: Account = {
  id: 'ACC002',
  accountNumber: '1234567891',
  customerId: 'CUST001',
  accountType: 'Current',
  balance: 150000,
  currency: 'INR',
  status: 'inactive',
  createdAt: '2024-02-20T14:45:00Z',
};

export const otherCustomers: Account = {
  ...savings,
  id: 'ACC003',
  accountNumber: '2345678901',
  customerId: 'CUST002',
};

export const debit: Transaction = {
  id: 'TXN001',
  accountId: 'ACC001',
  type: 'debit',
  amount: 5000,
  description: 'Transfer to Amit Patel',
  timestamp: '2024-12-01T10:30:00Z',
};

export const credit: Transaction = {
  id: 'TXN002',
  accountId: 'ACC001',
  type: 'credit',
  amount: 10000,
  description: 'Salary Credit',
  timestamp: '2024-12-01T09:00:00Z',
};

export const profile = { firstName: 'Rajesh', lastName: 'Kumar' };
