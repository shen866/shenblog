---
title: "文本 P 分类问题实操笔记"
date: "2026-09-02"
category: "人工智能"
tags: [人工智能]
---

# 文本 P 分类问题实操笔记

## 文本 P 分类问题

样本：句子 → 标签（P 类）

#### 超参数

- 词向量维度：embedding\_dim
- 句子张量长度：max\_length
- RNN 中的隐藏层维度：hidden\_dim
- Dropout 参数：每次忽略的参数比例

#### 一、构建词表

文字到序号的映射，词表长度 vocab\_length

#### 二、准备数据 loader

样本转化为 max\_length 维数据向量 + P 维的结果向量

#### 三、模型

<b>Embedding 层：</b>

- 输入：max\_length 的向量
- 参数：vocab\_length 行，embedding\_dim 列
- 输出：直接根据索引构造 max\_length 行、embedding\_dim 列

<b>RNN/LSTM：</b>

- 输入：(max\_length, embedding\_dim)
- 中间隐藏状态：(hidden\_dim, embedding\_dim)
- 输入参数：(max\_length, hidden\_dim)
- 中间状态参数：(hidden\_dim, hidden\_dim)
- 输入 × 输入参数 → (hidden\_dim, embedding\_dim)
- 隐藏状态 × 隐藏参数 → (hidden\_dim, embedding\_dim)
- 相加还是 (hidden\_dim, embedding\_dim)
- 输出参数：(hidden\_dim, P) → (P, embedding\_dim)

\*\*归一化：\*\*BatchNorm

\*\*Dropout：\*\*torch 处理

<b>FC：</b>(P, embedding\_dim) × (P, output\_dim) →

> 待核对 · FC 行的两个张量按当前写法能否相乘？从一个 batch 的句子到每条句子的 P 个分类分数，各步张量的形状是什么？
