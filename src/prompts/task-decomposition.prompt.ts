import type { DecomposeTaskInput } from "../domain/decomposition.js";

const OUTPUT_CONTRACT = `Return only valid JSON matching this shape:
{
  "summary": "short task plan summary",
  "tasks": [
    {
      "id": "task-1",
      "title": "task title",
      "description": "optional details",
      "type": "product|design|frontend|backend|testing|devops|research|other",
      "priority": "low|medium|high",
      "dependsOn": ["task-0"],
      "acceptanceCriteria": ["observable completion criterion"]
    }
  ],
  "dependencies": [
    {
      "fromTaskId": "task-1",
      "toTaskId": "task-2",
      "reason": "why task-2 depends on task-1"
    }
  ],
  "risks": [
    {
      "id": "risk-1",
      "title": "risk title",
      "description": "optional risk details",
      "severity": "low|medium|high",
      "mitigation": "optional mitigation"
    }
  ],
  "questions": [
    {
      "id": "question-1",
      "question": "clarifying question",
      "reason": "why the answer matters"
    }
  ]
}`;

export function buildTaskDecompositionSystemPrompt(language: "zh" | "en"): string {
  const languageInstruction =
    language === "zh"
      ? "Write all human-readable content in Simplified Chinese."
      : "Write all human-readable content in English.";

  return [
    "You are a senior technical project planner.",
    "Decompose high-level product or engineering work into executable backend-friendly tasks.",
    "Prefer concrete, verifiable tasks over vague suggestions.",
    "When information is missing, still produce a reasonable first plan and add clarifying questions.",
    languageInstruction,
    OUTPUT_CONTRACT,
  ].join("\n\n");
}

export function buildTaskDecompositionUserPrompt(input: DecomposeTaskInput): string {
  return JSON.stringify(
    {
      title: input.title,
      description: input.description ?? "",
      context: input.context ?? {},
      constraints: input.constraints ?? [],
      maxTasks: input.maxTasks ?? 8,
      includeRisks: input.includeRisks ?? true,
      includeAcceptanceCriteria: input.includeAcceptanceCriteria ?? true,
      includeDependencies: input.includeDependencies ?? true,
    },
    null,
    2,
  );
}
