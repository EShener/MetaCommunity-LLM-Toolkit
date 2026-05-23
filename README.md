# LLM-Toolkit

LLM-Toolkit 是一个面向“任务拆分”场景的后端 AI Core SDK。

它的目标不是成为通用 Agent Framework，而是把复杂任务拆分为稳定、可消费的结构化执行计划，供后端业务系统直接集成。

## 当前定位

`v1` 只聚焦一个核心能力：

```txt
复杂任务
  ↓
任务拆分
  ↓
结构化执行计划
```

核心稳定 API 为：

```ts
toolkit.decomposeTask(input)
```

输出结果面向业务后端，包含：

- 子任务
- 依赖关系
- 风险
- 验收标准
- 澄清问题

以下能力不作为 `v1` 必须项，也不进入当前基础骨架：

- `streamDecomposeTask`
- 通用 Agent 事件系统
- 多 Agent 能力
- Pi 深度绑定

## V1 边界

- 不做通用 Agent Framework
- 不做前端 SDK
- 不暴露底层 Pi API
- 不直接写入业务数据库
- 不直接创建业务系统任务
- 不做多 Agent 协作平台

## 工具链

- 包管理器：`pnpm`
- 打包构建：`tsup`
- 测试：`vitest`

## 运行边界

- 这是后端 SDK，不是前端 SDK
- 这是任务拆分 SDK，不是通用 Agent Framework
- Pi 只作为内部 runtime 方向存在，不暴露给业务方

不要在浏览器前端直接运行这个 SDK。

推荐运行位置：

- Node.js Server
- Next.js API Route
- Express / NestJS
- Serverless Function

## 基础用法

### 使用 MockRuntime 本地跑通

无 API Key、本地测试或 CI 环境中可以直接使用 `MockRuntime`：

```ts
import { LLMToolkit, MockRuntime } from "llm-toolkit";

const toolkit = new LLMToolkit({
  runtime: new MockRuntime(),
  defaultLanguage: "zh",
});

const result = await toolkit.decomposeTask({
  title: "开发用户 onboarding 功能",
  description: "需要拆分设计、前端、后端、测试、上线任务",
  context: {
    productType: "SaaS 项目管理工具",
    teamRoles: ["frontend", "backend", "design"],
    deadline: "两周内",
  },
});
```

### 使用 OpenAI-compatible Runtime

未传入 `runtime` 时，当前版本支持用 `provider: "openai"` 创建默认 OpenAI-compatible runtime：

```ts
import { LLMToolkit } from "llm-toolkit";

const toolkit = new LLMToolkit({
  provider: "openai",
  model: "gpt-4.1",
  apiKey: process.env.OPENAI_API_KEY,
});

const result = await toolkit.decomposeTask({
  title: "开发用户 onboarding 功能",
  description: "需要拆分设计、前端、后端、测试、上线任务",
  context: {
    productType: "SaaS 项目管理工具",
    teamRoles: ["frontend", "backend", "design"],
    deadline: "两周内",
  },
});
```

如果使用兼容 OpenAI Chat Completions 的服务，可以传入 `baseUrl`：

```ts
const toolkit = new LLMToolkit({
  provider: "openai",
  model: "your-model",
  apiKey: process.env.OPENAI_API_KEY,
  baseUrl: "https://your-provider.example/v1",
});
```

## 已实现主链路

当前基础架构已打通：

- `LLMToolkit.decomposeTask(input)`
- 输入 zod 校验
- 任务拆分 prompt builder
- `AgentRuntime` 抽象
- `MockRuntime`
- OpenAI-compatible runtime
- `ResponseParser`
- 输出 zod schema 校验
- 统一错误类型
- Vitest 主链路测试

## 推荐输入结构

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

推荐业务上下文字段：

- `productType`
- `teamRoles`
- `deadline`
- `platform`
- `techStack`
- `existingDesignSystem`

## 输出结构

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

## MockRuntime

`v1` 必须提供 `MockRuntime`，用于：

- 单元测试
- 示例代码
- 无 API Key 环境调试
- CI 稳定运行

## 文档入口

- [PRD](./docs/PRD.md)
- [技术规格书](./docs/tech_book.md)
- [开发计划](./docs/development-plan.md)
