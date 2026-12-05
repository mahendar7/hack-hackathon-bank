import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BeneficiaryCard } from '../../features/beneficiaries/BeneficiaryCard';
import type { Beneficiary } from '../../types/index';

const beneficiary: Beneficiary = {
  id: 'BEN001',
  customerId: 'CUST001',
  name: 'Amit Patel',
  accountNumber: '2345678901',
  bankName: 'My Bank',
  ifscCode: 'MYBK0000001',
  relationship: 'Friend',
  createdAt: '2024-02-10T10:00:00Z',
};

describe('BeneficiaryCard', () => {
  it('shows masked details and calls the right handler for each action', async () => {
    const handlers = { onEdit: vi.fn(), onDelete: vi.fn(), onTransfer: vi.fn() };
    render(<BeneficiaryCard beneficiary={beneficiary} {...handlers} />);
    const user = userEvent.setup();

    expect(screen.getByText('•••• 8901')).toBeInTheDocument();
    expect(screen.queryByText('2345678901')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Send money to Amit Patel' }));
    expect(handlers.onTransfer).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Edit Amit Patel' }));
    expect(handlers.onEdit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Delete Amit Patel' }));
    expect(handlers.onDelete).toHaveBeenCalledTimes(1);
  });
});
