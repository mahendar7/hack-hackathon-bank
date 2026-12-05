import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { TextField } from '../../components/ui/TextField';
import { buttonStyles } from '../../components/ui/styles';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { useGetTransactionsQuery } from './accountsApi';
import { LAST_LIMIT } from './constants';
import { setDateSearch } from './dateSearchSlice';
import { dateSearchSchema, type DateSearch } from './schemas';
import { TransactionsTable } from './TransactionsTable';

const EMPTY: DateSearch = { from: '', to: '' };

export function AccountTransactions({ accountId }: { accountId: string }) {
  // react-hook-form needs register() to run on every render; with the React Compiler
  // caching it, Clear leaves the old dates in the inputs.
  'use no memo';

  const dispatch = useAppDispatch();
  const savedSearch = useAppSelector((state) => state.dateSearch.active);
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

  // A date search returns every match; otherwise only the latest transactions.
  const { currentData, isError } = useGetTransactionsQuery(
    {
      accountIds: [accountId],
      ...(search ? { from: search.from, to: search.to } : { limit: LAST_LIMIT }),
    },
    { refetchOnMountOrArgChange: true },
  );

  const handleClear = () => {
    reset(EMPTY);
    dispatch(setDateSearch(null));
  };

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-bold">
        {search ? 'Search Results' : `Last ${LAST_LIMIT} Transactions`}
      </h2>

      <form
        noValidate
        onSubmit={handleSubmit((values) => dispatch(setDateSearch({ ...values, accountId })))}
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

      {isError ? (
        <Alert severity="error">Unable to load transactions.</Alert>
      ) : currentData ? (
        <TransactionsTable transactions={currentData} amountBeforeRemarks />
      ) : (
        <Spinner label="Loading transactions" />
      )}
    </section>
  );
}
