import { LLMToolkit, MockRuntime } from "../../src/index.js";

const toolkit = new LLMToolkit({
  runtime: new MockRuntime(),
  defaultLanguage: "zh",
});

const result = await toolkit.decomposeTask({
  title: "开发一个团队协作空间功能",
  description: "需要拆分产品、设计、后端、前端、测试和上线准备。",
  context: {
    productType: "SaaS 项目管理工具",
    teamRoles: ["product", "design", "backend", "frontend", "qa"],
  },
  maxTasks: 8,
});

console.log(JSON.stringify(result, null, 2));
