import type { AgentRuntime, RuntimeRunInput, RuntimeRunResult } from "./AgentRuntime.js";

export class MockRuntime implements AgentRuntime {
  async run(_input: RuntimeRunInput): Promise<RuntimeRunResult> {
    return {
      text: JSON.stringify(
        {
          summary: "Mock runtime output placeholder.",
          tasks: [],
          dependencies: [],
          risks: [],
          questions: [],
        },
        null,
        2,
      ),
    };
  }
}

