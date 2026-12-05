import { describe, expect, it } from 'vitest';
import { BENEFICIARY_RELATIONSHIPS } from '../../types/index';
import { RELATIONSHIP_COLOR, formatDate, getInitials, maskAccountNumber } from '../../features/beneficiaries/beneficiaryDisplay';

describe('getInitials', () => {
  it.each([
    ['Amit Patel', 'AP'],
    ['Amit Kumar Patel', 'AP'],
    ['amit', 'A'],
    ['  rajesh   kumar  ', 'RK'],
    ["D'Souza Mary-Ann", 'DM'],
    ['', '?'],
    ['   ', '?'],
  ])('%j -> %j', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

describe('maskAccountNumber', () => {
  it('shows only the last 4 digits', () => {
    expect(maskAccountNumber('2345678901')).toBe('•••• 8901');
    expect(maskAccountNumber('123456789012345678')).toBe('•••• 5678');
  });

  it('never reveals more than the last 4 digits', () => {
    const masked = maskAccountNumber('998877665544');
    expect(masked.replace(/\D/g, '')).toBe('5544');
  });

  it('leaves very short values unchanged', () => {
    expect(maskAccountNumber('1234')).toBe('1234');
    expect(maskAccountNumber('')).toBe('');
  });
});

describe('formatDate', () => {
  it('formats an ISO date as day month year', () => {
    expect(formatDate('2024-02-10T10:00:00Z')).toBe('10 Feb 2024');
  });

  it('returns an empty string for an invalid date', () => {
    expect(formatDate('not a date')).toBe('');
    expect(formatDate('')).toBe('');
  });
});

describe('RELATIONSHIP_COLOR', () => {
  it('has a colour for every relationship', () => {
    for (const r of BENEFICIARY_RELATIONSHIPS) {
      expect(RELATIONSHIP_COLOR[r]).toBeTruthy();
    }
  });
});
