import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BeneficiaryFormDialog } from '../../features/beneficiaries/BeneficiaryFormDialog';
import type { Beneficiary } from '../../types/index';

const existing: Beneficiary = {
  id: 'BEN001',
  customerId: 'CUST001',
  name: 'Amit Patel',
  accountNumber: '2345678901',
  bankName: 'My Bank',
  ifscCode: 'MYBK0000001',
  relationship: 'Friend',
  createdAt: '2024-02-10T10:00:00Z',
};

function renderDialog(overrides: Partial<Parameters<typeof BeneficiaryFormDialog>[0]> = {}) {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(
    <BeneficiaryFormDialog
      open
      beneficiary={null}
      existingBeneficiaries={[existing]}
      ownAccountNumbers={['1234567890']}
      onClose={vi.fn()}
      onSubmit={onSubmit}
      {...overrides}
    />
  );
  return { onSubmit };
}

async function fillForm(accountNumber: string, ifsc: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/beneficiary name/i), 'Neha Rao');
  await user.type(screen.getByLabelText(/^account number/i), accountNumber);
  await user.type(screen.getByLabelText(/confirm account number/i), accountNumber);
  await user.type(screen.getByLabelText(/ifsc code/i), ifsc);
  await user.type(screen.getByLabelText(/bank name/i), 'HDFC Bank');
  await user.click(screen.getByRole('combobox', { name: /relationship/i }));
  await user.click(await screen.findByRole('option', { name: 'Family' }));
  return user;
}

describe('BeneficiaryFormDialog', () => {
  it('shows required-field errors when submitted empty', async () => {
    const { onSubmit } = renderDialog();
    await userEvent.setup().click(screen.getByRole('button', { name: /add beneficiary/i }));
    expect(await screen.findByText('Beneficiary name is required')).toBeInTheDocument();
    expect(screen.getByText('IFSC code is required')).toBeInTheDocument();
    expect(screen.getByText('Please select a relationship')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits cleaned-up values when the form is valid', async () => {
    const { onSubmit } = renderDialog();
    const user = await fillForm('998877665544', 'hdfc0001234');
    await user.click(screen.getByRole('button', { name: /add beneficiary/i }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Neha Rao',
        accountNumber: '998877665544',
        ifscCode: 'HDFC0001234',
        bankName: 'HDFC Bank',
        relationship: 'Family',
      })
    );
  });

  it('blocks adding the customer’s own account', async () => {
    const { onSubmit } = renderDialog();
    const user = await fillForm('1234567890', 'HDFC0001234');
    await user.click(screen.getByRole('button', { name: /add beneficiary/i }));
    expect(await screen.findByText(/cannot add your own account/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows the server error message when saving fails', async () => {
    renderDialog({ onSubmit: vi.fn().mockRejectedValue(new Error('Server says no')) });
    const user = await fillForm('998877665544', 'HDFC0001234');
    await user.click(screen.getByRole('button', { name: /add beneficiary/i }));
    expect(await screen.findByText('Server says no')).toBeInTheDocument();
  });

  it('blocks a duplicate of an existing beneficiary', async () => {
    const { onSubmit } = renderDialog();
    const user = await fillForm(existing.accountNumber, existing.ifscCode.toLowerCase());
    await user.click(screen.getByRole('button', { name: /add beneficiary/i }));
    expect(await screen.findByText(/already exists/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows a mismatch error when the confirmation differs', async () => {
    renderDialog();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/^account number/i), '998877665544');
    await user.type(screen.getByLabelText(/confirm account number/i), '998877665545');
    await user.tab();
    expect(await screen.findByText('Account numbers do not match')).toBeInTheDocument();
  });

  it('blocks pasting into the confirm account number field', async () => {
    renderDialog();
    const user = userEvent.setup();
    await user.click(screen.getByLabelText(/confirm account number/i));
    await user.paste('998877665544');
    expect(screen.getByLabelText(/confirm account number/i)).toHaveValue('');
  });

  it('turns the IFSC into capitals as the user types', async () => {
    renderDialog();
    await userEvent.setup().type(screen.getByLabelText(/ifsc code/i), 'hdfc0001234');
    expect(screen.getByLabelText(/ifsc code/i)).toHaveValue('HDFC0001234');
  });

  it('shows a field error only after the user leaves the field', async () => {
    renderDialog();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/beneficiary name/i), 'Al');
    expect(screen.queryByText(/at least 3/i)).not.toBeInTheDocument();
    await user.tab();
    expect(await screen.findByText(/at least 3/i)).toBeInTheDocument();
  });

  it('calls onClose from Cancel and from the close button', async () => {
    const onClose = vi.fn();
    renderDialog({ onClose });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('pre-fills the form when editing and saves the changed name', async () => {
    const { onSubmit } = renderDialog({ beneficiary: existing });
    const user = userEvent.setup();
    expect(screen.getByRole('heading', { name: /edit beneficiary/i })).toBeInTheDocument();
    const name = screen.getByLabelText(/beneficiary name/i);
    expect(name).toHaveValue('Amit Patel');

    await user.clear(name);
    await user.type(name, 'Amit K Patel');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    // Editing the same beneficiary must not trip the duplicate check.
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Amit K Patel',
        accountNumber: existing.accountNumber,
        ifscCode: existing.ifscCode,
        bankName: existing.bankName,
        relationship: existing.relationship,
      })
    );
  });

  it('locks account number and IFSC when editing', () => {
    renderDialog({ beneficiary: existing });
    expect(screen.getByLabelText(/^account number/i)).toHaveAttribute('readonly');
    expect(screen.getByLabelText(/ifsc code/i)).toHaveAttribute('readonly');
    expect(screen.queryByLabelText(/confirm account number/i)).not.toBeInTheDocument();
  });
});
