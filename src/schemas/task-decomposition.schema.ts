import { z } from "zod";

export const decomposeTaskInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  context: z.record(z.string(), z.unknown()).optional(),
  constraints: z.array(z.string()).optional(),
  expectedOutputLanguage: z.enum(["zh", "en"]).optional(),
  maxTasks: z.number().int().positive().optional(),
  includeRisks: z.boolean().optional(),
  includeAcceptanceCriteria: z.boolean().optional(),
  includeDependencies: z.boolean().optional(),
});

