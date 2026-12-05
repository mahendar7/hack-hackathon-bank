import { useFormik } from 'formik';
import { Alert } from '../../components/ui/Alert';
import { TextField } from '../../components/ui/TextField';
import { buttonStyles } from '../../components/ui/styles';
import type { Profile } from '../../types/index';
import {
  contactValidationSchema,
  getChangedContactFields,
  toContactDetails,
} from './profileValidation';
import type { ContactFormValues } from './profileValidation';

interface ContactDetailsFormProps {
  profile: Profile;
  onCancel: () => void;
  /** Gets only the changed, cleaned-up fields. Rejects with an Error whose message is shown above the form. */
  onSave: (changes: Partial<ContactFormValues>) => Promise<void>;
}

function toFormValues(p: Profile): ContactFormValues {
  return {
    phone: p.phone,
    email: p.email,
    address: p.address,
    city: p.city,
    state: p.state,
    zipCode: p.zipCode,
  };
}

export function ContactDetailsForm({ profile, onCancel, onSave }: ContactDetailsFormProps) {
  const formik = useFormik<ContactFormValues>({
    initialValues: toFormValues(profile),
    validationSchema: contactValidationSchema,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      const changes = getChangedContactFields(toFormValues(profile), toContactDetails(values));

      // Only spaces or letter case changed: nothing to save.
      if (Object.keys(changes).length === 0) {
        onCancel();
        return;
      }

      try {
        await onSave(changes);
      } catch (err) {
        helpers.setStatus(
          err instanceof Error ? err.message : 'Something went wrong. Please try again.'
        );
      }
    },
  });

  /** Error text for a field, shown only after the user has left it (or pressed Save). */
  const errorFor = (field: keyof ContactFormValues) =>
    formik.touched[field] ? formik.errors[field] : undefined;

  const serverError = formik.status as string | undefined;

  return (
    <form onSubmit={formik.handleSubmit} noValidate aria-label="Edit contact details">
      <div className="space-y-4 p-5">
        {serverError && <Alert severity="error">{serverError}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            maxLength={16}
            autoFocus
            {...formik.getFieldProps('phone')}
            error={errorFor('phone')}
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            maxLength={100}
            {...formik.getFieldProps('email')}
            error={errorFor('email')}
          />
          <TextField
            label="Address"
            autoComplete="street-address"
            placeholder="House number, street, area"
            maxLength={200}
            className="sm:col-span-2"
            {...formik.getFieldProps('address')}
            error={errorFor('address')}
          />
          <TextField
            label="City"
            autoComplete="address-level2"
            maxLength={50}
            {...formik.getFieldProps('city')}
            error={errorFor('city')}
          />
          <TextField
            label="State"
            autoComplete="address-level1"
            maxLength={50}
            {...formik.getFieldProps('state')}
            error={errorFor('state')}
          />
          <TextField
            label="PIN code"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="6 digits"
            maxLength={6}
            {...formik.getFieldProps('zipCode')}
            error={errorFor('zipCode')}
          />
          <TextField
            label="Country"
            value={profile.country}
            readOnly
            className="[&_input]:bg-slate-100 [&_input]:text-slate-600"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4">
        <button
          type="button"
          className={buttonStyles.outline}
          onClick={onCancel}
          disabled={formik.isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={buttonStyles.primary}
          disabled={formik.isSubmitting || !formik.dirty}
        >
          {formik.isSubmitting && (
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          )}
          Save changes
        </button>
      </div>
    </form>
  );
}
