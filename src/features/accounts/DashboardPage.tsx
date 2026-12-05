import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { ArrowRightIcon } from '../../components/ui/Icons';
import { Spinner } from '../../components/ui/Spinner';
import { buttonStyles } from '../../components/ui/styles';
import { AccountCard } from './AccountCard';
import { useGetAccountsQuery, useGetTransactionsQuery } from './accountsApi';
import { RECENT_LIMIT } from './constants';
import { getCurrentCustomerId } from './currentCustomer';
import { TransactionsTable } from './TransactionsTable';

export function DashboardPage() {
  // Data is re-fetched each time the page opens, so balances and status stay current.
  const accountsQuery = useGetAccountsQuery(getCurrentCustomerId(), {
    refetchOnMountOrArgChange: true,
  });
  const accounts = accountsQuery.data ?? [];

  const transactionsQuery = useGetTransactionsQuery(
    { accountIds: accounts.map((a) => a.id), limit: RECENT_LIMIT },
    // Without account IDs the API would return every customer's transactions.
    { skip: accounts.length === 0, refetchOnMountOrArgChange: true },
  );

  if (accountsQuery.isLoading) {
    return <Spinner label="Loading accounts" />;
  }

  if (accountsQuery.isError) {
    return (
      <Alert severity="error">
        Unable to load accounts. Check that the mock API is running on port 3001.
      </Alert>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Account Summary</h1>

      {accounts.length === 0 ? (
        <Alert severity="info">No accounts found.</Alert>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {accounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>

          <div className="mt-8 mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Recent Transactions</h2>
            <Link to={`/app/accounts/${accounts[0].id}`} className={buttonStyles.text}>
              View All
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          {transactionsQuery.isError ? (
            <Alert severity="error">Unable to load transactions.</Alert>
          ) : transactionsQuery.currentData ? (
            <TransactionsTable transactions={transactionsQuery.currentData} accounts={accounts} />
          ) : (
            <Spinner label="Loading transactions" />
          )}
        </>
      )}
    </div>
  );
}
