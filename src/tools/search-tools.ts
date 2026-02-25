import { z } from 'zod';
import { searchTools, getCategories, type ToolEntry } from '../repository/index.js';

export const searchToolsSchema = z.object({
  category: z.string().optional().describe('Filter by category (e.g., "auth", "database", "hosting", "payments", "monitoring")'),
  tags: z.array(z.string()).optional().describe('Filter by tags (e.g., ["react", "next.js"])'),
  maxComplexity: z.enum(['easy', 'medium', 'hard']).optional().describe('Maximum complexity level'),
  pricingModel: z.enum(['free', 'freemium', 'paid', 'open-source', 'usage-based']).optional().describe('Filter by pricing model'),
  maxMonthlyCost: z.number().optional().describe('Maximum estimated monthly cost (lowest tier)'),
  query: z.string().optional().describe('Free-text search across name, description, tags, bestFor'),
});

export function makeSearchToolsHandler(tools: ToolEntry[]) {
  return (input: z.infer<typeof searchToolsSchema>) => {
    const results = searchTools(tools, input);
    const categories = getCategories(tools);

    if (results.length === 0) {
      return {
        results: [],
        totalTools: tools.length,
        availableCategories: categories,
        message: 'No tools matched your filters. Try broadening your search.',
      };
    }

    return {
      results: results.map(t => ({
        id: t.id,
        name: t.name,
        tagline: t.tagline,
        category: t.category,
        complexity: t.complexity,
        pricingModel: t.pricing.model,
        estimatedCost: t.pricing.estimatedMonthlyCost,
        bestFor: t.bestFor,
      })),
      totalMatches: results.length,
      availableCategories: categories,
    };
  };
}
