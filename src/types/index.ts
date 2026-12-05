export interface User {
  id: string;
  customerId?: string;
  name: string;
  email?: string;
  role: "customer" | "admin";
}

export interface Account {
  id: string;
  accountNumber: string;
  accountType: string;
  balance: number;
  currency: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: "credit" | "debit";
  amount: number;
  description: string;
  timestamp: string;
}

/**
 * Router state for opening the transfer page with a beneficiary pre-selected:
 * navigate('/app/transfer', { state }). Read it with useLocation().state.
 * Kept out of the URL so IDs don't end up in history, logs or Referer headers.
 */
export interface TransferNavigationState {
  beneficiaryId: string;
}

export const BENEFICIARY_RELATIONSHIPS = [
  "Family",
  "Friend",
  "Colleague",
  "Business",
  "Other",
] as const;

export type BeneficiaryRelationship =
  (typeof BENEFICIARY_RELATIONSHIPS)[number];

export interface Beneficiary {
  id: string;
  customerId: string;
  name: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  relationship: BeneficiaryRelationship;
  createdAt: string;
  updatedAt?: string;
}
