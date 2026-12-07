---
title: "深度学习组件"
date: "2026-12-07"
category: "人工智能"
tags: [AI]
weight: 5
linkTitle: "深度学习组件"
---

深度学习中的常用组件与训练技巧。

### 归一化层

防止数字过大

[BatchNorm 和 LayerNorm](/notes/ai/ai-training/ai-components/ai-normalization/)

### 卷积层

> 卷积：通过两个函数生成第三个函数

两大核心思想：<br />1. 局部感受野：每次只看输入的一个小窗口（卷积核）<br />2. 权重共享：同一个卷积核在整个序列上滑动，参数量不随输入变大

[CNN](/notes/ai/ai-training/ai-components/ai-cnn/)

### 循环层

[RNN](/notes/ai/ai-training/ai-components/ai-rnn/)

[LSTM 长短期记忆](/notes/ai/ai-training/ai-components/ai-lstm/)

### Adam优化器

[Adam优化器](/notes/ai/ai-training/ai-components/ai-adam/)

### Dropout

训练时让一部分神经元沉默，强迫网络不能依赖特定神经元

[Dropout](/notes/ai/ai-training/ai-components/ai-dropout/)

### Embedding

[Embedding](/notes/ai/ai-training/ai-components/ai-embedding/)

### Transformer

[Transformer](/notes/ai/ai-training/ai-components/ai-transformer/)
