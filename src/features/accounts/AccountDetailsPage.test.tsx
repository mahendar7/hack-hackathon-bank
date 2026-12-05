import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi } from '../../test/fakeApi';
import { credit, current, debit, otherCustomers, profile, savings } from '../../test/fixtures';
import { renderPage } from '../../test/renderPage';
import { AccountDetailsPage } from './AccountDetailsPage';
import type { Account } from './schemas';

const apiFor = (account: Account) =>
  fakeApi((url) => {
    if (url.pathname === '/api/profiles') return { body: [profile] };
    if (url.pathname === '/api/transactions') {
      return { body: url.searchParams.has('timestamp_gte') ? [] : [debit, credit] };
    }
    return { body: account };
  });

const openAccount = (id: string) =>
  renderPage(<AccountDetailsPage />, { path: '/app/accounts/:id', url: `/app/accounts/${id}` });

/** The value shown next to a label in the Account Information box. */
const detail = (label: string) => screen.getByText(label, { selector: 'dt' }).nextElementSibling;

describe('Account Details screen', () => {
  it('shows the account information', async () => {
    apiFor(savings);
    openAccount('ACC001');
    await screen.findByRole('heading', { name: 'Account Details' });

    expect(detail('Name')).toHaveTextContent('Rajesh Kumar');
    expect(detail('Account No.')).toHaveTextContent('1234567890');
    expect(detail('Type')).toHaveTextContent('Savings');
    expect(detail('Status')).toHaveTextContent('Active');
    expect(detail('Available Balance')).toHaveTextContent('₹50,000');
    expect(detail('Creation Date')).toHaveTextContent('15-Jan-2024');
  });

  it('lists the last ten transactions of the opened account', async () => {
    const requests = apiFor(savings);
    openAccount('ACC001');

    expect(await screen.findByText('Salary Credit')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Last 10 Transactions' })).toBeInTheDocument();

    const request = requests.find((url) => url.pathname === '/api/transactions')!;
    expect(request.searchParams.getAll('accountId')).toEqual(['ACC001']);
    expect(request.searchParams.get('_limit')).toBe('10');
  });

  it('allows fund transfer from an active account', async () => {
    apiFor(savings);
    openAccount('ACC001');

    expect(await screen.findByRole('link', { name: 'Fund Transfer' })).toHaveAttribute(
      'href',
      '/app/transfer',
    );
    expect(screen.getByRole('link', { name: 'View Beneficiaries' })).toHaveAttribute(
      'href',
      '/app/beneficiaries',
    );
  });

  it('disables fund transfer for an inactive account and explains why', async () => {
    apiFor(current);
    openAccount('ACC002');

    expect(await screen.findByRole('button', { name: 'Fund Transfer' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Fund Transfer' })).not.toBeInTheDocument();
    expect(screen.getByText(/this account is inactive/)).toBeInTheDocument();
  });

  it("hides another customer's account", async () => {
    apiFor(otherCustomers);
    openAccount('ACC003');

    expect(await screen.findByRole('alert')).toHaveTextContent('Account not found.');
    expect(screen.queryByText('2345678901')).not.toBeInTheDocument();
  });

  it("shows an account to the customer who owns it", async () => {
    apiFor(otherCustomers);
    renderPage(<AccountDetailsPage />, {
      path: '/app/accounts/:id',
      url: '/app/accounts/ACC003',
      customerId: 'CUST002',
    });

    expect(await screen.findByText('2345678901')).toBeInTheDocument();
  });

  it('reports an unknown account as not found', async () => {
    fakeApi((url) =>
      url.pathname === '/api/profiles' ? { body: [profile] } : { status: 404, body: {} },
    );
    openAccount('NOPE');

    expect(await screen.findByRole('alert')).toHaveTextContent('Account not found.');
  });

  it('shows a loading error when the server fails', async () => {
    fakeApi(() => ({ status: 500, body: {} }));
    openAccount('ACC001');

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load the account');
  });

  describe('date search', () => {
    const search = async (from: string, to: string) => {
      const requests = apiFor(savings);
      const { user } = openAccount('ACC001');
      await screen.findByText('Salary Credit');

      if (from) await user.type(screen.getByLabelText('From date'), from);
      if (to) await user.type(screen.getByLabelText('To date'), to);
      await user.click(screen.getByRole('button', { name: 'Search' }));
      return { requests, user };
    };

    it('requires at least one date', async () => {
      await search('', '');

      expect(await screen.findByText('Choose at least one date')).toBeInTheDocument();
    });

    it('rejects a To date before the From date', async () => {
      await search('2024-12-02', '2024-12-01');

      expect(await screen.findByText('Must be on or after From date')).toBeInTheDocument();
    });

    it('searches the whole of both days without the ten-row limit', async () => {
      const { requests } = await search('2024-12-02', '2024-12-03');

      expect(await screen.findByText('No transactions found.')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Search Results' })).toBeInTheDocument();

      const params = requests.at(-1)!.searchParams;
      expect(params.get('timestamp_gte')).toBe(new Date('2024-12-02T00:00:00').toISOString());
      expect(params.get('timestamp_lte')).toBe(new Date('2024-12-03T23:59:59').toISOString());
      expect(params.has('_limit')).toBe(false);
    });

    it('returns to the latest transactions when cleared', async () => {
      const { user } = await search('2024-12-02', '');
      await screen.findByText('No transactions found.');

      await user.click(screen.getByRole('button', { name: 'Clear' }));

      expect(await screen.findByText('Salary Credit')).toBeInTheDocument();
      expect(screen.getByLabelText('From date')).toHaveValue('');
    });

    it('can search again after being cleared', async () => {
      const { requests, user } = await search('2024-12-02', '');
      await screen.findByText('No transactions found.');
      await user.click(screen.getByRole('button', { name: 'Clear' }));
      await screen.findByText('Salary Credit');

      await user.type(screen.getByLabelText('From date'), '2024-12-05');
      await user.click(screen.getByRole('button', { name: 'Search' }));

      expect(await screen.findByText('No transactions found.')).toBeInTheDocument();
      expect(requests.at(-1)!.searchParams.get('timestamp_gte')).toBe(
        new Date('2024-12-05T00:00:00').toISOString(),
      );
    });
  });
});
