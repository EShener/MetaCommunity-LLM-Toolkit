# LLM-Toolkit 技术规格书

## 1. 技术目标

LLM-Toolkit 实现为一个 TypeScript package，运行在 Node.js 后端环境。

`v1` 技术目标：

- 单包 SDK
- TypeScript 编写
- 支持 ESM / CJS 输出
- 生成类型声明
- 使用 `pnpm` 管理依赖与脚本
- 可发布到 npm
- 提供稳定任务拆分 API
- 内部支持 runtime 抽象
- 不向业务层暴露 Pi 类型

## 2. V1 技术范围

`v1` 必须包含：

- `LLMToolkit`
- `decomposeTask`
- domain types
- zod schema
- `ResponseParser`
- `AgentRuntime` 最小接口
- `MockRuntime`
- 基础 provider runtime 或等价默认 runtime
- README / docs / examples / tests

`v1` 不强制包含：

- `streamDecomposeTask`
- runtime 事件系统
- tool 级事件
- Pi 深度事件适配

## 3. 技术选型

### 3.1 语言

```txt
TypeScript
```

### 3.2 运行环境

```txt
Node.js 20+
```

### 3.3 构建工具

```txt
tsup
```

### 3.4 测试工具

```txt
vitest
```

### 3.5 Schema 校验

```txt
zod
```

## 4. 建议目录结构

```txt
src/
  index.ts
  toolkit/
    LLMToolkit.ts
  domain/
    decomposition.ts
    task.ts
    config.ts
    errors.ts
  schemas/
    task-decomposition.schema.ts
  prompts/
    task-decomposition.prompt.ts
  runtime/
    AgentRuntime.ts
    MockRuntime.ts
    ProviderRuntime.ts
  runtime-pi/
    PiRuntimeAdapter.ts
  services/
    TaskDecompositionService.ts
    ResponseParser.ts
  utils/
    ids.ts

examples/
  basic-node/
    index.ts

tests/
  response-parser.test.ts
  task-decomposition.test.ts
```

## 5. 核心架构

```txt
Business Backend
  ↓
LLMToolkit
  ↓
TaskDecompositionService
  ↓
AgentRuntime
  ↓
MockRuntime / ProviderRuntime / PiRuntimeAdapter
  ↓
LLM Provider
```

分层原则：

- 公共 API 层只暴露业务能力
- domain 层定义任务拆分模型
- service 层负责 prompt、调用、解析、校验
- runtime 层只解决模型调用
- Pi adapter 只作为内部适配层

## 6. 公共 API

### 6.1 `LLMToolkit`

```ts
class LLMToolkit {
  constructor(config: LLMToolkitConfig);

  decomposeTask(input: DecomposeTaskInput): Promise<TaskDecompositionResult>;
}
```

`streamDecomposeTask` 暂不列为 `v1` 稳定 API。

### 6.2 `LLMToolkitConfig`

```ts
type LLMToolkitConfig = {
  runtime?: AgentRuntime;
  provider?: "openai";
  model?: string;
  apiKey?: string;
  baseUrl?: string;
  defaultLanguage?: "zh" | "en";
  debug?: boolean;
};
```

规则：

- 如果传入 `runtime`，优先使用自定义 runtime
- 如果未传入 `runtime`，尝试使用默认 provider runtime
- Pi 不是公共配置心智的一部分

## 7. 业务类型规格

### 7.1 `DecomposeTaskInput`

```ts
type DecomposeTaskInput = {
  title: string;
  description?: string;
  context?: Record<string, unknown>;
  constraints?: string[];
  expectedOutputLanguage?: "zh" | "en";
  maxTasks?: number;
  includeRisks?: boolean;
  includeAcceptanceCriteria?: boolean;
  includeDependencies?: boolean;
};
```

说明：

- `title` 必填
- `context` 保持开放结构
- `maxTasks` 优先于 `maxDepth`

### 7.2 `DecomposedTask`

```ts
type DecomposedTask = {
  id: string;
  title: string;
  description?: string;
  type:
    | "product"
    | "design"
    | "frontend"
    | "backend"
    | "testing"
    | "devops"
    | "research"
    | "other";
  priority: "low" | "medium" | "high";
  dependsOn?: string[];
  acceptanceCriteria?: string[];
  metadata?: Record<string, unknown>;
};
```

### 7.3 `TaskDependency`

```ts
type TaskDependency = {
  fromTaskId: string;
  toTaskId: string;
  reason?: string;
};
```

### 7.4 `TaskRisk`

```ts
type TaskRisk = {
  id: string;
  title: string;
  description?: string;
  severity: "low" | "medium" | "high";
  mitigation?: string;
};
```

### 7.5 `ClarifyingQuestion`

```ts
type ClarifyingQuestion = {
  id: string;
  question: string;
  reason?: string;
};
```

### 7.6 `TaskDecompositionResult`

```ts
type TaskDecompositionResult = {
  summary: string;
  tasks: DecomposedTask[];
  dependencies: TaskDependency[];
  risks: TaskRisk[];
  questions: ClarifyingQuestion[];
  raw?: unknown;
};
```

`v1` 不强制暴露 `confidence`、`estimate`。

## 8. Runtime 抽象

`v1` runtime 只保留最小接口：

```ts
interface AgentRuntime {
  run(input: RuntimeRunInput): Promise<RuntimeRunResult>;
}
```

```ts
type RuntimeRunInput = {
  systemPrompt: string;
  userPrompt: string;
  metadata?: Record<string, unknown>;
};
```

```ts
type RuntimeRunResult = {
  text: string;
  raw?: unknown;
};
```

设计原则：

- 为任务拆分服务，不为通用 Agent 编排服务
- 不预先设计 tool 事件系统
- 不把 Pi 内部事件模型提升为公共抽象

## 9. PiRuntimeAdapter

PiRuntimeAdapter 作为内部适配点保留，但不是 `v1` 阻塞项。

要求：

- 不向外暴露 Pi 类型
- Pi 只存在于内部 adapter
- 如果 Pi API 未最终确定，可先提供骨架
- 骨架实现必须给出明确错误信息

## 10. MockRuntime

### 10.1 目标

提供稳定、可预测的本地运行能力。

### 10.2 行为

`run()` 返回稳定 JSON 字符串，结果至少包含：

- `summary`
- `tasks`
- `dependencies`
- `risks`
- `questions`

### 10.3 用途

- 单元测试
- 示例
- CI
- 无 API Key 调试

## 11. Prompt 规格

`v1` 先维护一个核心任务拆分 prompt。

要求模型：

- 理解业务任务
- 拆分为可执行子任务
- 标注类型和优先级
- 分析依赖关系
- 识别风险
- 生成验收标准
- 生成澄清问题
- 输出严格 JSON
- 不输出 Markdown

多阶段 refinement prompt 不作为 `v1` 必须项。

## 12. ResponseParser

需要支持：

- 纯 JSON 字符串
- Markdown code fence 中的 JSON
- 带前后说明文本时尽量提取 JSON

解析后用 zod 校验，失败时抛出明确错误。

## 13. 错误类型

建议保留：

- `LLMToolkitError`
- `LLMToolkitConfigError`
- `LLMToolkitRuntimeError`
- `LLMToolkitParseError`
- `LLMToolkitValidationError`

## 14. Service 流程

### 14.1 `decomposeTask`

```txt
1. 接收 DecomposeTaskInput
2. 校验 input
3. 构建 systemPrompt
4. 构建 userPrompt
5. 调用 runtime.run
6. 获取 text
7. 解析 JSON
8. schema 校验
9. 返回 TaskDecompositionResult
```

## 15. Schema 规格

使用 zod 定义：

- `decomposeTaskInputSchema`
- `decomposedTaskSchema`
- `taskDependencySchema`
- `taskRiskSchema`
- `clarifyingQuestionSchema`
- `taskDecompositionResultSchema`

关键校验：

- `title` 必填
- `priority` 枚举合法
- `severity` 枚举合法
- `tasks` 必须为数组
- `dependencies` 必须为数组
- `risks` 必须为数组
- `questions` 必须为数组

## 16. 测试规格

### 16.1 `ResponseParser`

至少覆盖：

- 解析纯 JSON
- 解析 code fence JSON
- 非法 JSON 抛错
- schema 不合法抛错

### 16.2 `decomposeTask`

至少覆盖：

- 使用 `MockRuntime` 调用
- 最小输入可返回结果
- `tasks` 非空
- 输出结构合法

### 16.3 可选集成测试

- provider runtime 基础调用
- 配置错误处理

## 17. 文档与示例

README / docs 需要明确：

- 这是后端 SDK
- 前端不要直接运行
- 业务方只面向任务拆分 API

示例至少包含：

- basic node usage
- MockRuntime usage

## 18. 后续演进

后续版本再考虑：

- `streamDecomposeTask`
- runtime event 抽象
- 多 provider 标准化
- 更强的任务质量策略
