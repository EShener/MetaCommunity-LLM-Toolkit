import type { TaskDecompositionResult } from "../domain/decomposition.js";
import {
  LLMToolkitParseError,
  LLMToolkitValidationError,
} from "../domain/errors.js";
import { taskDecompositionResultSchema } from "../schemas/task-decomposition.schema.js";

export class ResponseParser {
  parseTaskDecomposition(text: string, raw?: unknown): TaskDecompositionResult {
    const jsonText = this.extractJson(text);
    let parsed: unknown;

    try {
      parsed = JSON.parse(jsonText);
    } catch (error) {
      throw new LLMToolkitParseError(
        `Failed to parse task decomposition JSON: ${this.formatError(error)}`,
      );
    }

    const result = taskDecompositionResultSchema.safeParse(parsed);

    if (!result.success) {
      throw new LLMToolkitValidationError(
        `Invalid task decomposition result: ${result.error.message}`,
      );
    }

    return {
      ...result.data,
      raw: raw ?? parsed,
    };
  }

  private extractJson(text: string): string {
    const trimmed = text.trim();

    if (!trimmed) {
      throw new LLMToolkitParseError("Runtime returned an empty response.");
    }

    const fencedJson = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);

    if (fencedJson?.[1]) {
      return fencedJson[1].trim();
    }

    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      return trimmed;
    }

    const start = trimmed.indexOf("{");
    const end = this.findMatchingObjectEnd(trimmed, start);

    if (start === -1 || end === -1) {
      throw new LLMToolkitParseError("No JSON object found in runtime response.");
    }

    return trimmed.slice(start, end + 1);
  }

  private findMatchingObjectEnd(text: string, start: number): number {
    if (start === -1) {
      return -1;
    }

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let index = start; index < text.length; index += 1) {
      const char = text[index];

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === "\\") {
        escaped = true;
        continue;
      }

      if (char === "\"") {
        inString = !inString;
        continue;
      }

      if (inString) {
        continue;
      }

      if (char === "{") {
        depth += 1;
      }

      if (char === "}") {
        depth -= 1;

        if (depth === 0) {
          return index;
        }
      }
    }

    return -1;
  }

  private formatError(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
