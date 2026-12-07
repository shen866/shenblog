---
title: "语言模型"
date: "2026-09-16"
category: "人工智能"
tags: [人工智能]
---

# 语言模型


大语言模型发展脉络
N-gram -- RNN/LSTM -- BERT -- LLM

## 传统语言模型 N-gram


语言模型：对文字序列赋予概率的数学模型

建模语言中序列的合理程度，也叫成句概率。

统计词出现的条件概率


### N-gram语言模型原理

- 链式规则展开

任意序列概率可精确分解

- 马尔科夫假设

只看钱N-1个词（N-gram中的N）

  

> 零概率问题-> 拉普拉斯平滑（每个词频率+1）

  

### 局限

1. 数据稀疏

- N越大组合概率指数级增长

- 训练集难以覆盖所有词组合

- 大量N-gram的出现概率为0

2. 长距离依赖失效

- 仅记忆前N-1个词

3. 语义泛化弱

- 同义词无法共享概率

4. 存储开销巨大

- 存储开销大

  
  

## 神经网络语言模型（NNLM）

  

NNLM解决方案：

- 词向量：将每个词映射到连续稠密向量空间

- 语义相近的词向量相近

  

## 预训练

  

预训练 + 微调

  

## BERT

  

双向上下文

  

预训练任务一：masked language model

随机遮盖输入序列的15%，让模型预测原始值

GPT使用单向预测

BERT使用双向预测

  

预训练任务二：Next Sentence Prediction

判断B句是否是A句的下一句

  

### BERT整体结构

  

输入Token序列：分词后的WordPiece Token

Embedding Layer：Token + Position + Segment

Transformer Block * L：Self-Attention + FFN

输出表示向量：每个token对应上下文表示向量

  

#### Embedding层

三种Embedding相加
- Token Embedding
- Position Embedding
- Segment Embedding
#### BERT Transformer结构

0. 输入 128 * 768

1. Q、K、V（768 * 768）：三个线性转换得到三个 128 * 768,对三个矩阵进行拆分得到12 * 128 * 64

2. 12个 W_q * W_k的转置 得到 12个 128 * 128，再进行归一化 $Softmax(Scores / \sqrt{d_k})$ （对应一句话中词之间的关系）

3. 再乘W_V 得到12 个 128 * 64，再拼接得到 128 * 768
$$

soft(\frac{Q \cdot K^t}{\sqrt{d_k}}) \cdot V

$$
#### 前馈网络（FFN）与残差连接

$$

FFN(x) = GELU(xW_1 + b_1)W_2 + b_2

$$
维度变化：

L * 768 -> L * 3072(GELU) -> L * 768(W2) -> 输出 L * 768
