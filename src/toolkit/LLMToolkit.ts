import type { LLMToolkitConfig } from "../domain/config.js";
import type {
  DecomposeTaskInput,
  TaskDecompositionResult,
} from "../domain/decomposition.js";
import { LLMToolkitConfigError } from "../domain/errors.js";
import type { AgentRuntime } from "../runtime/AgentRuntime.js";
import { OpenAIRuntime } from "../runtime/OpenAIRuntime.js";
import { TaskDecompositionService } from "../services/TaskDecompositionService.js";

export class LLMToolkit {
  private readonly runtime: AgentRuntime;
  private readonly taskDecompositionService: TaskDecompositionService;

  constructor(private readonly config: LLMToolkitConfig = {}) {
    this.runtime = this.createRuntime(config);
    this.taskDecompositionService = new TaskDecompositionService({
      runtime: this.runtime,
      defaultLanguage: config.defaultLanguage,
    });
  }

  getConfig(): LLMToolkitConfig {
    return this.config;
  }

  async decomposeTask(
    input: DecomposeTaskInput,
  ): Promise<TaskDecompositionResult> {
    return this.taskDecompositionService.decomposeTask(input);
  }

  private createRuntime(config: LLMToolkitConfig): AgentRuntime {
    if (config.runtime) {
      return config.runtime;
    }

    if (config.provider === "openai") {
      return new OpenAIRuntime({
        apiKey: config.apiKey ?? "",
        model: config.model ?? "",
        baseUrl: config.baseUrl,
      });
    }

    throw new LLMToolkitConfigError(
      "LLMToolkit requires either a custom runtime or provider configuration.",
    );
  }
}
