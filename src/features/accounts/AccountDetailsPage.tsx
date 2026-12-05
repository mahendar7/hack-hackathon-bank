import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { ArrowLeftIcon } from '../../components/ui/Icons';
import { Spinner } from '../../components/ui/Spinner';
import { buttonStyles, cardStyles } from '../../components/ui/styles';
import { AccountTransactions } from './AccountTransactions';
import { useGetAccountHolderNameQuery, useGetAccountQuery } from './accountsApi';
import { getCurrentCustomerId } from './currentCustomer';
import { formatCurrency, formatDate } from './formatters';
import { StatusBadge } from './StatusBadge';

export function AccountDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const customerId = getCurrentCustomerId();
  const accountQuery = useGetAccountQuery(id, { refetchOnMountOrArgChange: true });
  const holderQuery = useGetAccountHolderNameQuery(customerId);
  const account = accountQuery.currentData;

  const backLink = (
    <Link to="/app/dashboard" className={`${buttonStyles.text} mb-2 -ml-4`}>
      <ArrowLeftIcon className="size-4" />
      Account Summary
    </Link>
  );

  // Another customer's account is reported the same way as a missing one.
  // This is display only: the real access check belongs in the backend.
  const notFound =
    (accountQuery.error && 'status' in accountQuery.error && accountQuery.error.status === 404) ||
    (account && account.customerId !== customerId);
  const failed = accountQuery.isError || holderQuery.isError;

  if (notFound || failed) {
    return (
      <div>
        {backLink}
        <Alert severity={notFound ? 'warning' : 'error'}>
          {notFound
            ? 'Account not found.'
            : 'Unable to load the account. Check that the mock API is running on port 3001.'}
        </Alert>
      </div>
    );
  }

  if (!account || holderQuery.data === undefined) {
    return <Spinner label="Loading account" />;
  }

  const holderName = holderQuery.data;

  const isActive = account.status === 'active';

  const details: [label: string, value: ReactNode][] = [
    ['Name', holderName || '—'],
    ['Account No.', account.accountNumber],
    ['Type', account.accountType],
    ['Status', <StatusBadge status={account.status} />],
    ['Available Balance', formatCurrency(account.balance, account.currency)],
    ['Creation Date', formatDate(account.createdAt)],
  ];

  return (
    <div>
      {backLink}
      <h1 className="mb-4 text-2xl font-bold">Account Details</h1>

      <section className={cardStyles}>
        <h2 className="border-b border-slate-200 px-4 py-3 text-lg font-bold">
          Account Information
        </h2>
        <dl className="grid grid-cols-2 gap-y-3 p-4 sm:grid-cols-[220px_1fr]">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The key resets the search form when switching accounts. */}
      <AccountTransactions key={account.id} accountId={account.id} />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/app/beneficiaries" className={`${buttonStyles.outline} py-3`}>
          View Beneficiaries
        </Link>
        {isActive ? (
          <Link to="/app/transfer" className={`${buttonStyles.primary} py-3`}>
            Fund Transfer
          </Link>
        ) : (
          <button type="button" disabled className={`${buttonStyles.primary} py-3`}>
            Fund Transfer
          </button>
        )}
      </div>

      {/* This only guides the user: the backend must also reject such transfers. */}
      {!isActive && (
        <div className="mt-3">
          <Alert severity="info">
            Fund transfer is unavailable because this account is inactive.
          </Alert>
        </div>
      )}
    </div>
  );
}
