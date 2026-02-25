import Anthropic from '@anthropic-ai/sdk';
import { betaZodTool } from '@anthropic-ai/sdk/helpers/beta/zod';
import * as clack from '@clack/prompts';
import type { ToolEntry } from '../repository/index.js';
import type { AgentConfig } from '../config/schema.js';
import { resolveModelId, type ModelOption } from '../config/schema.js';
import { buildSystemPrompt } from './system-prompt.js';
import {
  searchToolsSchema,
  makeSearchToolsHandler,
  getToolDetailsSchema,
  makeGetToolDetailsHandler,
  askUserSchema,
  makeAskUserHandler,
  generateDocumentSchema,
  makeGenerateDocumentHandler,
} from '../tools/index.js';

export interface EngineOptions {
  apiKey: string;
  model: string;
  outputPath: string;
  mode: 'interactive' | 'agent';
  agentConfig: AgentConfig | null;
  tools: ToolEntry[];
  idea?: string;
}

export async function runEngine(options: EngineOptions): Promise<void> {
  const { apiKey, model, outputPath, mode, agentConfig, tools } = options;

  const client = new Anthropic({ apiKey });
  const modelId = resolveModelId(model as ModelOption);
  const systemPrompt = buildSystemPrompt(tools, mode);

  const searchHandler = makeSearchToolsHandler(tools);
  const detailsHandler = makeGetToolDetailsHandler(tools);
  const askUserHandler = makeAskUserHandler(mode, agentConfig);
  const generateHandler = makeGenerateDocumentHandler(outputPath);

  const idea = agentConfig?.idea ?? options.idea ?? '';
  const userMessage = idea
    ? `I want to build: ${idea}. Help me choose the right tech stack.`
    : 'Help me architect a new project. Start by asking about my idea.';

  const runner = client.beta.messages.toolRunner({
    model: modelId,
    max_tokens: 4096,
    stream: true,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
    tools: [
      betaZodTool({
        name: 'search_tools',
        inputSchema: searchToolsSchema,
        description: 'Search the tools repository by category, tags, pricing, or free-text query. Returns summaries of matching tools.',
        run: (input) => JSON.stringify(searchHandler(input)),
      }),
      betaZodTool({
        name: 'get_tool_details',
        inputSchema: getToolDetailsSchema,
        description: 'Get full details for a specific tool by its ID. Includes pricing tiers, when to use, limitations, and alternatives.',
        run: (input) => JSON.stringify(detailsHandler(input)),
      }),
      betaZodTool({
        name: 'ask_user',
        inputSchema: askUserSchema,
        description: 'Ask the user a question. In interactive mode, shows a terminal prompt. In agent mode, reads from pre-filled config.',
        run: async (input) => await askUserHandler(input),
      }),
      betaZodTool({
        name: 'generate_architecture_document',
        inputSchema: generateDocumentSchema,
        description: 'Generate the final ARCHITECTURE.md document with the recommended stack, cost estimates, and next steps. Call this when you have a complete stack recommendation confirmed by the user.',
        run: async (input) => JSON.stringify(await generateHandler(input)),
      }),
    ],
  });

  if (mode === 'interactive') {
    let spinner: ReturnType<typeof clack.spinner> | null = null;

    for await (const event of runner) {
      // event is a BetaMessageStream (since stream: true)
      for await (const streamEvent of event) {
        if (streamEvent.type === 'content_block_start' && streamEvent.content_block.type === 'tool_use') {
          if (!spinner) {
            spinner = clack.spinner();
          }
          spinner.start('Thinking...');
        }

        if (streamEvent.type === 'content_block_delta' && streamEvent.delta.type === 'text_delta') {
          if (spinner) {
            spinner.stop('');
            spinner = null;
          }
          process.stdout.write(streamEvent.delta.text);
        }

        if (streamEvent.type === 'message_stop') {
          if (spinner) {
            spinner.stop('');
            spinner = null;
          }
          // Add newline after assistant text blocks
          process.stdout.write('\n\n');
        }
      }
    }
  } else {
    // Agent mode: run silently, collect final message
    const finalMessage = await runner.runUntilDone();
    // Extract text from final message for JSON output
    const textBlocks = finalMessage.content.filter(b => b.type === 'text');
    const text = textBlocks.map(b => 'text' in b ? b.text : '').join('');
    const output = {
      success: true,
      outputPath,
      summary: text,
    };
    process.stdout.write(JSON.stringify(output, null, 2) + '\n');
  }
}
