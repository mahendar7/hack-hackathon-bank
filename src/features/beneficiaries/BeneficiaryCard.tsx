import { BankIcon } from '../../components/ui/Icons';
import { buttonStyles, cardStyles } from '../../components/ui/styles';
import type { Beneficiary } from '../../types/index';
import {
  RELATIONSHIP_COLOR,
  formatDate,
  getInitials,
  maskAccountNumber,
} from './beneficiaryDisplay';
import { PencilIcon, SendIcon, TrashIcon } from './beneficiaryIcons';
import { iconButtonStyles } from './beneficiaryStyles';

interface BeneficiaryCardProps {
  beneficiary: Beneficiary;
  onEdit: () => void;
  onDelete: () => void;
  onTransfer: () => void;
}

export function BeneficiaryCard({ beneficiary: b, onEdit, onDelete, onTransfer }: BeneficiaryCardProps) {
  const colors = RELATIONSHIP_COLOR[b.relationship] ?? RELATIONSHIP_COLOR.Other;

  return (
    <article className={`${cardStyles} flex flex-col p-4`}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${colors.avatar}`}
        >
          {getInitials(b.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold">{b.name}</h2>
          <span
            className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors.badge}`}
          >
            {b.relationship}
          </span>
        </div>
        <div className="-mr-1 flex self-start">
          <button
            type="button"
            className={iconButtonStyles}
            onClick={onEdit}
            aria-label={`Edit ${b.name}`}
            title="Edit"
          >
            <PencilIcon className="size-4" />
          </button>
          <button
            type="button"
            className={`${iconButtonStyles} hover:bg-red-50 hover:text-red-600`}
            onClick={onDelete}
            aria-label={`Delete ${b.name}`}
            title="Delete"
          >
            <TrashIcon className="size-4" />
          </button>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 text-sm">
        <div>
          <dt className="text-xs text-slate-500">Account</dt>
          <dd className="font-mono font-medium">{maskAccountNumber(b.accountNumber)}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">IFSC</dt>
          <dd className="font-mono font-medium">{b.ifscCode}</dd>
        </div>
      </dl>

      <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
        <BankIcon className="size-4 shrink-0" />
        <span className="flex-1 truncate">{b.bankName}</span>
        {b.createdAt && (
          <span className="text-xs whitespace-nowrap">Added {formatDate(b.createdAt)}</span>
        )}
      </p>

      {/* mt-auto keeps the button at the bottom so buttons line up across a row. */}
      <div className="mt-auto pt-4">
        <button
          type="button"
          className={`${buttonStyles.primary} w-full`}
          onClick={onTransfer}
          aria-label={`Send money to ${b.name}`}
        >
          <SendIcon className="size-4" />
          Send money
        </button>
      </div>
    </article>
  );
}
