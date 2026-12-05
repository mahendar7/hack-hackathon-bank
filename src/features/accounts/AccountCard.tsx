import { Link } from 'react-router-dom';
import { ArrowRightIcon, CardIcon, WalletIcon } from '../../components/ui/Icons';
import { buttonStyles, cardStyles } from '../../components/ui/styles';
import { formatCurrency } from './formatters';
import type { Account } from './schemas';
import { StatusBadge } from './StatusBadge';

export function AccountCard({ account }: { account: Account }) {
  const Icon = account.accountType === 'Current' ? CardIcon : WalletIcon;

  return (
    <article className={`${cardStyles} p-4`}>
      <div className="flex items-center gap-4">
        <Icon className="size-10 text-brand-600" />
        <div>
          <h2 className="font-semibold">{account.accountType} Account</h2>
          <p className="text-sm text-slate-500">{account.accountNumber}</p>
        </div>
        <div className="ml-auto self-start">
          <StatusBadge status={account.status} />
        </div>
      </div>

      <p className="mt-4 border-t border-slate-200 pt-4 text-3xl font-bold">
        {formatCurrency(account.balance, account.currency)}
      </p>

      <div className="mt-2 text-center">
        <Link
          to={`/app/accounts/${account.id}`}
          className={buttonStyles.text}
          aria-label={`View details of account ${account.accountNumber}`}
        >
          View Details
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </article>
  );
}
