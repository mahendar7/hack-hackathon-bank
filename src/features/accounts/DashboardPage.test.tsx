import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi } from '../../test/fakeApi';
import { credit, current, debit, savings } from '../../test/fixtures';
import { renderPage } from '../../test/renderPage';
import { DashboardPage } from './DashboardPage';

const healthyApi = () =>
  fakeApi((url) => ({
    body: url.pathname === '/api/accounts' ? [savings, current] : [debit, credit],
  }));

describe('Account Summary screen', () => {
  it('shows a loading indicator first', () => {
    healthyApi();
    renderPage(<DashboardPage />);

    expect(screen.getByRole('status', { name: 'Loading accounts' })).toBeInTheDocument();
  });

  it('shows a card for each account with number, balance, status and details link', async () => {
    healthyApi();
    renderPage(<DashboardPage />);

    const [first, second] = await screen.findAllByRole('article');

    expect(within(first).getByRole('heading', { name: 'Savings Account' })).toBeInTheDocument();
    expect(within(first).getByText('1234567890')).toBeInTheDocument();
    expect(within(first).getByText('₹50,000')).toBeInTheDocument();
    expect(within(first).getByText('Active')).toBeInTheDocument();
    expect(within(first).getByRole('link')).toHaveAttribute('href', '/app/accounts/ACC001');

    expect(within(second).getByText('₹1,50,000')).toBeInTheDocument();
    expect(within(second).getByText('Inactive')).toBeInTheDocument();
  });

  it('lists recent transactions with the account they belong to', async () => {
    healthyApi();
    renderPage(<DashboardPage />);

    const row = (await screen.findByText('Transfer to Amit Patel')).closest('tr')!;

    expect(within(row).getByText('01-Dec-2024')).toBeInTheDocument();
    expect(within(row).getByText('Savings')).toBeInTheDocument();
    expect(within(row).getByText('DR')).toBeInTheDocument();
    expect(within(row).getByText('₹5,000')).toBeInTheDocument();
  });

  it("requests only the customer's accounts and their three latest transactions", async () => {
    const requests = healthyApi();
    renderPage(<DashboardPage />);
    await screen.findByText('Salary Credit');

    const [accounts, transactions] = requests;
    expect(accounts.searchParams.get('customerId')).toBe('CUST001');
    expect(transactions.searchParams.getAll('accountId')).toEqual(['ACC001', 'ACC002']);
    expect(transactions.searchParams.get('_sort')).toBe('timestamp');
    expect(transactions.searchParams.get('_order')).toBe('desc');
    expect(transactions.searchParams.get('_limit')).toBe('3');
  });

  it('points View All at the first account', async () => {
    healthyApi();
    renderPage(<DashboardPage />);

    expect(await screen.findByRole('link', { name: 'View All' })).toHaveAttribute(
      'href',
      '/app/accounts/ACC001',
    );
  });

  it('loads the accounts of whoever is signed in', async () => {
    const requests = fakeApi(() => ({ body: [] }));
    renderPage(<DashboardPage />, { customerId: 'CUST002' });
    await screen.findByText('No accounts found.');

    expect(requests[0].searchParams.get('customerId')).toBe('CUST002');
  });

  it('never asks for transactions when there are no accounts', async () => {
    const requests = fakeApi(() => ({ body: [] }));
    renderPage(<DashboardPage />);

    expect(await screen.findByText('No accounts found.')).toBeInTheDocument();
    expect(requests).toHaveLength(1);
  });

  it('shows an error when the API fails', async () => {
    fakeApi(() => ({ status: 500, body: {} }));
    renderPage(<DashboardPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load accounts');
  });

  it('shows an error instead of displaying data that fails validation', async () => {
    fakeApi(() => ({ body: [{ ...savings, balance: 'a lot' }] }));
    renderPage(<DashboardPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load accounts');
  });
});
