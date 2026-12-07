---
title: "Embedding"
date: "2026-08-26"
category: "人工智能"
tags: [AI]
weight: 12
linkTitle: "Embedding"
---

<b>问题：把文本转换成数字</b>

One-Hot 编码是一种朴素方案，有多少字就多少维，会造成维度爆炸，向量极稀疏，且无语义表达

<b>Embedding：将每个词映射为固定维度的稠密实数向量。低维稠密、语义相似词距离近（可学习）</b>

---

### Embedding 矩阵结构

Embedding 本质是一张查找表

每个词对应一个向量
