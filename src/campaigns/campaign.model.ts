import { z } from 'zod';

/** Estados propuestos para las campañas. */
export const CampaignStatus = z.enum([
  'draft',
  'pending_review',
  'published',
  'paused',
  'completed',
  'rejected',
]);

export type CampaignStatus = z.infer<typeof CampaignStatus>;

/** Representación de una campaña almacenada en PostgreSQL. */
export type Campaign = {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  goalAmount: string;
  currencyCode: string;
  category: string;
  status: CampaignStatus;
  coverImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};