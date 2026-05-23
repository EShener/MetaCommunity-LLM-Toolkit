import type { AgentRuntime, RuntimeRunInput, RuntimeRunResult } from "./AgentRuntime.js";
import {
  LLMToolkitConfigError,
  LLMToolkitRuntimeError,
} from "../domain/errors.js";

type OpenAIRuntimeOptions = {
  apiKey: string;
  model: string;
  baseUrl?: string;
};

type OpenAIChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
};

export class OpenAIRuntime implements AgentRuntime {
  private readonly baseUrl: string;

  constructor(private readonly options: OpenAIRuntimeOptions) {
    if (!options.apiKey) {
      throw new LLMToolkitConfigError("OpenAIRuntime requires an apiKey.");
    }

    if (!options.model) {
      throw new LLMToolkitConfigError("OpenAIRuntime requires a model.");
    }

    this.baseUrl = (options.baseUrl ?? "https://api.openai.com/v1").replace(/\/$/, "");
  }

  async run(input: RuntimeRunInput): Promise<RuntimeRunResult> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.options.model,
        messages: [
          {
            role: "system",
            content: input.systemPrompt,
          },
          {
            role: "user",
            content: input.userPrompt,
          },
        ],
        temperature: 0.2,
        response_format: {
          type: "json_object",
        },
      }),
    });

    if (!response.ok) {
      const body = await response.text();

      throw new LLMToolkitRuntimeError(
        `OpenAI-compatible runtime request failed with ${response.status}: ${body}`,
      );
    }

    const data = (await response.json()) as OpenAIChatCompletionResponse;
    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      throw new LLMToolkitRuntimeError(
        "OpenAI-compatible runtime returned an empty message content.",
      );
    }

    return {
      text,
      raw: data,
    };
  }
}
