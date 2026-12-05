import { useMemo } from 'react';
import { useAtomValue } from 'jotai';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { ArrowRightIcon } from '../../components/ui/Icons';
import { Spinner } from '../../components/ui/Spinner';
import { buttonStyles } from '../../components/ui/styles';
import { AccountCard } from './AccountCard';
import { createSummaryAtom, MOCK_CUSTOMER_ID } from './atoms';
import { TransactionsTable } from './TransactionsTable';

export function DashboardPage() {
  const summaryAtom = useMemo(() => createSummaryAtom(MOCK_CUSTOMER_ID), []);
  const summary = useAtomValue(summaryAtom);

  if (summary.state === 'loading') {
    return <Spinner label="Loading accounts" />;
  }

  if (summary.state === 'hasError') {
    return (
      <Alert severity="error">
        Unable to load accounts. Check that the mock API is running on port 3001.
      </Alert>
    );
  }

  const { accounts, transactions } = summary.data;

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

          <TransactionsTable transactions={transactions} accounts={accounts} />
        </>
      )}
    </div>
  );
}
