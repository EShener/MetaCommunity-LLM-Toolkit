import { describe, expect, it } from "vitest";

import { LLMToolkitParseError, ResponseParser } from "../src/index.js";

describe("ResponseParser", () => {
  it("parses fenced JSON responses", () => {
    const parser = new ResponseParser();

    const result = parser.parseTaskDecomposition(`
Here is the plan:

\`\`\`json
{
  "summary": "Plan",
  "tasks": [],
  "dependencies": [],
  "risks": [],
  "questions": []
}
\`\`\`
`);

    expect(result.summary).toBe("Plan");
    expect(result.tasks).toEqual([]);
  });

  it("extracts the first balanced JSON object from explanatory text", () => {
    const parser = new ResponseParser();

    const result = parser.parseTaskDecomposition(`
Model output:
{
  "summary": "Balanced { braces } inside string",
  "tasks": [],
  "dependencies": [],
  "risks": [],
  "questions": []
}
Trailing notes.
`);

    expect(result.summary).toBe("Balanced { braces } inside string");
  });

  it("throws a parse error when no JSON object exists", () => {
    const parser = new ResponseParser();

    expect(() => parser.parseTaskDecomposition("not json")).toThrow(
      LLMToolkitParseError,
    );
  });
});
