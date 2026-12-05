import { useId } from 'react';
import { useFormik } from 'formik';
import { Alert } from '../../components/ui/Alert';
import { TextField } from '../../components/ui/TextField';
import { buttonStyles } from '../../components/ui/styles';
import { BENEFICIARY_RELATIONSHIPS } from '../../types/index';
import type { Beneficiary } from '../../types/index';
import { PencilIcon, UserPlusIcon } from './beneficiaryIcons';
import { inputStyles } from './beneficiaryStyles';
import {
  beneficiaryValidationSchema,
  checkBeneficiaryBusinessRules,
  toBeneficiaryFormData,
} from './beneficiaryValidation';
import type { BeneficiaryFormData, BeneficiaryFormValues } from './beneficiaryValidation';
import { Modal } from './Modal';

interface BeneficiaryFormDialogProps {
  open: boolean;
  /** When set, the dialog edits this beneficiary; otherwise it adds a new one. */
  beneficiary: Beneficiary | null;
  existingBeneficiaries: Beneficiary[];
  ownAccountNumbers: string[];
  onClose: () => void;
  /** Resolves on success; rejects with an Error whose message is shown in the dialog. */
  onSubmit: (data: BeneficiaryFormData) => Promise<void>;
}

const emptyValues: BeneficiaryFormValues = {
  name: '',
  accountNumber: '',
  confirmAccountNumber: '',
  ifscCode: '',
  bankName: '',
  relationship: '',
};

function toFormValues(b: Beneficiary | null): BeneficiaryFormValues {
  if (!b) return emptyValues;
  return {
    name: b.name,
    accountNumber: b.accountNumber,
    confirmAccountNumber: b.accountNumber,
    ifscCode: b.ifscCode,
    bankName: b.bankName,
    relationship: b.relationship,
  };
}

/** Greys out an input that can't be changed (account number and IFSC when editing). */
const lockedInput = '[&_input:read-only]:bg-slate-100 [&_input:read-only]:text-slate-600';

const sectionHeading = 'mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase';

export function BeneficiaryFormDialog({
  open,
  beneficiary,
  existingBeneficiaries,
  ownAccountNumbers,
  onClose,
  onSubmit,
}: BeneficiaryFormDialogProps) {
  const isEdit = beneficiary !== null;
  const relationshipId = useId();

  const formik = useFormik<BeneficiaryFormValues>({
    initialValues: toFormValues(beneficiary),
    // Reset the form whenever the dialog switches to a different beneficiary.
    enableReinitialize: true,
    validationSchema: beneficiaryValidationSchema,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      const data = toBeneficiaryFormData(values);

      const ruleError = checkBeneficiaryBusinessRules(data, {
        existing: existingBeneficiaries,
        ownAccountNumbers,
        excludeId: beneficiary?.id,
      });
      if (ruleError) {
        helpers.setFieldError('accountNumber', ruleError);
        return;
      }

      try {
        await onSubmit(data);
        helpers.resetForm();
      } catch (err) {
        // `status` holds the message from the server, shown at the top of the dialog.
        helpers.setStatus(
          err instanceof Error ? err.message : 'Something went wrong. Please try again.'
        );
      }
    },
  });

  /** Error text for a field, shown only after the user has left that field (or pressed submit). */
  const errorFor = (field: keyof BeneficiaryFormValues) =>
    formik.touched[field] ? formik.errors[field] : undefined;

  const handleClose = () => {
    if (formik.isSubmitting) return;
    formik.resetForm();
    onClose();
  };

  const serverError = formik.status as string | undefined;
  const relationshipError = errorFor('relationship');

  return (
    <Modal
      open={open}
      onClose={handleClose}
      busy={formik.isSubmitting}
      title={isEdit ? 'Edit beneficiary' : 'Add beneficiary'}
      description={
        isEdit
          ? 'Update the name, bank name or relationship.'
          : 'Enter the details exactly as they appear on the bank account.'
      }
      icon={
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          {isEdit ? <PencilIcon className="size-5" /> : <UserPlusIcon className="size-5" />}
        </span>
      }
    >
      <form onSubmit={formik.handleSubmit} noValidate>
        <div className="space-y-6 px-5 py-5">
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <section>
            <h3 className={sectionHeading}>Beneficiary details</h3>
            <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
              <TextField
                label="Beneficiary name"
                placeholder="As per bank records"
                autoFocus
                maxLength={50}
                {...formik.getFieldProps('name')}
                error={errorFor('name')}
              />

              <div>
                <label htmlFor={relationshipId} className="mb-1 block text-sm font-medium text-slate-700">
                  Relationship
                </label>
                <select
                  id={relationshipId}
                  name="relationship"
                  value={formik.values.relationship}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  aria-invalid={!!relationshipError}
                  aria-describedby={relationshipError ? `${relationshipId}-error` : undefined}
                  className={`${inputStyles} ${relationshipError ? 'border-red-500' : ''}`}
                >
                  <option value="">Select…</option>
                  {BENEFICIARY_RELATIONSHIPS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {relationshipError && (
                  <p id={`${relationshipId}-error`} className="mt-1 text-xs text-red-600">
                    {relationshipError}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-5">
            <h3 className={sectionHeading}>Bank account</h3>
            {isEdit && (
              <div className="mb-4">
                <Alert severity="info">
                  Account number and IFSC code cannot be changed. To pay a different account, add a
                  new beneficiary.
                </Alert>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Account number"
                placeholder="9 to 18 digits"
                inputMode="numeric"
                autoComplete="off"
                maxLength={18}
                readOnly={isEdit}
                className={`${lockedInput} ${isEdit ? 'sm:col-span-2' : ''}`}
                {...formik.getFieldProps('accountNumber')}
                error={errorFor('accountNumber')}
              />
              {!isEdit && (
                <TextField
                  label="Confirm account number"
                  placeholder="Re-type (pasting is disabled)"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={18}
                  onPaste={(e) => e.preventDefault()}
                  {...formik.getFieldProps('confirmAccountNumber')}
                  error={errorFor('confirmAccountNumber')}
                />
              )}
              <TextField
                label="IFSC code"
                placeholder="e.g. SBIN0001234"
                autoComplete="off"
                maxLength={11}
                readOnly={isEdit}
                className={`${lockedInput} [&_input]:font-mono`}
                {...formik.getFieldProps('ifscCode')}
                // Show IFSC in capitals as the user types.
                onChange={(e) => formik.setFieldValue('ifscCode', e.target.value.toUpperCase())}
                error={errorFor('ifscCode')}
              />
              <TextField
                label="Bank name"
                placeholder="e.g. State Bank of India"
                maxLength={100}
                {...formik.getFieldProps('bankName')}
                error={errorFor('bankName')}
              />
            </div>
          </section>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4">
          <button
            type="button"
            className={buttonStyles.outline}
            onClick={handleClose}
            disabled={formik.isSubmitting}
          >
            Cancel
          </button>
          <button type="submit" className={buttonStyles.primary} disabled={formik.isSubmitting}>
            {formik.isSubmitting && (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
            )}
            {isEdit ? 'Save changes' : 'Add beneficiary'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
