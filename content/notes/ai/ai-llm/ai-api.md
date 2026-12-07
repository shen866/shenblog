---
title: "API 调用"
date: "2026-12-07"
category: "人工智能"
tags: [AI]
weight: 24
linkTitle: "API 调用"
---

## 三条落地路径（能力 / 成本 / 可控性选两条）

| 路径 | 特点 | 何时用 |
| --- | --- | --- |
| 闭源 API | 零运维、按 token 付费；数据出域不可改模型 | 最快跑通，代表 DeepSeek / OpenAI / 智谱 |
| 开源权重自部署 | 私有化、可量化可改；要 GPU 与运维（vLLM） | 数据合规要求，代表 Qwen / Llama |
| 自微调 | 开源权重上做 SFT/LoRA；要标注数据和训练资源 | 最贴业务，上限受基座限制 |

## OpenAI 兼容接口是事实标准

三件套：<b>base\_url（服务地址）+ api\_key（身份凭证，放环境变量，绝不硬编码）+ model（模型名，决定能力与价格）</b>。换平台只改两行，SDK、框架、工具链全部直接复用。

| 平台 | base\_url |
| --- | --- |
| DeepSeek | [api.deepseek.com/v1](http://api.deepseek.com/v1) |
| OpenAI | [api.openai.com/v1](http://api.openai.com/v1) |
| 智谱 AI | [open.bigmodel.cn/api/paas/v4](http://open.bigmodel.cn/api/paas/v4) |
| 月之暗面 | [api.moonshot.cn/v1](http://api.moonshot.cn/v1) |
| 本地 vLLM | `http://localhost:8000/v1` |

## messages：模型没有记忆，记忆是你传进去的

- 三个角色：system（身份、规则、输出格式，比写在 user 里更稳定）、user（本轮输入）、assistant（历史回答，要一起回传，否则模型「断片」）
- 多轮对话 = 把历史一条条追加进数组，模型本身不记任何东西
- 上下文窗口 = 历史 + 新问题 + 预留输出；历史越长每次调用越贵（输入 token 重复付费），超了要截断或摘要

## 非流式 vs 流式

- 非流式：全部生成完才返回，首字延迟 = 总耗时；适合批处理、要拿完整结果再解析入库
- 流式（stream=True）：底层是 SSE 事件流，每个 `data:` 一个 JSON，`[DONE]` 结束；首字 1\~3s；开思考时先来 reasoning\_content
- <b>流式不改模型、不改价格，只改「用户什么时候看到第一个字」</b>

## 参数、计费与上下文

- 五个常用参数：temperature（0\~2）、top\_p（默认 0.9）、max\_tokens（输出上限=钱的上限）、stop、stream
- 费用 ≈ 输入 tokens × 输入价 + 输出 tokens × 输出价；输出通常贵 2\~4 倍；命中前缀缓存更便宜（usage.prompt\_cache\_hit\_tokens 即命中量）
- 省钱三招：收紧 max\_tokens、批量任务用 Batch（半价）、开发期用小模型
- <b>prompt 定「说什么」，参数只定「怎么说」；工程上先控成本、再控延迟、最后才调风格——顺序反了就是白花钱</b>

## 生产环境三层防护

四种故障：429 限流、连接超时、网络抖动、401 Key 失效。

1. <b>重试 + 退避</b>：指数退避（1s→2s→4s），治抖动与 429
2. <b>断路器</b>：连续失败 N 次 → OPEN，后续请求快速失败，不再干等超时（CLOSED → OPEN → HALF\_OPEN → CLOSED）
3. <b>多 Provider + 主动探针</b>：主备切换，后台定时探活（只探 OPEN 的，省 token），恢复后自动切回

核心矛盾：单次失败不能立刻切（可能是抖动）；持续失败必须快速切（别让用户等超时）；切走还要能自动回来。<b>能跑 demo ≠ 能落地。</b>

## thinking 与 reasoning\_content

- DeepSeek 默认开启思考（`thinking: {"type": "enabled"}`），响应里多一个 reasoning\_content 字段；思考 token 也算输出计费
- 工程三件事：默认开启会花 token 加延迟；简单任务显式关掉；reasoning 别混进 content 存库，会污染上下文
- 与 CoT 呼应：CoT 从「prompt 里写一句 step by step」变成了「模型自带的训练结果」

## 小结

API 只是最外面那层皮：文字 → tokenizer → 前向 → logits → 采样 → 流式返回 → 计费，背后就是「换 mask → 预训练 → SFT → 采样」的全套机制。
