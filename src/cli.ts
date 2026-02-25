import { Command } from 'commander';
import * as clack from '@clack/prompts';
import { printBanner } from './ui/banner.js';
import { getApiKey, AgentConfigSchema, type InitOptions, type AgentConfig } from './config/index.js';
import { startConversation } from './conversation/index.js';

function parseAgentConfig(opts: InitOptions): AgentConfig {
  let config: AgentConfig = {};

  if (opts.config) {
    const parsed = JSON.parse(opts.config);
    const result = AgentConfigSchema.parse(parsed);
    config = result;
  }

  if (opts.idea) {
    config.idea = opts.idea;
  }

  return config;
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString('utf-8').trim();
}

function fail(message: string, isAgent: boolean): never {
  if (isAgent) {
    process.stderr.write(JSON.stringify({ error: message }) + '\n');
  } else {
    clack.log.error(message);
    clack.outro('Setup incomplete');
  }
  process.exit(1);
}

async function initAction(opts: InitOptions): Promise<void> {
  const isAgent = opts.agent ?? false;

  if (!isAgent) {
    printBanner();
    clack.intro('Let\'s architect your project');
  }

  // Validate API key early
  let apiKey: string;
  try {
    apiKey = getApiKey();
  } catch (err) {
    fail((err as Error).message, isAgent);
  }

  // Parse agent config or null for interactive
  let agentConfig: AgentConfig | null = null;
  if (isAgent) {
    try {
      if (!process.stdin.isTTY && !opts.config && !opts.idea) {
        const stdin = await readStdin();
        if (stdin) {
          const parsed = JSON.parse(stdin);
          agentConfig = AgentConfigSchema.parse(parsed);
        }
      } else {
        agentConfig = parseAgentConfig(opts);
      }
    } catch (err) {
      fail(`Invalid config: ${(err as Error).message}`, true);
    }

    if (!agentConfig?.idea) {
      fail('Agent mode requires an idea. Use --idea or include "idea" in config.', true);
    }
  }

  try {
    await startConversation({
      apiKey,
      model: opts.model,
      outputPath: opts.output,
      mode: isAgent ? 'agent' : 'interactive',
      agentConfig,
    });
  } catch (err) {
    fail((err as Error).message, isAgent);
  }

  if (!isAgent) {
    clack.outro('Done! Check your ARCHITECTURE.md');
  }
}

const program = new Command();

program
  .name('archy')
  .description('CLI architecture advisor for indie hackers')
  .version('0.1.0');

program
  .command('init')
  .description('Start an architecture conversation')
  .option('--agent', 'Run in agent mode (no interactive prompts)')
  .option('--idea <idea>', 'Project idea (agent mode)')
  .option('--config <json>', 'JSON config with pre-filled answers (agent mode)')
  .option('--output <path>', 'Output path for ARCHITECTURE.md', './ARCHITECTURE.md')
  .option('--model <model>', 'Claude model to use', 'sonnet')
  .action(initAction);

// Default action: show help
program.action(() => {
  program.help();
});

export function run(argv: string[]) {
  program.parseAsync(argv);
}
