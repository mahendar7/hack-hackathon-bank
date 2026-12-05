import * as Yup from 'yup';
import { BENEFICIARY_RELATIONSHIPS } from '../../types/index';
import type { BeneficiaryRelationship } from '../../types/index';

/** RBI IFSC format: 4 letters (bank code), a literal 0, then 6 letters/digits (branch code). */
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const NAME_REGEX = /^[A-Za-z][A-Za-z .'-]*$/;
export const BANK_NAME_REGEX = /^[A-Za-z][A-Za-z0-9 .&()'-]*$/;

/** What the form holds while the user is typing. */
export interface BeneficiaryFormValues {
  name: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  bankName: string;
  relationship: BeneficiaryRelationship | '';
}

/** Cleaned-up values, ready to send to the API. */
export interface BeneficiaryFormData {
  name: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  relationship: BeneficiaryRelationship;
}

/**
 * Validation rules for the add/edit beneficiary form, passed to Formik as `validationSchema`.
 * `.trim()` and `.uppercase()` clean the value before the other rules check it.
 * When a field breaks several rules, Formik shows the first one listed.
 */
export const beneficiaryValidationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required('Beneficiary name is required')
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name must be at most 50 characters')
    .matches(NAME_REGEX, "Name can contain only letters, spaces, dot ('.'), apostrophe and hyphen")
    .test('no-double-spaces', 'Name cannot contain consecutive spaces', (v) => !/\s{2,}/.test(v ?? '')),

  accountNumber: Yup.string()
    .trim()
    .required('Account number is required')
    .matches(/^\d+$/, 'Account number must contain digits only')
    .min(9, 'Account number must be 9 to 18 digits')
    .max(18, 'Account number must be 9 to 18 digits')
    .test('not-all-zeros', 'Account number cannot be all zeros', (v) => !/^0+$/.test(v ?? '')),

  confirmAccountNumber: Yup.string()
    .trim()
    .required('Please re-enter the account number')
    .oneOf([Yup.ref('accountNumber')], 'Account numbers do not match'),

  ifscCode: Yup.string()
    .trim()
    .uppercase()
    .required('IFSC code is required')
    .length(11, 'IFSC code must be exactly 11 characters')
    .matches(IFSC_REGEX, 'Invalid IFSC format (e.g. SBIN0001234: 4 letters, 0, then 6 letters/digits)'),

  bankName: Yup.string()
    .trim()
    .required('Bank name is required')
    .min(2, 'Bank name must be at least 2 characters')
    .max(100, 'Bank name must be at most 100 characters')
    .matches(BANK_NAME_REGEX, 'Bank name contains invalid characters'),

  relationship: Yup.string()
    .required('Please select a relationship')
    .oneOf(BENEFICIARY_RELATIONSHIPS, 'Please select a relationship'),
});

/** Trims text and upper-cases the IFSC. Call only after validation has passed. */
export function toBeneficiaryFormData(values: BeneficiaryFormValues): BeneficiaryFormData {
  return {
    name: values.name.trim(),
    accountNumber: values.accountNumber.trim(),
    ifscCode: values.ifscCode.trim().toUpperCase(),
    bankName: values.bankName.trim(),
    relationship: values.relationship as BeneficiaryRelationship,
  };
}

/** Business rules that need data beyond the form itself. Returns an error message or null. */
export function checkBeneficiaryBusinessRules(
  candidate: { accountNumber: string; ifscCode: string },
  context: {
    existing: { id: string; accountNumber: string; ifscCode: string }[];
    ownAccountNumbers: string[];
    excludeId?: string;
  }
): string | null {
  if (context.ownAccountNumbers.includes(candidate.accountNumber)) {
    return 'You cannot add your own account as a beneficiary';
  }
  const duplicate = context.existing.some(
    (b) =>
      b.id !== context.excludeId &&
      b.accountNumber === candidate.accountNumber &&
      b.ifscCode.toUpperCase() === candidate.ifscCode.toUpperCase()
  );
  if (duplicate) {
    return 'A beneficiary with this account number and IFSC code already exists';
  }
  return null;
}
