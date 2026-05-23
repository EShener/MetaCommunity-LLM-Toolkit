import type { DecomposeTaskInput, TaskDecompositionResult } from "../domain/decomposition.js";
import {
  LLMToolkitParseError,
  LLMToolkitRuntimeError,
  LLMToolkitValidationError,
} from "../domain/errors.js";
import {
  buildTaskDecompositionSystemPrompt,
  buildTaskDecompositionUserPrompt,
} from "../prompts/task-decomposition.prompt.js";
import type { AgentRuntime } from "../runtime/AgentRuntime.js";
import { decomposeTaskInputSchema } from "../schemas/task-decomposition.schema.js";
import { ResponseParser } from "./ResponseParser.js";

type TaskDecompositionServiceOptions = {
  runtime: AgentRuntime;
  defaultLanguage?: "zh" | "en";
  parser?: ResponseParser;
};

export class TaskDecompositionService {
  private readonly parser: ResponseParser;

  constructor(private readonly options: TaskDecompositionServiceOptions) {
    this.parser = options.parser ?? new ResponseParser();
  }

  async decomposeTask(input: DecomposeTaskInput): Promise<TaskDecompositionResult> {
    const parsedInput = decomposeTaskInputSchema.safeParse(input);

    if (!parsedInput.success) {
      throw new LLMToolkitValidationError(
        `Invalid task decomposition input: ${parsedInput.error.message}`,
      );
    }

    const language =
      parsedInput.data.expectedOutputLanguage ??
      this.options.defaultLanguage ??
      "zh";

    try {
      const runtimeResult = await this.options.runtime.run({
        systemPrompt: buildTaskDecompositionSystemPrompt(language),
        userPrompt: buildTaskDecompositionUserPrompt(parsedInput.data),
        metadata: {
          feature: "task-decomposition",
          title: parsedInput.data.title,
          expectedOutputLanguage: language,
        },
      });

      return this.parser.parseTaskDecomposition(runtimeResult.text, runtimeResult.raw);
    } catch (error) {
      if (
        error instanceof LLMToolkitParseError ||
        error instanceof LLMToolkitRuntimeError ||
        error instanceof LLMToolkitValidationError
      ) {
        throw error;
      }

      throw new LLMToolkitRuntimeError(this.formatError(error));
    }
  }

  private formatError(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
