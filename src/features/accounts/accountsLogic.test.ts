import { describe, expect, it } from 'vitest';
import { debit, savings } from '../../test/fixtures';
import { formatCurrency, formatDate } from './formatters';
import { accountSchema, dateSearchSchema, profilesSchema, transactionSchema } from './schemas';

describe('formatters', () => {
  it('formats rupees with Indian digit grouping', () => {
    expect(formatCurrency(150000)).toBe('₹1,50,000');
  });

  it('formats dates as DD-Mon-YYYY', () => {
    expect(formatDate('2024-01-05T12:00:00Z')).toBe('05-Jan-2024');
  });
});

describe('schemas', () => {
  it('accepts only active or inactive account status', () => {
    expect(accountSchema.safeParse(savings).success).toBe(true);
    expect(accountSchema.safeParse({ ...savings, status: 'frozen' }).success).toBe(false);
  });

  it('accepts only credit or debit transactions', () => {
    expect(transactionSchema.safeParse(debit).success).toBe(true);
    expect(transactionSchema.safeParse({ ...debit, type: 'refund' }).success).toBe(false);
  });

  it('drops sensitive profile fields', () => {
    const [parsed] = profilesSchema.parse([
      { firstName: 'Rajesh', lastName: 'Kumar', panNumber: 'TEST' },
    ]);
    expect(parsed).toEqual({ firstName: 'Rajesh', lastName: 'Kumar' });
  });

  it.each([
    ['2024-12-01', '', true],
    ['', '2024-12-01', true],
    ['2024-12-01', '2024-12-01', true],
    ['', '', false],
    ['2024-12-02', '2024-12-01', false],
  ])('date search from "%s" to "%s" is valid: %s', (from, to, valid) => {
    expect(dateSearchSchema.safeParse({ from, to }).success).toBe(valid);
  });
});
