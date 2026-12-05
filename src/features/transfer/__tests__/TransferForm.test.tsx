import { waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fakeApi } from '../../../test/fakeApi';
import { renderPage } from '../../../test/renderPage';
import { TransferForm } from '../TransferForm';

describe('TransferForm', () => {
  it('requests beneficiaries for the signed-in customer', async () => {
    const requests = fakeApi(() => ({ body: [] }));

    renderPage(<TransferForm error={null} success={null} onSuccess={vi.fn()} />, {
      customerId: 'CUST002',
    });

    await waitFor(() => {
      const request = requests.find((url) => url.pathname === '/api/beneficiaries');
      expect(request?.searchParams.get('customerId')).toBe('CUST002');
    });
  });
});
