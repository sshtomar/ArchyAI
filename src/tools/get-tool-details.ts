import { z } from 'zod';
import { getToolById, type ToolEntry } from '../repository/index.js';

export const getToolDetailsSchema = z.object({
  id: z.string().describe('The unique tool ID (e.g., "clerk", "supabase", "vercel")'),
});

export function makeGetToolDetailsHandler(tools: ToolEntry[]) {
  return (input: z.infer<typeof getToolDetailsSchema>) => {
    const tool = getToolById(tools, input.id);
    if (!tool) {
      return { error: `Tool not found: "${input.id}". Use search_tools to find available tools.` };
    }
    return tool;
  };
}
