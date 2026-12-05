import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useAtom, useAtomValue } from 'jotai';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { TextField } from '../../components/ui/TextField';
import { buttonStyles } from '../../components/ui/styles';
import { createTransactionsAtom, dateSearchAtom, LAST_LIMIT } from './atoms';
import { dateSearchSchema, type DateSearch } from './schemas';
import { TransactionsTable } from './TransactionsTable';

const EMPTY: DateSearch = { from: '', to: '' };

export function AccountTransactions({ accountId }: { accountId: string }) {
  // react-hook-form needs register() to run on every render; with the React Compiler
  // caching it, Clear leaves the old dates in the inputs.
  'use no memo';

  const [savedSearch, setSearch] = useAtom(dateSearchAtom);
  const search = savedSearch?.accountId === accountId ? savedSearch : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DateSearch>({
    resolver: zodResolver(dateSearchSchema),
    defaultValues: search ? { from: search.from, to: search.to } : EMPTY,
  });

  const transactionsAtom = useMemo(
    () => createTransactionsAtom(accountId, search && { from: search.from, to: search.to }),
    [accountId, search],
  );
  const transactions = useAtomValue(transactionsAtom);

  const handleClear = () => {
    reset(EMPTY);
    setSearch(null);
  };

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-bold">
        {search ? 'Search Results' : `Last ${LAST_LIMIT} Transactions`}
      </h2>

      <form
        noValidate
        onSubmit={handleSubmit((values) => setSearch({ ...values, accountId }))}
        className="mb-4 flex flex-wrap items-start gap-4"
      >
        <TextField type="date" label="From date" {...register('from')} error={errors.from?.message} />
        <TextField type="date" label="To date" {...register('to')} error={errors.to?.message} />
        {/* The top margin lines the buttons up with the inputs, below their labels. */}
        <div className="mt-6 flex gap-2">
          <button type="submit" className={buttonStyles.primary}>
            Search
          </button>
          <button type="button" className={buttonStyles.text} onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>

      {transactions.state === 'hasError' ? (
        <Alert severity="error">Unable to load transactions.</Alert>
      ) : transactions.state === 'hasData' ? (
        <TransactionsTable transactions={transactions.data} amountBeforeRemarks />
      ) : (
        <Spinner label="Loading transactions" />
      )}
    </section>
  );
}
