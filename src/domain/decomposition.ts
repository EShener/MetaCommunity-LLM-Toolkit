export type DecomposeTaskInput = {
  title: string;
  description?: string;
  context?: Record<string, unknown>;
  constraints?: string[];
  expectedOutputLanguage?: "zh" | "en";
  maxTasks?: number;
  includeRisks?: boolean;
  includeAcceptanceCriteria?: boolean;
  includeDependencies?: boolean;
};

export type DecomposedTaskType =
  | "product"
  | "design"
  | "frontend"
  | "backend"
  | "testing"
  | "devops"
  | "research"
  | "other";

export type DecomposedTask = {
  id: string;
  title: string;
  description?: string;
  type: DecomposedTaskType;
  priority: "low" | "medium" | "high";
  dependsOn?: string[];
  acceptanceCriteria?: string[];
  metadata?: Record<string, unknown>;
};

export type TaskDependency = {
  fromTaskId: string;
  toTaskId: string;
  reason?: string;
};

export type TaskRisk = {
  id: string;
  title: string;
  description?: string;
  severity: "low" | "medium" | "high";
  mitigation?: string;
};

export type ClarifyingQuestion = {
  id: string;
  question: string;
  reason?: string;
};

export type TaskDecompositionResult = {
  summary: string;
  tasks: DecomposedTask[];
  dependencies: TaskDependency[];
  risks: TaskRisk[];
  questions: ClarifyingQuestion[];
  raw?: unknown;
};

