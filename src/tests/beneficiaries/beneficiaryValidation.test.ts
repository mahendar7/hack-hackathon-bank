import { describe, expect, it } from 'vitest';
import { validateYupSchema, yupToFormErrors } from 'formik';
import type { FormikErrors } from 'formik';
import {
  beneficiaryValidationSchema,
  checkBeneficiaryBusinessRules,
  toBeneficiaryFormData,
} from '../../features/beneficiaries/beneficiaryValidation';
import type { BeneficiaryFormValues } from '../../features/beneficiaries/beneficiaryValidation';

const valid: BeneficiaryFormValues = {
  name: 'Amit Patel',
  accountNumber: '123456789012',
  confirmAccountNumber: '123456789012',
  ifscCode: 'SBIN0001234',
  bankName: 'State Bank of India',
  relationship: 'Friend',
};

/** Validates the way Formik does and returns the messages the form would show (one per field). */
async function errorsFor(
  values: BeneficiaryFormValues
): Promise<FormikErrors<BeneficiaryFormValues>> {
  try {
    await validateYupSchema(values, beneficiaryValidationSchema);
    return {};
  } catch (err) {
    return yupToFormErrors(err);
  }
}

describe('beneficiaryValidationSchema', () => {
  it('returns no errors for a valid beneficiary', async () => {
    expect(await errorsFor(valid)).toEqual({});
  });

  it('accepts lower-case IFSC and surrounding spaces, and cleans them up', async () => {
    const values = { ...valid, ifscCode: 'sbin0001234', name: '  Amit Patel ' };
    expect(await errorsFor(values)).toEqual({});
    expect(toBeneficiaryFormData(values)).toMatchObject({ ifscCode: 'SBIN0001234', name: 'Amit Patel' });
  });

  it('requires every field', async () => {
    const errors = await errorsFor({
      name: '',
      accountNumber: '',
      confirmAccountNumber: '',
      ifscCode: '',
      bankName: '',
      relationship: '',
    });
    expect(errors).toEqual({
      name: 'Beneficiary name is required',
      accountNumber: 'Account number is required',
      confirmAccountNumber: 'Please re-enter the account number',
      ifscCode: 'IFSC code is required',
      bankName: 'Bank name is required',
      relationship: 'Please select a relationship',
    });
  });

  it.each([
    ['Al', 'at least 3'],
    ['A'.repeat(51), 'at most 50'],
    ['Amit123', 'only letters'],
    ['Amit  Patel', 'consecutive spaces'],
  ])('rejects name %j', async (name, msg) => {
    expect((await errorsFor({ ...valid, name })).name).toContain(msg);
  });

  it.each([
    ['12345678', '9 to 18'],
    ['1'.repeat(19), '9 to 18'],
    ['12345abc90', 'digits only'],
    ['000000000', 'all zeros'],
  ])('rejects account number %j', async (accountNumber, msg) => {
    const errors = await errorsFor({ ...valid, accountNumber, confirmAccountNumber: accountNumber });
    expect(errors.accountNumber).toContain(msg);
  });

  it('rejects mismatched confirmation', async () => {
    const errors = await errorsFor({ ...valid, confirmAccountNumber: '123456789013' });
    expect(errors.confirmAccountNumber).toBe('Account numbers do not match');
  });

  it.each(['SBIN1001234', 'SBI00001234', 'SBIN000123', 'SBIN0001234X', 'SBIN000123$'])(
    'rejects IFSC %j',
    async (ifscCode) => {
      expect((await errorsFor({ ...valid, ifscCode })).ifscCode).toBeDefined();
    }
  );

  it('rejects a bank name with invalid characters', async () => {
    expect((await errorsFor({ ...valid, bankName: '#Bank' })).bankName).toBeDefined();
  });

  it('rejects an unknown relationship', async () => {
    const values = { ...valid, relationship: 'Neighbour' } as unknown as BeneficiaryFormValues;
    expect((await errorsFor(values)).relationship).toBeDefined();
  });
});

describe('checkBeneficiaryBusinessRules', () => {
  const existing = [{ id: 'BEN1', accountNumber: '123456789012', ifscCode: 'SBIN0001234' }];

  it('blocks adding own account', () => {
    expect(
      checkBeneficiaryBusinessRules(valid, { existing: [], ownAccountNumbers: ['123456789012'] })
    ).toMatch(/own account/);
  });

  it('blocks duplicates (IFSC case-insensitive)', () => {
    expect(
      checkBeneficiaryBusinessRules({ ...valid, ifscCode: 'sbin0001234' }, { existing, ownAccountNumbers: [] })
    ).toMatch(/already exists/);
  });

  it('ignores the beneficiary being edited', () => {
    expect(
      checkBeneficiaryBusinessRules(valid, { existing, ownAccountNumbers: [], excludeId: 'BEN1' })
    ).toBeNull();
  });

  it('allows the same account number at a different IFSC', () => {
    expect(
      checkBeneficiaryBusinessRules({ ...valid, ifscCode: 'HDFC0001234' }, { existing, ownAccountNumbers: [] })
    ).toBeNull();
  });
});
