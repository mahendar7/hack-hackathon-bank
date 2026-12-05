import { useState, type ReactNode } from 'react';
import { useAppSelector } from '../../app/hooks';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { buttonStyles, cardStyles } from '../../components/ui/styles';
import { getCachedUser } from '../../services/jwtSession';
import { getApiErrorMessage } from '../beneficiaries/beneficiariesApi';
import { CloseIcon, PencilIcon } from '../beneficiaries/beneficiaryIcons';
import { successAlertStyles } from '../beneficiaries/beneficiaryStyles';
import { ContactDetailsForm } from './ContactDetailsForm';
import { useGetProfileQuery, useUpdateProfileMutation } from './profileApi';
import {
  formatDateOfBirth,
  formatUpdatedAt,
  getFullName,
  getInitials,
  maskAadhaar,
  maskPan,
} from './profileDisplay';
import { LockIcon, MailIcon, MapPinIcon, PhoneIcon, UserIcon } from './profileIcons';
import type { ContactFormValues } from './profileValidation';

/**
 * Login is not wired into Redux yet, so in development fall back to the first seeded
 * customer. Remove the fallback once the auth flow stores customerId.
 */
const DEV_FALLBACK_CUSTOMER_ID = import.meta.env.DEV ? 'CUST001' : undefined;

function SectionCard({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`${cardStyles} overflow-hidden`} aria-label={title}>
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          {icon}
        </span>
        <h2 className="flex-1 text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function DetailList({ items }: { items: { label: string; value: ReactNode; mono?: boolean }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
      {items.map(({ label, value, mono }) => (
        <div key={label}>
          <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
          <dd className={`mt-0.5 text-sm font-medium text-slate-900 ${mono ? 'font-mono' : ''}`}>
            {value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ProfilePage() {
  const [cachedCustomerId] = useState(() => getCachedUser()?.customerId);
  const customerId =
    useAppSelector((state) => state.auth.user?.customerId) ??
    cachedCustomerId ??
    DEV_FALLBACK_CUSTOMER_ID;

  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useGetProfileQuery(customerId ?? '', { skip: !customerId });
  const [updateProfile] = useUpdateProfileMutation();

  if (!customerId) {
    return (
      <Alert severity="warning">Unable to identify your customer profile. Please log in again.</Alert>
    );
  }

  const header = (
    <div className="mb-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="text-sm text-slate-500">Your personal and contact details.</p>
    </div>
  );

  if (isLoading) {
    return (
      <div>
        {header}
        <Spinner label="Loading profile" />
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        {header}
        <Alert severity="error">
          <div className="flex items-center justify-between gap-3">
            <span>Could not load your profile.</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-md px-2 py-1 font-semibold hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        </Alert>
      </div>
    );
  }

  if (!profile) {
    return (
      <div>
        {header}
        <Alert severity="info">
          No profile details were found for your customer ID. Please contact your branch.
        </Alert>
      </div>
    );
  }

  const handleSave = async (changes: Partial<ContactFormValues>) => {
    try {
      await updateProfile({ id: profile.id, changes }).unwrap();
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Could not update your profile. Please try again.'), {
        cause: err,
      });
    }
    setIsEditing(false);
    setSuccessMessage('Your contact details have been updated.');
  };

  const startEditing = () => {
    setSuccessMessage(null);
    setIsEditing(true);
  };

  const lastUpdated = formatUpdatedAt(profile.updatedAt);

  return (
    <div>
      {header}

      {successMessage && (
        <div role="status" className={`${successAlertStyles} mb-4 flex items-center gap-3`}>
          <span className="flex-1">{successMessage}</span>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setSuccessMessage(null)}
            className="rounded p-0.5 hover:bg-green-100"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        {/* Summary */}
        <aside className={`${cardStyles} p-5 text-center`} aria-label="Profile summary">
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-brand-600 text-2xl font-bold text-white">
            {getInitials(profile)}
          </span>
          <p className="mt-3 text-lg font-semibold">{getFullName(profile)}</p>
          <p className="text-sm text-slate-500">
            Customer ID <span className="font-mono font-medium text-slate-700">{profile.customerId}</span>
          </p>

          <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-left text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <PhoneIcon className="size-4 shrink-0 text-slate-400" />
              <span className="truncate">{profile.phone}</span>
            </li>
            <li className="flex items-center gap-2">
              <MailIcon className="size-4 shrink-0 text-slate-400" />
              <span className="truncate">{profile.email}</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0 text-slate-400" />
              <span className="truncate">
                {[profile.city, profile.state].filter(Boolean).join(', ')}
              </span>
            </li>
          </ul>

          {lastUpdated && (
            <p className="mt-4 text-xs text-slate-400">Last updated {lastUpdated}</p>
          )}
        </aside>

        <div className="space-y-4 lg:col-span-2">
          {/* Personal (KYC) details: read-only */}
          <SectionCard
            title="Personal details"
            icon={<UserIcon className="size-4" />}
            action={
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <LockIcon className="size-3.5" />
                Verified
              </span>
            }
          >
            <DetailList
              items={[
                { label: 'First name', value: profile.firstName },
                { label: 'Last name', value: profile.lastName },
                { label: 'Date of birth', value: formatDateOfBirth(profile.dateOfBirth) },
                { label: 'Gender', value: profile.gender },
                { label: 'PAN', value: maskPan(profile.panNumber), mono: true },
                { label: 'Aadhaar', value: maskAadhaar(profile.aadharNumber), mono: true },
              ]}
            />
            <p className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
              These details come from your KYC documents. To change them, please visit your branch.
            </p>
          </SectionCard>

          {/* Contact details: editable */}
          <SectionCard
            title="Contact details"
            icon={<PhoneIcon className="size-4" />}
            action={
              !isEditing && (
                <button type="button" className={buttonStyles.outline} onClick={startEditing}>
                  <PencilIcon className="size-4" />
                  Edit
                </button>
              )
            }
          >
            {isEditing ? (
              <ContactDetailsForm
                profile={profile}
                onCancel={() => setIsEditing(false)}
                onSave={handleSave}
              />
            ) : (
              <DetailList
                items={[
                  { label: 'Mobile number', value: profile.phone },
                  { label: 'Email', value: profile.email },
                  { label: 'Address', value: profile.address },
                  { label: 'City', value: profile.city },
                  { label: 'State', value: profile.state },
                  { label: 'PIN code', value: profile.zipCode },
                  { label: 'Country', value: profile.country },
                ]}
              />
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
