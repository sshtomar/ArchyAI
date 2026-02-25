import { z } from 'zod';
import { generateArchitectureDoc, writeDocument } from '../generator/index.js';

const StackItemSchema = z.object({
  category: z.string().describe('Category (e.g., "Auth", "Database", "Hosting")'),
  toolId: z.string().describe('The tool ID from the repository'),
  toolName: z.string().describe('Display name of the tool'),
  reasoning: z.string().describe('Why this tool was chosen'),
  estimatedMonthlyCost: z.object({
    low: z.number(),
    mid: z.number(),
    high: z.number(),
  }),
});

export const generateDocumentSchema = z.object({
  projectName: z.string().describe('Name of the project'),
  projectDescription: z.string().describe('Brief description of what the project does'),
  stack: z.array(StackItemSchema).describe('The recommended tech stack'),
  totalEstimatedMonthlyCost: z.object({
    low: z.number(),
    mid: z.number(),
    high: z.number(),
  }).describe('Total estimated monthly cost across all tools'),
  nextSteps: z.array(z.string()).describe('Ordered list of next steps to start building'),
  additionalNotes: z.string().optional().describe('Any additional architecture notes or considerations'),
});

export type GenerateDocumentInput = z.infer<typeof generateDocumentSchema>;

export function makeGenerateDocumentHandler(outputPath: string) {
  return async (input: GenerateDocumentInput): Promise<{ success: boolean; path: string; summary: string }> => {
    const markdown = generateArchitectureDoc(input);
    await writeDocument(outputPath, markdown);
    return {
      success: true,
      path: outputPath,
      summary: `ARCHITECTURE.md generated with ${input.stack.length} tools, estimated $${input.totalEstimatedMonthlyCost.low}-$${input.totalEstimatedMonthlyCost.high}/mo`,
    };
  };
}
