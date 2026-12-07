---
title: "语言模型"
date: "2026-09-16"
category: "人工智能"
tags: [AI]
weight: 16
linkTitle: "语言模型"
---

大语言模型发展脉络：N-gram → RNN/LSTM → BERT → LLM

## 传统语言模型 N-gram

<b>什么是语言模型</b>：对文字序列赋予概率的数学模型，建模语言中序列的合理程度，也叫成句概率。做法是统计词出现的条件概率。

### N-gram 语言模型原理

- 链式规则展开：任意序列概率可精确分解
- <b>马尔科夫假设</b>：只看前 N-1 个词（N-gram 中的 N）

### 零概率问题与平滑

训练集中未出现的词组合，其计数 C=0，导致整个句子概率为 0。

- <b>拉普拉斯平滑</b>：每个词频率 +1
- <b>Kneser-Ney 平滑</b>：基于词的多样性（根据不同上下文的次数）进行折扣重分配，效果更好

### 局限

1. 数据稀疏：N 越大组合概率指数级增长，训练集难以覆盖所有词组合，大量 N-gram 的出现概率为 0
2. 长距离依赖失效：仅记忆前 N-1 个词
3. 语义泛化弱：同义词无法共享概率
4. 存储开销巨大

## 神经网络语言模型（NNLM）

NNLM 解决方案：

- 词向量：将每个词映射到连续稠密向量空间
- 语义相近的词向量相近

## 预训练

预训练 + 微调

## BERT

双向上下文。与 GPT 的单向预测不同，BERT 使用双向预测。

BERT 为什么不适合做生成（三宗罪、causal mask 改造）见 [BERT 为什么不适合生成](/notes/ai/ai-llm/ai-bert-generation/)，本篇只记 BERT 自身的结构与预训练任务。

### 预训练任务一：Masked Language Model

随机遮盖输入序列的 15%，让模型预测原始值。

### 预训练任务二：Next Sentence Prediction

判断 B 句是否是 A 句的下一句。

### BERT 整体结构

- 输入 Token 序列：分词后的 WordPiece Token
- Embedding Layer：Token + Position + Segment
- Transformer Block × L：Self-Attention + FFN
- 输出表示向量：每个 token 对应上下文表示向量

#### Embedding 层

三种 Embedding 相加：

- Token Embedding
- Position Embedding
- Segment Embedding

#### BERT Transformer 结构

1. 输入 128 × 768
2. Q、K、V（768 × 768）：三个线性转换得到三个 128 × 768，对三个矩阵进行拆分得到 12 × 128 × 64
3. 12 个 $W_q \cdot W_k^T$ 得到 12 个 128 × 128，再进行归一化 $Softmax(Scores / \sqrt{d_k})$（对应一句话中词之间的关系）
4. 再乘 $W_V$ 得到 12 个 128 × 64，再拼接得到 128 × 768

$$
soft(\frac{Q \cdot K^t}{\sqrt{d_k}}) \cdot V
$$

#### 前馈网络（FFN）与残差连接

$$
FFN(x) = GELU(xW_1 + b_1)W_2 + b_2
$$

维度变化：L × 768 → L × 3072（GELU）→ L × 768（W2）→ 输出 L × 768
