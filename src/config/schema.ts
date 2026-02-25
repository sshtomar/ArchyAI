import { z } from 'zod';

export const AgentConfigSchema = z.object({
  idea: z.string().optional(),
  budget: z.string().optional(),
  scale: z.enum(['hobby', 'startup', 'growth', 'enterprise']).optional(),
  preferences: z.array(z.string()).optional(),
  answers: z.record(z.string(), z.string()).optional(),
});

export type AgentConfig = z.infer<typeof AgentConfigSchema>;

export const ModelOption = z.enum(['sonnet', 'haiku', 'opus']);
export type ModelOption = z.infer<typeof ModelOption>;

export function resolveModelId(option: ModelOption): string {
  const models: Record<ModelOption, string> = {
    sonnet: 'claude-sonnet-4-20250514',
    haiku: 'claude-haiku-4-5-20251001',
    opus: 'claude-opus-4-20250514',
  };
  return models[option];
}

export interface InitOptions {
  agent?: boolean;
  idea?: string;
  config?: string;
  output: string;
  model: string;
}
