import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { buttonStyles, cardStyles } from '../../components/ui/styles';
import { BENEFICIARY_RELATIONSHIPS } from '../../types/index';
import type {
  Beneficiary,
  BeneficiaryRelationship,
  TransferNavigationState,
} from '../../types/index';
import {
  getApiErrorMessage,
  useAddBeneficiaryMutation,
  useDeleteBeneficiaryMutation,
  useGetBeneficiariesQuery,
  useGetCustomerAccountsQuery,
  useUpdateBeneficiaryMutation,
} from './beneficiariesApi';
import { BeneficiaryCard } from './BeneficiaryCard';
import { BeneficiaryFormDialog } from './BeneficiaryFormDialog';
import { maskAccountNumber } from './beneficiaryDisplay';
import { CloseIcon, SearchIcon, UserPlusIcon, UsersIcon, WarningIcon } from './beneficiaryIcons';
import { dangerButtonStyles, inputStyles, successAlertStyles } from './beneficiaryStyles';
import type { BeneficiaryFormData } from './beneficiaryValidation';
import { Modal } from './Modal';

/**
 * Login is not wired up yet, so in development fall back to the first seeded
 * customer. Remove the fallback once the auth flow stores customerId.
 */
const DEV_FALLBACK_CUSTOMER_ID = import.meta.env.DEV ? 'CUST001' : undefined;

type DialogState =
  | { kind: 'closed' }
  | { kind: 'form'; beneficiary: Beneficiary | null }
  | { kind: 'delete'; beneficiary: Beneficiary };

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className={`${cardStyles} border-dashed px-6 py-12 text-center`}>
      <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <UsersIcon className="size-7" />
      </span>
      <h2 className="text-lg font-semibold">No beneficiaries yet</h2>
      <p className="mt-1 mb-5 text-sm text-slate-500">
        Add someone you pay regularly to make transfers quicker.
      </p>
      <button type="button" className={buttonStyles.primary} onClick={onAdd}>
        <UserPlusIcon className="size-4" />
        Add your first beneficiary
      </button>
    </div>
  );
}

export function BeneficiariesPage() {
  const navigate = useNavigate();
  const customerId =
    useAppSelector((state) => state.auth.user?.customerId) ?? DEV_FALLBACK_CUSTOMER_ID;

  const [search, setSearch] = useState('');
  const [relationshipFilter, setRelationshipFilter] = useState<BeneficiaryRelationship | 'All'>(
    'All'
  );
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const {
    data: beneficiaries = [],
    isLoading,
    isError,
    refetch,
  } = useGetBeneficiariesQuery(customerId ?? '', { skip: !customerId });
  const { data: accounts = [] } = useGetCustomerAccountsQuery(customerId ?? '', {
    skip: !customerId,
  });
  const [addBeneficiary] = useAddBeneficiaryMutation();
  const [updateBeneficiary] = useUpdateBeneficiaryMutation();
  const [deleteBeneficiary, { isLoading: isDeleting }] = useDeleteBeneficiaryMutation();

  if (!customerId) {
    return (
      <Alert severity="warning">Unable to identify your customer profile. Please log in again.</Alert>
    );
  }

  const query = search.trim().toLowerCase();
  const filtered = beneficiaries.filter(
    (b) =>
      (relationshipFilter === 'All' || b.relationship === relationshipFilter) &&
      (!query ||
        b.name.toLowerCase().includes(query) ||
        b.bankName.toLowerCase().includes(query) ||
        b.accountNumber.endsWith(query) ||
        b.ifscCode.toLowerCase().includes(query))
  );
  const isFiltering = query !== '' || relationshipFilter !== 'All';

  const openDialog = (next: DialogState) => {
    setSuccessMessage(null);
    setDialog(next);
  };

  const closeDialog = () => {
    setDialog({ kind: 'closed' });
    setDeleteError(null);
  };

  const clearFilters = () => {
    setSearch('');
    setRelationshipFilter('All');
  };

  const handleFormSubmit = async (data: BeneficiaryFormData) => {
    const editing = dialog.kind === 'form' ? dialog.beneficiary : null;
    try {
      if (editing) {
        await updateBeneficiary({
          id: editing.id,
          name: data.name,
          bankName: data.bankName,
          relationship: data.relationship,
        }).unwrap();
        setSuccessMessage(`Beneficiary "${data.name}" updated.`);
      } else {
        await addBeneficiary({
          customerId,
          name: data.name,
          accountNumber: data.accountNumber,
          ifscCode: data.ifscCode,
          bankName: data.bankName,
          relationship: data.relationship,
        }).unwrap();
        setSuccessMessage(`Beneficiary "${data.name}" added.`);
      }
      closeDialog();
    } catch (err) {
      throw new Error(
        getApiErrorMessage(err, `Could not ${editing ? 'update' : 'add'} beneficiary. Please try again.`),
        { cause: err }
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (dialog.kind !== 'delete') return;
    try {
      await deleteBeneficiary(dialog.beneficiary.id).unwrap();
      setSuccessMessage(`Beneficiary "${dialog.beneficiary.name}" removed.`);
      closeDialog();
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, 'Could not delete beneficiary. Please try again.'));
    }
  };

  const openAdd = () => openDialog({ kind: 'form', beneficiary: null });

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Beneficiaries</h1>
            {!isLoading && beneficiaries.length > 0 && (
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                {beneficiaries.length}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500">
            Manage the people and businesses you send money to.
          </p>
        </div>
        <button type="button" className={buttonStyles.primary} onClick={openAdd}>
          <UserPlusIcon className="size-4" />
          Add beneficiary
        </button>
      </div>

      {/* Inline status messages */}
      {successMessage && (
        <div role="status" className={`${successAlertStyles} mb-4 flex items-center gap-3`}>
          <span className="flex-1">{successMessage}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setSuccessMessage(null)}
            className="rounded p-0.5 hover:bg-green-100"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}

      {isError && (
        <div className="mb-4">
          <Alert severity="error">
            <div className="flex items-center justify-between gap-3">
              <span>Could not load beneficiaries.</span>
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-md px-2 py-1 font-semibold hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          </Alert>
        </div>
      )}

      {/* Search and filters */}
      {beneficiaries.length > 0 && (
        <div className={`${cardStyles} mb-4 p-4`}>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search beneficiaries"
              placeholder="Search by name, bank, IFSC or last digits of account"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputStyles} pl-9`}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by relationship">
            {(['All', ...BENEFICIARY_RELATIONSHIPS] as const).map((r) => {
              const selected = relationshipFilter === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRelationshipFilter(r)}
                  className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                    selected
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <Spinner label="Loading beneficiaries" />
      ) : isError ? null : beneficiaries.length === 0 ? (
        <EmptyState onAdd={openAdd} />
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-slate-500">
          <SearchIcon className="mx-auto mb-2 size-10 text-slate-300" />
          <p className="font-semibold text-slate-900">No matching beneficiaries</p>
          <p className="mb-3 text-sm">Try a different search or relationship filter.</p>
          {isFiltering && (
            <button type="button" className={buttonStyles.text} onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((b) => (
            <BeneficiaryCard
              key={b.id}
              beneficiary={b}
              onEdit={() => openDialog({ kind: 'form', beneficiary: b })}
              onDelete={() => openDialog({ kind: 'delete', beneficiary: b })}
              onTransfer={() => {
                // Passed as router state, not a query param, so it never appears in the URL.
                const state: TransferNavigationState = { beneficiaryId: b.id };
                navigate('/app/transfer', { state });
              }}
            />
          ))}
        </div>
      )}

      <BeneficiaryFormDialog
        open={dialog.kind === 'form'}
        beneficiary={dialog.kind === 'form' ? dialog.beneficiary : null}
        existingBeneficiaries={beneficiaries}
        ownAccountNumbers={accounts.map((a) => a.accountNumber)}
        onClose={closeDialog}
        onSubmit={handleFormSubmit}
      />

      {/* Delete confirmation */}
      <Modal
        open={dialog.kind === 'delete'}
        onClose={closeDialog}
        busy={isDeleting}
        size="md"
        title="Delete beneficiary?"
        icon={
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <WarningIcon className="size-5" />
          </span>
        }
      >
        <div className="space-y-4 px-5 py-5 text-sm text-slate-600">
          {deleteError && <Alert severity="error">{deleteError}</Alert>}
          {dialog.kind === 'delete' && (
            <p>
              <strong className="text-slate-900">{dialog.beneficiary.name}</strong> (A/C{' '}
              {maskAccountNumber(dialog.beneficiary.accountNumber)}) will be removed. You will need
              to add them again to transfer funds.
            </p>
          )}
        </div>
        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4">
          <button
            type="button"
            className={buttonStyles.outline}
            onClick={closeDialog}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={dangerButtonStyles}
            onClick={handleDeleteConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
