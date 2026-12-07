import { z } from 'zod';

/** Estados propuestos para las donaciones. */
export const DonationStatus = z.enum([
  'pending',
  'confirmed',
  'failed',
  'test',
]);

export type DonationStatus = z.infer<typeof DonationStatus>;

/** Representación de una donación almacenada en PostgreSQL. */
export type Donation = {
  id: string;
  campaignId: string;
  donorUserId: string | null;
  donorName: string | null;
  donorEmail: string | null;
  amount: string;
  currencyCode: string;
  status: DonationStatus;
  paymentReference: string | null;
  isAnonymous: boolean;
  createdAt: string;
  updatedAt: string;
};