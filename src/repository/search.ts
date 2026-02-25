import type { ToolEntry } from './schema.js';

export interface SearchFilters {
  category?: string;
  tags?: string[];
  maxComplexity?: 'easy' | 'medium' | 'hard';
  pricingModel?: string;
  maxMonthlyCost?: number;
  query?: string;
}

const COMPLEXITY_ORDER = { easy: 1, medium: 2, hard: 3 } as const;

export function searchTools(tools: ToolEntry[], filters: SearchFilters): ToolEntry[] {
  let results = tools;

  if (filters.category) {
    const cat = filters.category.toLowerCase();
    results = results.filter(t => t.category.toLowerCase() === cat);
  }

  if (filters.tags && filters.tags.length > 0) {
    const filterTags = filters.tags.map(t => t.toLowerCase());
    results = results.filter(t =>
      filterTags.some(ft => t.tags.some(tt => tt.toLowerCase().includes(ft)))
    );
  }

  if (filters.maxComplexity) {
    const maxLevel = COMPLEXITY_ORDER[filters.maxComplexity];
    results = results.filter(t => COMPLEXITY_ORDER[t.complexity] <= maxLevel);
  }

  if (filters.pricingModel) {
    const model = filters.pricingModel.toLowerCase();
    results = results.filter(t => t.pricing.model.toLowerCase() === model);
  }

  if (filters.maxMonthlyCost !== undefined) {
    results = results.filter(t => t.pricing.estimatedMonthlyCost.low <= filters.maxMonthlyCost!);
  }

  if (filters.query) {
    const q = filters.query.toLowerCase();
    results = results.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.tagline.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some(tag => tag.toLowerCase().includes(q)) ||
      t.bestFor.some(bf => bf.toLowerCase().includes(q))
    );
  }

  return results;
}

export function getToolById(tools: ToolEntry[], id: string): ToolEntry | undefined {
  return tools.find(t => t.id === id);
}

export function getCategories(tools: ToolEntry[]): string[] {
  return [...new Set(tools.map(t => t.category))].sort();
}
