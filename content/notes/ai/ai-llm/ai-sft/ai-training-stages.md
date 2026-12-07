---
title: "大模型的三个阶段"
date: "2026-12-07"
category: "人工智能"
tags: [AI]
weight: 23
linkTitle: "大模型的三个阶段"
---

## 一、预训练（Pre-training）→ Base Model

<b>目标：让模型学会语言本身和世界知识，产出基座模型（Base Model）</b>

要做什么：

- 收集海量无标注语料（网页、书籍、代码、论文，TB 级），清洗、去重、过滤低质内容
- 用自监督方式训练：不给人工标签，让模型从文本自身构造监督信号
- 产出只会"续写"的模型——懂语言、有知识，但不会听指令、不会对话

核心算法：

- <b>Next Token Prediction（下一个词预测）</b>：给定上文预测下一个 token，GPT 系列的标准训练目标
- <b>MLM（Masked Language Model，掩码语言模型）</b>：随机遮住词让模型做"完形填空"，BERT 用的目标，适合理解任务不适合生成
- 损失函数：交叉熵（Cross-Entropy），衡量预测分布与真实 token 的差距
- 优化器：AdamW（Adam + 权重衰减），大模型训练的标配

关键技术：

- Transformer 架构（自注意力机制，并行处理长序列）
- Tokenization：BPE / SentencePiece，把文本切成子词单元
- 分布式训练：数据并行、张量并行、流水线并行（Megatron-LM、DeepSpeed）
- 混合精度训练（FP16/BF16）：省显存、提速
- Scaling Law：模型规模、数据量、算力与loss 的幂律关系，指导"往大里堆"的投入产出

## 二、SFT（Supervised Fine-Tuning，监督微调）→ 会听指令的模型

<b>目标：把"只会续写"的 Base Model 变成"听得懂指令、会回答"的助手</b>

要做什么：

- 构造高质量的"指令-回答"数据对（instruction tuning 数据集）
- 在预训练模型基础上用这些数据继续训练（微调），让模型学会对话格式和指令遵循
- 数据质量远比数量重要：几万条精标数据往往胜过百万条粗标数据

核心算法：

- 仍然是 Next Token Prediction + 交叉熵，只是数据换成了指令格式
- 通常只对"回答部分"计算损失（mask 掉 prompt 部分），让模型只学习怎么答

关键技术：

- <b>全量微调（Full Fine-Tuning）</b>：更新所有参数，效果好但显存开销大
- <b>参数高效微调 PEFT</b>：
  - <b>LoRA（Low-Rank Adaptation，低秩适配）</b>：冻结原参数，只训练注入的低秩矩阵，显存省一个数量级
  - <b>QLoRA</b>：4bit 量化 + LoRA，单张消费级显卡也能微调大模型
- Chat 模板（ChatML 等）：定义 system / user / assistant 的对话格式
- 常见框架：HuggingFace TRL、LLaMA-Factory

## 三、对齐（Alignment，RL 强化学习）→ 符合人类偏好的模型

<b>目标：让模型的回答更符合人类偏好——有用、诚实、无害（Helpful, Honest, Harmless）</b>

要做什么：

- SFT 之后的模型只是"模仿"了回答格式，对齐阶段要告诉它"什么样的回答更好"
- 收集人类偏好数据：同一个问题多个回答，人工标注哪个好（偏好排序）
- 用强化学习让模型向"高分回答"的方向优化

核心算法：

- <b>RLHF（Reinforcement Learning from Human Feedback，人类反馈强化学习）</b>：
  1. 先训练一个<b>奖励模型（Reward Model）</b>：输入回答，输出"人类会打多少分"
  2. 再用强化学习微调语言模型，最大化奖励模型的打分
- <b>PPO（Proximal Policy Optimization，近端策略优化）</b>：RLHF 经典算法，限制每次更新的幅度防止模型"学崩"
- <b>DPO（Direct Preference Optimization，直接偏好优化）</b>：跳过奖励模型和强化学习，直接用偏好数据对做分类式训练，更稳定、更简单，近年主流
- 变体：GRPO（DeepSeek 用）、RLAIF（用 AI 反馈替代人工标注）

关键技术：

- KL 散度约束：防止对齐后的模型偏离 SFT 模型太远、丢失原有能力
- 奖励黑客（Reward Hacking）问题：模型学会"讨好"奖励模型而不是真正变好，需要工程和算法手段抑制
- 常见框架：OpenRLHF、TRL

## 三个阶段的关系

| 阶段 | 解决的问题 | 数据形式 | 训练方式 | 产出 |
| --- | --- | --- | --- | --- |
| 预训练 | 懂语言、有知识 | 海量无标注文本 | 自监督（预测下一个词） | Base Model |
| SFT | 会听指令、会对话 | 指令-回答对 | 监督学习 | Chat Model 雏形 |
| 对齐 | 回答符合人类偏好 | 偏好排序数据 | 强化学习 / 偏好优化 | 最终助手模型 |
