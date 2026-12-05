import { z } from 'zod';

export const accountSchema = z.object({
  id: z.string(),
  accountNumber: z.string(),
  customerId: z.string(),
  accountType: z.string(),
  balance: z.number(),
  currency: z.string(),
  status: z.enum(['active', 'inactive']),
  createdAt: z.iso.datetime(),
});

export const accountsSchema = z.array(accountSchema);

export const transactionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  type: z.enum(['credit', 'debit']),
  amount: z.number(),
  description: z.string(),
  timestamp: z.iso.datetime(),
});

export const transactionsSchema = z.array(transactionSchema);

// Only the name fields are kept; zod drops the rest of the profile.
export const profilesSchema = z.array(
  z.object({ firstName: z.string(), lastName: z.string() }),
);

/** Date search form. Dates are YYYY-MM-DD, or empty when not filled in. */
export const dateSearchSchema = z
  .object({ from: z.string(), to: z.string() })
  .refine(({ from, to }) => from !== '' || to !== '', {
    path: ['from'],
    message: 'Choose at least one date',
  })
  .refine(({ from, to }) => from === '' || to === '' || from <= to, {
    path: ['to'],
    message: 'Must be on or after From date',
  });

export type Account = z.infer<typeof accountSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type DateSearch = z.infer<typeof dateSearchSchema>;
