import type { AgentRuntime, RuntimeRunInput, RuntimeRunResult } from "./AgentRuntime.js";

export class MockRuntime implements AgentRuntime {
  async run(input: RuntimeRunInput): Promise<RuntimeRunResult> {
    const title = this.extractTitle(input.userPrompt);

    return {
      text: JSON.stringify(
        {
          summary: `Mock decomposition plan for: ${title}`,
          tasks: [
            {
              id: "task-1",
              title: "Clarify scope and success criteria",
              description: `Confirm the expected outcome for ${title}.`,
              type: "product",
              priority: "high",
              acceptanceCriteria: [
                "The task goal, constraints, owner expectations, and acceptance criteria are documented.",
              ],
            },
            {
              id: "task-2",
              title: "Design implementation plan",
              description: "Break the confirmed scope into executable technical work.",
              type: "backend",
              priority: "medium",
              dependsOn: ["task-1"],
              acceptanceCriteria: [
                "The implementation plan lists concrete steps and validation methods.",
              ],
            },
          ],
          dependencies: [
            {
              fromTaskId: "task-1",
              toTaskId: "task-2",
              reason: "Implementation planning depends on confirmed scope.",
            },
          ],
          risks: [
            {
              id: "risk-1",
              title: "Incomplete task context",
              description: "The initial request may not include enough business constraints.",
              severity: "medium",
              mitigation: "Ask clarifying questions before committing to detailed estimates.",
            },
          ],
          questions: [
            {
              id: "question-1",
              question: "What constraints or deadline should the plan optimize for?",
              reason: "Constraints affect task priority and dependency ordering.",
            },
          ],
        },
        null,
        2,
      ),
    };
  }

  private extractTitle(userPrompt: string): string {
    try {
      const parsed = JSON.parse(userPrompt) as { title?: unknown };

      if (typeof parsed.title === "string" && parsed.title.trim()) {
        return parsed.title.trim();
      }
    } catch {
      return "Untitled task";
    }

    return "Untitled task";
  }
}
