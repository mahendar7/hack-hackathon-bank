import { describe, expect, it } from 'vitest';
import { pickContactFields } from '../../features/profile/profileApi';
import {
  contactValidationSchema,
  getChangedContactFields,
  normalizePhone,
  toContactDetails,
} from '../../features/profile/profileValidation';
import type { ContactFormValues } from '../../features/profile/profileValidation';

const valid: ContactFormValues = {
  phone: '+91 98765 43210',
  email: 'rajesh@example.com',
  address: '123 Main Street',
  city: 'Mumbai',
  state: 'Maharashtra',
  zipCode: '400001',
};

/** The first error message for one field, or undefined when it is valid. */
async function errorFor(field: keyof ContactFormValues, value: string) {
  try {
    await contactValidationSchema.validateAt(field, { ...valid, [field]: value });
    return undefined;
  } catch (err) {
    return (err as Error).message;
  }
}

describe('contactValidationSchema', () => {
  it('accepts valid contact details', async () => {
    await expect(contactValidationSchema.validate(valid)).resolves.toBeTruthy();
  });

  it.each(['9876543210', '+919876543210', '+91 98765 43210', '09876543210', '98765-43210', '6123456789'])(
    'accepts the mobile number %s',
    async (phone) => {
      expect(await errorFor('phone', phone)).toBeUndefined();
    }
  );

  it.each([
    ['', 'Mobile number is required'],
    ['5876543210', 'Enter a valid 10-digit Indian mobile number'],
    ['987654321', 'Enter a valid 10-digit Indian mobile number'],
    ['98765432101', 'Enter a valid 10-digit Indian mobile number'],
    ['+44 7911 123456', 'Enter a valid 10-digit Indian mobile number'],
    ['98765abcde', 'Enter a valid 10-digit Indian mobile number'],
  ])('rejects the mobile number "%s"', async (phone, message) => {
    expect(await errorFor('phone', phone)).toBe(message);
  });

  it.each([
    ['', 'Email is required'],
    ['rajesh', 'Enter a valid email address'],
    ['rajesh@', 'Enter a valid email address'],
    [`${'a'.repeat(95)}@x.com`, 'Email must be at most 100 characters'],
  ])('rejects the email "%s"', async (email, message) => {
    expect(await errorFor('email', email)).toBe(message);
  });

  it('checks the address length', async () => {
    expect(await errorFor('address', '   ')).toBe('Address is required');
    expect(await errorFor('address', '12 A')).toBe('Address must be at least 5 characters');
    expect(await errorFor('address', 'x'.repeat(201))).toBe('Address must be at most 200 characters');
  });

  it('allows only letters in city and state', async () => {
    expect(await errorFor('city', 'Navi Mumbai')).toBeUndefined();
    expect(await errorFor('city', 'Mumbai 1')).toBe('City can contain only letters and spaces');
    expect(await errorFor('city', 'M')).toBe('City must be at least 2 characters');
    expect(await errorFor('state', 'Tamil Nadu')).toBeUndefined();
    expect(await errorFor('state', 'T@mil')).toBe('State can contain only letters and spaces');
    expect(await errorFor('state', '')).toBe('State is required');
  });

  it.each(['', '40001', '4000011', '040001', '40000a'])('rejects the PIN code "%s"', async (pin) => {
    expect(await errorFor('zipCode', pin)).toBeDefined();
  });

  it('accepts a 6-digit PIN code', async () => {
    expect(await errorFor('zipCode', '560001')).toBeUndefined();
  });
});

describe('normalizePhone / toContactDetails', () => {
  it('stores every accepted phone format the same way', () => {
    for (const phone of ['9876543210', '+919876543210', '09876543210', '98765-43210']) {
      expect(normalizePhone(phone)).toBe('+91 98765 43210');
    }
  });

  it('trims, collapses spaces and lower-cases the email', () => {
    expect(
      toContactDetails({
        phone: '9876543210',
        email: '  Rajesh@Example.COM ',
        address: ' 12   Park  Road ',
        city: ' Navi   Mumbai ',
        state: 'Maharashtra ',
        zipCode: ' 400703 ',
      })
    ).toEqual({
      phone: '+91 98765 43210',
      email: 'rajesh@example.com',
      address: '12 Park Road',
      city: 'Navi Mumbai',
      state: 'Maharashtra',
      zipCode: '400703',
    });
  });
});

describe('getChangedContactFields', () => {
  it('returns only the fields that changed', () => {
    expect(getChangedContactFields(valid, { ...valid, city: 'Pune', zipCode: '411001' })).toEqual({
      city: 'Pune',
      zipCode: '411001',
    });
    expect(getChangedContactFields(valid, { ...valid })).toEqual({});
  });
});

describe('pickContactFields', () => {
  it('drops anything that is not a contact field', () => {
    expect(
      pickContactFields({
        email: 'new@example.com',
        firstName: 'Hacker',
        panNumber: 'ZZZZZ9999Z',
        customerId: 'CUST002',
        id: 'PROF999',
      })
    ).toEqual({ email: 'new@example.com' });
  });
});
