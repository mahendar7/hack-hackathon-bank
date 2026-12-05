import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecentTransactions } from '../RecentTransactions';
import * as fundTransferApi from '../fundTransferApi';

// Mock the API hook
vi.mock('../fundTransferApi', () => ({
  useGetRecentTransactionsQuery: vi.fn(),
}));

describe('RecentTransactions', () => {
  const mockRefetch = vi.fn();
  const mockTransactions = [
    {
      id: 'TXN001',
      date: '2024-12-05',
      beneficiary: 'Amit Patel',
      amount: 5000,
      status: 'success' as const,
    },
    {
      id: 'TXN002',
      date: '2024-12-04',
      beneficiary: 'Deepak Sharma',
      amount: 10000,
      status: 'pending' as const,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (fundTransferApi.useGetRecentTransactionsQuery as ReturnType<typeof vi.fn>).mockReturnValue({
      data: mockTransactions,
      isLoading: false,
      error: null,
      refetch: mockRefetch,
    });
  });

  it('should render Recent Transactions card', () => {
    render(<RecentTransactions refreshTrigger={0} />);
    expect(screen.getByText('Recent Transactions')).toBeDefined();
  });

  it('should display refresh button', () => {
    render(<RecentTransactions refreshTrigger={0} />);
    const refreshButton = screen.getByRole('button');
    expect(refreshButton).toBeDefined();
  });

  it('should display transaction table with data', () => {
    render(<RecentTransactions refreshTrigger={0} />);
    expect(screen.getByText('Amit Patel')).toBeDefined();
    expect(screen.getByText('Deepak Sharma')).toBeDefined();
    expect(screen.getByText(/₹5,000|5000/)).toBeDefined();
    expect(screen.getByText(/₹10,000|10000/)).toBeDefined();
  });

  it('should show loading state', () => {
    (fundTransferApi.useGetRecentTransactionsQuery as ReturnType<typeof vi.fn>).mockReturnValue({
      data: [],
      isLoading: true,
      error: null,
      refetch: mockRefetch,
    });

    render(<RecentTransactions refreshTrigger={0} />);
    expect(screen.getByRole('progressbar')).toBeDefined();
  });

  it('should show error state', () => {
    (fundTransferApi.useGetRecentTransactionsQuery as ReturnType<typeof vi.fn>).mockReturnValue({
      data: [],
      isLoading: false,
      error: { status: 'FETCH_ERROR' },
      refetch: mockRefetch,
    });

    render(<RecentTransactions refreshTrigger={0} />);
    expect(screen.getByText('Failed to load transactions')).toBeDefined();
  });

  it('should show empty state', () => {
    (fundTransferApi.useGetRecentTransactionsQuery as ReturnType<typeof vi.fn>).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: mockRefetch,
    });

    render(<RecentTransactions refreshTrigger={0} />);
    expect(screen.getByText('No transactions found')).toBeDefined();
  });

  it('should call refetch when refreshTrigger prop changes', () => {
    const { rerender } = render(<RecentTransactions refreshTrigger={0} />);
    const initialCallCount = mockRefetch.mock.calls.length;

    rerender(<RecentTransactions refreshTrigger={1} />);
    expect(mockRefetch.mock.calls.length).toBeGreaterThan(initialCallCount);
  });

  it('should handle manual refresh button click', async () => {
    const user = userEvent.setup();
    render(<RecentTransactions refreshTrigger={0} />);

    const refreshButton = screen.getByRole('button');
    await user.click(refreshButton);

    expect(mockRefetch).toHaveBeenCalled();
  });
});
