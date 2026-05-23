import type { LLMToolkitConfig } from "../domain/config.js";
import type {
  DecomposeTaskInput,
  TaskDecompositionResult,
} from "../domain/decomposition.js";

export class LLMToolkit {
  constructor(private readonly config: LLMToolkitConfig = {}) {}

  getConfig(): LLMToolkitConfig {
    return this.config;
  }

  async decomposeTask(
    _input: DecomposeTaskInput,
  ): Promise<TaskDecompositionResult> {
    throw new Error("LLMToolkit.decomposeTask is not implemented yet.");
  }
}

