import { cardStyles } from '../../components/ui/styles';
import { formatCurrency, formatDate } from './formatters';
import type { Account, Transaction } from './schemas';

interface TransactionsTableProps {
  transactions: Transaction[];
  /** The summary page shows Remarks before Amount; the details page the reverse. */
  amountBeforeRemarks?: boolean;
  /** When given, an Account column shows which account each transaction belongs to. */
  accounts?: Account[];
}

const cell = 'px-4 py-3';

export function TransactionsTable({
  transactions,
  amountBeforeRemarks = false,
  accounts,
}: TransactionsTableProps) {
  const amountAlign = amountBeforeRemarks ? 'text-left' : 'text-right';

  return (
    <div className={`${cardStyles} overflow-x-auto`}>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-100">
          <tr>
            <th scope="col" className={cell}>Date</th>
            {accounts && <th scope="col" className={cell}>Account</th>}
            <th scope="col" className={cell}>Type</th>
            {!amountBeforeRemarks && <th scope="col" className={cell}>Remarks</th>}
            <th scope="col" className={`${cell} ${amountAlign}`}>Amount</th>
            {amountBeforeRemarks && <th scope="col" className={cell}>Remarks</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {transactions.length === 0 && (
            <tr>
              <td colSpan={accounts ? 5 : 4} className={`${cell} text-center text-slate-500`}>
                No transactions found.
              </td>
            </tr>
          )}
          {transactions.map((txn) => {
            const isCredit = txn.type === 'credit';
            const color = isCredit ? 'text-green-700' : 'text-red-600';
            const remarks = <td className={cell}>{txn.description}</td>;
            const account = accounts?.find((a) => a.id === txn.accountId);
            return (
              <tr key={txn.id}>
                <td className={`${cell} whitespace-nowrap`}>{formatDate(txn.timestamp)}</td>
                {accounts && (
                  <td className={`${cell} whitespace-nowrap`}>
                    <span className="block font-medium">{account?.accountType ?? 'Unknown'}</span>
                    <span className="block text-xs text-slate-500">{account?.accountNumber}</span>
                  </td>
                )}
                <td className={`${cell} font-semibold ${color}`}>{isCredit ? 'CR' : 'DR'}</td>
                {!amountBeforeRemarks && remarks}
                <td className={`${cell} font-semibold whitespace-nowrap ${color} ${amountAlign}`}>
                  {formatCurrency(txn.amount)}
                </td>
                {amountBeforeRemarks && remarks}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
