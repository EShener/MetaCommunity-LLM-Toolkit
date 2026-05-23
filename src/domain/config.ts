import type { AgentRuntime } from "../runtime/AgentRuntime.js";

export type LLMToolkitConfig = {
  runtime?: AgentRuntime;
  provider?: "openai";
  model?: string;
  apiKey?: string;
  baseUrl?: string;
  defaultLanguage?: "zh" | "en";
  debug?: boolean;
};

