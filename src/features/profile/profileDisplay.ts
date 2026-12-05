import type { Profile } from '../../types/index';

export function getFullName(p: Pick<Profile, 'firstName' | 'lastName'>): string {
  return `${p.firstName} ${p.lastName}`.trim();
}

export function getInitials(p: Pick<Profile, 'firstName' | 'lastName'>): string {
  return `${p.firstName.charAt(0)}${p.lastName.charAt(0)}`.toUpperCase();
}

/** "ABCDE1234F" -> "XXXXXX234F": only the last 4 characters are shown. */
export function maskPan(pan: string): string {
  const clean = pan.trim();
  if (clean.length <= 4) return clean;
  return `${'X'.repeat(clean.length - 4)}${clean.slice(-4)}`;
}

/** Any Aadhaar value -> "XXXX XXXX 1234": only the last 4 digits are shown. */
export function maskAadhaar(aadhaar: string): string {
  const lastFour = aadhaar.replace(/\D/g, '').slice(-4);
  return lastFour ? `XXXX XXXX ${lastFour}` : '—';
}

/** "1990-05-15" -> "15 May 1990". Parsed as a calendar date so the time zone can't shift the day. */
export function formatDateOfBirth(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  return new Date(Date.UTC(+y, +m - 1, +d)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** "2024-10-20T10:00:00Z" -> "20 Oct 2024". */
export function formatUpdatedAt(iso: string | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

