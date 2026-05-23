import { describe, expect, it } from "vitest";

import {
  LLMToolkit,
  LLMToolkitConfigError,
  LLMToolkitParseError,
  LLMToolkitValidationError,
  MockRuntime,
} from "../src/index.js";

describe("LLMToolkit.decomposeTask", () => {
  it("runs the full task decomposition flow with MockRuntime", async () => {
    const toolkit = new LLMToolkit({
      runtime: new MockRuntime(),
      defaultLanguage: "en",
    });

    const result = await toolkit.decomposeTask({
      title: "Build onboarding flow",
      description: "Split product, backend, frontend, and testing work.",
      maxTasks: 5,
    });

    expect(result.summary).toContain("Build onboarding flow");
    expect(result.tasks.length).toBeGreaterThan(0);
    expect(result.dependencies[0]?.fromTaskId).toBe("task-1");
    expect(result.risks[0]?.severity).toBe("medium");
  });

  it("validates user input before calling the runtime", async () => {
    const toolkit = new LLMToolkit({ runtime: new MockRuntime() });

    await expect(
      toolkit.decomposeTask({
        title: "",
      }),
    ).rejects.toBeInstanceOf(LLMToolkitValidationError);
  });

  it("preserves parser errors from malformed runtime output", async () => {
    const toolkit = new LLMToolkit({
      runtime: {
        async run() {
          return { text: "not json" };
        },
      },
    });

    await expect(
      toolkit.decomposeTask({
        title: "Malformed response",
      }),
    ).rejects.toBeInstanceOf(LLMToolkitParseError);
  });

  it("requires a runtime or provider configuration", () => {
    expect(() => new LLMToolkit()).toThrow(LLMToolkitConfigError);
  });
});
