import { z } from "zod";

const taskPrioritySchema = z.enum(["low", "medium", "high"]);
const taskTypeSchema = z.enum([
  "product",
  "design",
  "frontend",
  "backend",
  "testing",
  "devops",
  "research",
  "other",
]);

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

export const decomposedTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  type: taskTypeSchema,
  priority: taskPrioritySchema,
  dependsOn: z.array(z.string().min(1)).optional(),
  acceptanceCriteria: z.array(z.string().min(1)).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const taskDependencySchema = z.object({
  fromTaskId: z.string().min(1),
  toTaskId: z.string().min(1),
  reason: z.string().optional(),
});

export const taskRiskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  severity: z.enum(["low", "medium", "high"]),
  mitigation: z.string().optional(),
});

export const clarifyingQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  reason: z.string().optional(),
});

export const taskDecompositionResultSchema = z.object({
  summary: z.string().min(1),
  tasks: z.array(decomposedTaskSchema).default([]),
  dependencies: z.array(taskDependencySchema).default([]),
  risks: z.array(taskRiskSchema).default([]),
  questions: z.array(clarifyingQuestionSchema).default([]),
  raw: z.unknown().optional(),
});
