import { z } from 'zod';

const PricingTierSchema = z.object({
  name: z.string(),
  price: z.string(),
  limits: z.string().optional(),
});

const PricingSchema = z.object({
  model: z.enum(['free', 'freemium', 'paid', 'open-source', 'usage-based']),
  tiers: z.array(PricingTierSchema).optional(),
  estimatedMonthlyCost: z.object({
    low: z.number(),
    mid: z.number(),
    high: z.number(),
  }),
});

export const ToolEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  logoUrl: z.string().optional(),
  websiteUrl: z.string(),
  docsUrl: z.string().optional(),
  category: z.string(),
  tags: z.array(z.string()),
  pricing: PricingSchema,
  whenToUse: z.array(z.string()),
  whenNotToUse: z.array(z.string()),
  bestFor: z.array(z.string()),
  limitations: z.array(z.string()),
  alternatives: z.array(z.string()),
  complexity: z.enum(['easy', 'medium', 'hard']),
  maturity: z.enum(['emerging', 'growing', 'established', 'legacy']),
  openSource: z.boolean(),
  selfHostable: z.boolean(),
});

export type ToolEntry = z.infer<typeof ToolEntrySchema>;

export const ToolFileSchema = z.array(ToolEntrySchema);
