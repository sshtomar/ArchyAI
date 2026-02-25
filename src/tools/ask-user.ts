import { z } from 'zod';
import * as clack from '@clack/prompts';
import type { AgentConfig } from '../config/schema.js';

export const askUserSchema = z.object({
  question: z.string().describe('The question to ask the user'),
  options: z.array(z.object({
    value: z.string(),
    label: z.string(),
  })).optional().describe('If provided, show a select prompt instead of free text'),
});

export type AskUserInput = z.infer<typeof askUserSchema>;

export function makeAskUserHandler(mode: 'interactive' | 'agent', agentConfig: AgentConfig | null) {
  return async (input: AskUserInput): Promise<string> => {
    if (mode === 'agent') {
      return resolveAgentAnswer(input, agentConfig);
    }

    // Interactive mode: show Clack prompt
    if (input.options && input.options.length > 0) {
      const result = await clack.select({
        message: input.question,
        options: input.options.map(o => ({ value: o.value, label: o.label })),
      });
      if (clack.isCancel(result)) {
        clack.cancel('Cancelled');
        process.exit(0);
      }
      return result as string;
    }

    const result = await clack.text({
      message: input.question,
      placeholder: 'Type your answer...',
    });
    if (clack.isCancel(result)) {
      clack.cancel('Cancelled');
      process.exit(0);
    }
    return result;
  };
}

function resolveAgentAnswer(input: AskUserInput, config: AgentConfig | null): string {
  if (!config) return inferDefault(input);

  // Check pre-filled answers by matching question keywords
  if (config.answers) {
    for (const [key, value] of Object.entries(config.answers)) {
      if (input.question.toLowerCase().includes(key.toLowerCase())) {
        return value;
      }
    }
  }

  // Map known config fields to question patterns
  const q = input.question.toLowerCase();

  if ((q.includes('idea') || q.includes('project') || q.includes('building') || q.includes('describe')) && config.idea) {
    return config.idea;
  }
  if ((q.includes('budget') || q.includes('cost') || q.includes('spend')) && config.budget) {
    return config.budget;
  }
  if ((q.includes('scale') || q.includes('size') || q.includes('stage')) && config.scale) {
    return config.scale;
  }
  if ((q.includes('preference') || q.includes('technologies') || q.includes('framework')) && config.preferences) {
    return config.preferences.join(', ');
  }

  return inferDefault(input);
}

function inferDefault(input: AskUserInput): string {
  // If there are options, pick the first one
  if (input.options && input.options.length > 0) {
    return input.options[0].value;
  }
  return 'No preference, use your best judgment';
}
