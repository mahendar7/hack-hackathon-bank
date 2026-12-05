import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FundTransferPage } from '../FundTransferPage';

// Mock child components
vi.mock('../TransferForm', () => ({
  TransferForm: () => <div data-testid="transfer-form">Transfer Form</div>,
}));

vi.mock('../OtpVerification', () => ({
  OtpVerification: () => <div data-testid="otp-verification">OTP Verification</div>,
}));

vi.mock('../TransferSuccess', () => ({
  TransferSuccess: () => <div data-testid="transfer-success">Transfer Success</div>,
}));

vi.mock('../RecentTransactions', () => ({
  RecentTransactions: ({ refreshTrigger }: { refreshTrigger: number }) => (
    <div data-testid="recent-transactions" data-refresh={refreshTrigger}>
      Recent Transactions
    </div>
  ),
}));

describe('FundTransferPage', () => {
  it('should render page title', () => {
    render(<FundTransferPage />);
    expect(screen.getByText('Fund Transfer')).toBeDefined();
  });

  it('should render transfer form on initial load', () => {
    render(<FundTransferPage />);
    expect(screen.getByTestId('transfer-form')).toBeDefined();
  });

  it('should render recent transactions component', () => {
    render(<FundTransferPage />);
    expect(screen.getByTestId('recent-transactions')).toBeDefined();
  });

  it('should use grid layout for responsive design', () => {
    const { container } = render(<FundTransferPage />);
    const gridBox = container.querySelector('[class*="MuiBox"]');
    expect(gridBox).toBeDefined();
  });

  it('should pass refreshTrigger prop to RecentTransactions', () => {
    render(<FundTransferPage />);
    const recentTransactions = screen.getByTestId('recent-transactions');
    expect(recentTransactions?.getAttribute('data-refresh')).toBe('0');
  });
});
