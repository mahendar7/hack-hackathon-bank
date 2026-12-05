import { describe, expect, it } from 'vitest';
import {
  formatDateOfBirth,
  formatUpdatedAt,
  getFullName,
  getInitials,
  maskAadhaar,
  maskPan,
} from '../../features/profile/profileDisplay';

describe('profileDisplay', () => {
  it('builds the full name and initials', () => {
    const p = { firstName: 'Rajesh', lastName: 'kumar' };
    expect(getFullName(p)).toBe('Rajesh kumar');
    expect(getInitials(p)).toBe('RK');
  });

  it('shows only the last 4 characters of the PAN', () => {
    expect(maskPan('ABCDE1234F')).toBe('XXXXXX234F');
    expect(maskPan(' ABCDE1234F ')).toBe('XXXXXX234F');
    expect(maskPan('AB1')).toBe('AB1');
  });

  it('shows only the last 4 digits of the Aadhaar number', () => {
    expect(maskAadhaar('1234 5678 9012')).toBe('XXXX XXXX 9012');
    expect(maskAadhaar('XXXX XXXX 1234')).toBe('XXXX XXXX 1234');
    expect(maskAadhaar('')).toBe('—');
  });

  it('formats the date of birth without shifting the day', () => {
    expect(formatDateOfBirth('1990-05-15')).toBe('15 May 1990');
    expect(formatDateOfBirth('not a date')).toBe('not a date');
  });

  it('formats the last-updated date and ignores bad values', () => {
    expect(formatUpdatedAt('2024-10-20T10:00:00Z')).toBe('20 Oct 2024');
    expect(formatUpdatedAt(undefined)).toBeNull();
    expect(formatUpdatedAt('nope')).toBeNull();
  });
});
