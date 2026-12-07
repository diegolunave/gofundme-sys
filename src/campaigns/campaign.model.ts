import { z } from 'zod';

export const CampaignStatus = z.enum([
  'draft',
  'pending_review',
  'published',
  'paused',
  'completed',
  'rejected',
]);

const positiveId = z.string().regex(/^[1-9]\d*$/, 'ID no válido');

export const CampaignInput = z.object({
  creatorId: positiveId,
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1),
  goalAmount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'El monto debe tener máximo dos decimales')
    .refine((value) => Number(value) > 0, 'El monto debe ser mayor que cero'),
  currencyCode: z.string().regex(/^[A-Z]{3}$/, 'Código de moneda no válido'),
  status: CampaignStatus.default('draft'),
  coverImageUrl: z.string().trim().url().nullable().optional(),
  categoryIds: z.array(positiveId).default([]),
});

export type CampaignStatus = z.infer<typeof CampaignStatus>;
export type CampaignInput = z.infer<typeof CampaignInput>;

export type CampaignCategory = {
  id: string;
  name: string;
  slug: string;
};

export type Campaign = {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  goalAmount: string;
  currencyCode: string;
  status: CampaignStatus;
  coverImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  categories: CampaignCategory[];
};