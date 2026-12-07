---
title: "三种架构范式"
date: "2026-12-07"
category: "人工智能"
tags: [AI]
weight: 20
linkTitle: "三种架构范式"
---

## 三种范式对比

|  | Encoder-only | Decoder-only | Encoder-Decoder |
| --- | --- | --- | --- |
| mask | 全可见（双向） | 下三角（因果） | 编码双向 + 解码因果 |
| 训练目标 | MLM 完形填空 | next-token 预测 | span 去噪 / seq2seq |
| 代表 | BERT / RoBERTa | GPT / Llama / Qwen | T5 / BART / Whisper |
| 擅长 | 分类 · NER · 检索 | 对话 · 续写 · 代码 | 翻译 · 摘要 · ASR |
| 短板 | 不能生成 | 单向理解偏弱 | 结构重、成本高 |

三种范式 = 三种 mask 组合 + 要不要 cross-attention；差别不在「谁更先进」，在「任务要不要生成」。

## 选型：先看任务，再看数据条件

- 输出标签 / 分数 / 实体 → <b>Encoder-only + 微调</b>（快、便宜、可私有化）
- 严格对齐的转换（翻译、ASR、TTS）→ <b>Encoder-Decoder</b>
- 任意文本 → 文本 → <b>Decoder-only</b>（API 或开源权重 + SFT）

数据条件再收敛一次：没数据调 API / 私有数据 + LoRA / 极低延迟自部署。

## 为什么通用助手赛道是 Decoder-only 赢

1. 训练信号最密（每个 token 都是监督）
2. 一个目标统一所有任务
3. ICL 随规模涌现
4. 工程最省（一套推理栈）

但翻译 / ASR / 向量检索 / 低延迟分类，Encoder-Decoder 与 Encoder-only 依然是更合适的选择。
