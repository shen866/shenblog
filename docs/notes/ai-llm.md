---
title: "大语言模型"
date: "2026-09-25"
category: "人工智能"
tags: [人工智能]
---

# 大语言模型


BERT不适合做生成式任务。
1. 预训练目标不匹配，MLM做的是完形填空，给定双向上下文
2. 注意力是双向的
3. 输出长度固定。

让模型能够生成

预训练目标换成next-token
禁止每个token看到未来的词
生成时可以一个一个输出

Attention回顾
$$

soft(\frac{Q \cdot K^t}{\sqrt{d_k}}) \cdot V

$$

全可见：BERT，理解任务
下三角：GPT、llama,自回归
前缀双向+后缀因果：T5、GLM，条件生成
