import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { ToolFileSchema, type ToolEntry } from './schema.js';

export function loadRepository(dataDir: string): ToolEntry[] {
  const tools: ToolEntry[] = [];
  const files = readdirSync(dataDir).filter(f => f.endsWith('.yaml') || f.endsWith('.yml'));

  if (files.length === 0) {
    throw new Error(`No YAML files found in ${dataDir}`);
  }

  for (const file of files) {
    const filePath = join(dataDir, file);
    const raw = readFileSync(filePath, 'utf-8');
    const parsed = parseYaml(raw);
    const validated = ToolFileSchema.parse(parsed);
    tools.push(...validated);
  }

  // Check for duplicate IDs
  const ids = new Set<string>();
  for (const tool of tools) {
    if (ids.has(tool.id)) {
      throw new Error(`Duplicate tool ID: ${tool.id}`);
    }
    ids.add(tool.id);
  }

  return tools;
}
