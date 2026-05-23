export type RuntimeRunInput = {
  systemPrompt: string;
  userPrompt: string;
  metadata?: Record<string, unknown>;
};

export type RuntimeRunResult = {
  text: string;
  raw?: unknown;
};

export interface AgentRuntime {
  run(input: RuntimeRunInput): Promise<RuntimeRunResult>;
}

