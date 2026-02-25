import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadRepository } from '../repository/index.js';
import { runEngine } from './engine.js';
import type { AgentConfig } from '../config/schema.js';

export interface ConversationOptions {
  apiKey: string;
  model: string;
  outputPath: string;
  mode: 'interactive' | 'agent';
  agentConfig: AgentConfig | null;
}

function findDataDir(): string {
  // When bundled by tsup, the entry is dist/index.js
  // __dirname resolves to the dist/ folder, so data is at ../data/tools
  const entryDir = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(entryDir, '..', 'data', 'tools'),           // from dist/
    join(entryDir, '..', '..', 'data', 'tools'),      // from src/conversation/
    join(process.cwd(), 'data', 'tools'),              // from project root
  ];

  for (const candidate of candidates) {
    try {
      const files = readdirSync(candidate);
      if (files.some(f => f.endsWith('.yaml'))) {
        return candidate;
      }
    } catch {
      continue;
    }
  }

  throw new Error(
    'Could not find tools data directory. Expected YAML files in data/tools/'
  );
}

export async function startConversation(options: ConversationOptions): Promise<void> {
  const dataDir = findDataDir();
  const tools = loadRepository(dataDir);

  await runEngine({
    ...options,
    tools,
    idea: options.agentConfig?.idea,
  });
}
