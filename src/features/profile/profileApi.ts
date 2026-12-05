import { api } from '../../services/api';
import { PROFILE_CONTACT_FIELDS } from '../../types/index';
import type { Profile, ProfileContactDetails } from '../../types/index';

export interface ProfileUpdate {
  id: string;
  changes: Partial<ProfileContactDetails>;
}

/**
 * Keeps only the contact fields, so a PATCH can never change name, date of birth,
 * PAN, Aadhaar or customerId, whatever the caller passes in.
 */
export function pickContactFields(changes: Partial<Record<string, unknown>>): Partial<ProfileContactDetails> {
  const safe: Partial<ProfileContactDetails> = {};
  for (const field of PROFILE_CONTACT_FIELDS) {
    const value = changes[field];
    if (typeof value === 'string') safe[field] = value;
  }
  return safe;
}

export const profileApi = api
  // The 'Profile' tag lives here so the shared api.ts doesn't need to change.
  .enhanceEndpoints({ addTagTypes: ['Profile'] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getProfile: builder.query<Profile | null, string>({
        query: (customerId) => ({ url: '/profiles', params: { customerId } }),
        // json-server returns a list; a customer has at most one profile.
        transformResponse: (rows: Profile[], _meta, customerId) =>
          rows.find((p) => p.customerId === customerId) ?? null,
        providesTags: (result) => [{ type: 'Profile' as const, id: result?.id ?? 'MINE' }],
      }),
      updateProfile: builder.mutation<Profile, ProfileUpdate>({
        query: ({ id, changes }) => ({
          url: `/profiles/${id}`,
          method: 'PATCH',
          body: { ...pickContactFields(changes), updatedAt: new Date().toISOString() },
        }),
        invalidatesTags: (_r, _e, { id }) => [{ type: 'Profile', id }],
      }),
    }),
  });

export const { useGetProfileQuery, useUpdateProfileMutation } = profileApi;
