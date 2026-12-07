---
title: "大语言模型"
date: "2026-09-25"
category: "人工智能"
tags: [AI]
weight: 17
linkTitle: "大语言模型"
---

<b>同一个 Transformer，只换一张 L×L 的可见性表格（mask），就能从理解模型走到生成模型。</b>

[语言模型怎么做文本生成](/notes/ai/ai-llm/ai-generation/)

[BERT 为什么不适合生成](/notes/ai/ai-llm/ai-bert-generation/)

[三种架构范式](/notes/ai/ai-llm/ai-architectures/)

[大模型的规模与效果](/notes/ai/ai-llm/ai-scaling/)

[SFT：从续写器到问答助手](/notes/ai/ai-llm/ai-sft/)

[API 调用](/notes/ai/ai-llm/ai-api/)

## 总结：八条要点速查

1. <b>BERT 不能生成</b>：目标、mask、长度三处都不匹配
2. <b>一个矩阵定任务</b>：全可见 = 理解，下三角 = 生成
3. <b>训练并行、推理串行</b>：teacher forcing 与 KV cache
4. <b>生成 = 受约束抽样</b>：T / top-k / top-p 三件套
5. <b>三范式各有主场</b>：通用助手这条赛道 decoder-only 赢
6. <b>规模可预测、能力有阈值</b>：Scaling Law + 涌现
7. <b>知识 vs 形式</b>：预训练给知识，SFT 给形式，对齐给偏好
8. <b>API 三件套</b>：base\_url / key / model + 重试与故障转移

<b>结构几乎不变，变的是「mask、数据、loss 落在哪、参数怎么采样」。</b>
