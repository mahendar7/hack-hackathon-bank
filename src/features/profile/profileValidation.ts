import * as Yup from 'yup';
import type { ProfileContactDetails } from '../../types/index';

export type ContactFormValues = ProfileContactDetails;

/** Removes spaces, hyphens, dots and brackets people type in phone numbers. */
const stripPhone = (value: string) => value.replace(/[\s\-().]/g, '');

/** Indian mobile: 10 digits starting 6–9, optionally prefixed with +91, 91 or 0. */
const INDIAN_MOBILE = /^(?:\+91|91|0)?[6-9]\d{9}$/;

const PLACE_NAME = /^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/;

/** Any "+91 98765 43210" / "9876543210" / "098765-43210" -> "+91 98765 43210". */
export function normalizePhone(value: string): string {
  const digits = stripPhone(value).slice(-10);
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export const contactValidationSchema = Yup.object({
  phone: Yup.string()
    .trim()
    .required('Mobile number is required')
    .test(
      'indian-mobile',
      'Enter a valid 10-digit Indian mobile number',
      (value) => !value || INDIAN_MOBILE.test(stripPhone(value))
    ),
  email: Yup.string()
    .trim()
    .required('Email is required')
    .max(100, 'Email must be at most 100 characters')
    .email('Enter a valid email address'),
  address: Yup.string()
    .trim()
    .required('Address is required')
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address must be at most 200 characters'),
  city: Yup.string()
    .trim()
    .required('City is required')
    .min(2, 'City must be at least 2 characters')
    .max(50, 'City must be at most 50 characters')
    .matches(PLACE_NAME, 'City can contain only letters and spaces'),
  state: Yup.string()
    .trim()
    .required('State is required')
    .min(2, 'State must be at least 2 characters')
    .max(50, 'State must be at most 50 characters')
    .matches(PLACE_NAME, 'State can contain only letters and spaces'),
  zipCode: Yup.string()
    .trim()
    .required('PIN code is required')
    .matches(/^[1-9]\d{5}$/, 'PIN code must be 6 digits and cannot start with 0'),
});

/** Cleans up valid form values the way they are stored: trimmed, single spaces, lower-case email, formatted phone. */
export function toContactDetails(values: ContactFormValues): ContactFormValues {
  const tidy = (s: string) => s.trim().replace(/\s+/g, ' ');
  return {
    phone: normalizePhone(values.phone),
    email: values.email.trim().toLowerCase(),
    address: tidy(values.address),
    city: tidy(values.city),
    state: tidy(values.state),
    zipCode: values.zipCode.trim(),
  };
}

/** Only the fields whose cleaned-up value differs from what is saved. */
export function getChangedContactFields(
  saved: ContactFormValues,
  next: ContactFormValues
): Partial<ContactFormValues> {
  const changes: Partial<ContactFormValues> = {};
  for (const key of Object.keys(next) as (keyof ContactFormValues)[]) {
    if (next[key] !== saved[key]) changes[key] = next[key];
  }
  return changes;
}
