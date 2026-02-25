import { theme } from './theme.js';

export function formatTable(rows: [string, string][]): string {
  const maxKey = Math.max(...rows.map(([k]) => k.length));
  return rows
    .map(([key, value]) => `  ${theme.bold(key.padEnd(maxKey))}  ${value}`)
    .join('\n');
}

export function formatCost(low: number, mid: number, high: number): string {
  if (low === 0 && mid === 0 && high === 0) return theme.success('Free');
  const parts: string[] = [];
  if (low === 0) parts.push(theme.success('$0'));
  else parts.push(`$${low}`);
  parts.push(`$${mid}`);
  parts.push(`$${high}`);
  return parts.join(' / ');
}
