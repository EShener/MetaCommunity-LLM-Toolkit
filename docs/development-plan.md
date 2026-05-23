# 开发计划

## 1. 计划目标

本计划只定义任务推进顺序、阶段目标和完成标准，不做时间排期。

目标是交付一个收敛后的 `v1`：

- 后端可用
- API 简洁稳定
- 输出结构可校验
- 测试和示例可运行

## 2. 开发原则

- 先收敛范围，再实现能力
- 先保证同步主链路，再考虑扩展能力
- 先保证结构可靠，再优化输出质量
- 先隔离 runtime，再决定 Pi 的深入绑定方式

## 3. 任务阶段

### 阶段 0：方案冻结

任务：

- 统一 README、PRD、技术规格书口径
- 明确 `v1` 必须项、非阻塞项、后续版本项
- 冻结核心 API
- 冻结输入输出模型
- 冻结成功标准

完成标准：

- 产品方案和技术规格不再相互冲突
- `streamDecomposeTask` 明确不属于 `v1` 必须项
- `confidence`、`estimate` 不作为 `v1` 对外必备字段

### 阶段 1：工程骨架

任务：

- 初始化 TypeScript SDK 项目结构
- 配置构建、测试、类型检查
- 配置包导出结构
- 建立基础错误类型

完成标准：

- 项目可执行 `build`
- 项目可执行 `test`
- 项目可执行 `typecheck`
- 入口导出结构清晰

### 阶段 2：领域模型与 Schema

任务：

- 定义 `DecomposeTaskInput`
- 定义 `TaskDecompositionResult`
- 定义 task / dependency / risk / question 类型
- 编写 zod schema
- 定义输入校验规则

完成标准：

- 所有核心类型有稳定定义
- schema 可单独校验输入与输出
- 缺省数组字段策略明确

### 阶段 3：解析与错误处理

任务：

- 实现 `ResponseParser`
- 支持纯 JSON、code fence JSON、带说明文本 JSON
- 定义解析错误与校验错误
- 保留原始输出用于调试

完成标准：

- 模型响应可稳定解析
- 非法结构能返回明确错误
- 解析层可单测验证

### 阶段 4：Runtime 抽象与 MockRuntime

任务：

- 定义最小 `AgentRuntime`
- 实现 `RuntimeRunInput` / `RuntimeRunResult`
- 实现 `MockRuntime`
- 固定 Mock 输出结构

完成标准：

- 在无 API Key 情况下可跑通完整链路
- Mock 输出能稳定覆盖测试与示例

### 阶段 5：核心服务实现

任务：

- 实现 prompt builder
- 实现 `TaskDecompositionService`
- 实现 `LLMToolkit`
- 打通 `decomposeTask` 主链路

完成标准：

- 从输入到输出形成完整闭环
- `decomposeTask` 可返回结构化结果
- 错误在统一边界内处理

### 阶段 6：真实 Runtime 接入

任务：

- 实现一个默认 provider runtime
- 接入至少一个真实模型 provider
- 处理配置校验与 runtime 异常
- 验证真实调用可返回合法结果

完成标准：

- 无自定义 runtime 时可走默认模型调用
- provider 配置错误有明确提示
- 真实调用结果通过 schema 校验

### 阶段 7：Pi 适配层整理

任务：

- 设计 `PiRuntimeAdapter` 最小骨架
- 评估是否能绑定真实 Pi API
- 如果暂未绑定，保留清晰错误信息
- 明确 Pi 仅为内部实现方向

完成标准：

- Pi 不影响 `v1` 主链路交付
- adapter 的边界和责任清晰

### 阶段 8：文档与示例

任务：

- 完善 README
- 补充后端使用说明
- 补充 MockRuntime 示例
- 补充基础接入示例

完成标准：

- 新接入者可按文档完成一次基本调用
- 文档明确前后端边界

### 阶段 9：测试与发布准备

任务：

- 补齐单元测试
- 补齐主链路测试
- 检查包导出和发布字段
- 整理发布前检查项

完成标准：

- 关键链路有测试覆盖
- 包结构满足 npm 发布要求
- 发布前检查清单完整

## 4. 任务优先级

优先级顺序：

1. 方案冻结
2. 工程骨架
3. 领域模型与 schema
4. 解析链路
5. MockRuntime
6. `decomposeTask`
7. 真实 runtime
8. 文档示例
9. 发布准备

## 5. V1 验收清单

- `LLMToolkit` 可实例化
- `decomposeTask` 为稳定主 API
- 输入输出类型与 schema 完整
- `ResponseParser` 可稳定处理模型文本
- `MockRuntime` 可独立运行
- 至少一个真实 runtime 可用
- 文档与示例完整
- 测试通过

## 6. 后续版本任务池

后续再做：

- `streamDecomposeTask`
- runtime 事件系统
- 多 provider 扩展
- 输出质量策略增强
- 更垂直的上下文模板
