import { describe, expect, it } from "vitest";

import { LLMToolkit, MockRuntime } from "../src/index.js";

describe("project skeleton", () => {
  it("exports the public toolkit entry", () => {
    const toolkit = new LLMToolkit({ runtime: new MockRuntime() });

    expect(toolkit).toBeInstanceOf(LLMToolkit);
  });
});
