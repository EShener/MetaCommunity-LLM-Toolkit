export class LLMToolkitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LLMToolkitError";
  }
}

export class LLMToolkitConfigError extends LLMToolkitError {
  constructor(message: string) {
    super(message);
    this.name = "LLMToolkitConfigError";
  }
}

export class LLMToolkitRuntimeError extends LLMToolkitError {
  constructor(message: string) {
    super(message);
    this.name = "LLMToolkitRuntimeError";
  }
}

export class LLMToolkitParseError extends LLMToolkitError {
  constructor(message: string) {
    super(message);
    this.name = "LLMToolkitParseError";
  }
}

export class LLMToolkitValidationError extends LLMToolkitError {
  constructor(message: string) {
    super(message);
    this.name = "LLMToolkitValidationError";
  }
}

