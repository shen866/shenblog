---
title: "RNN"
date: "2026-08-31"
category: "人工智能"
tags: [AI]
weight: 8
linkTitle: "RNN"
---

### 为什么需要 RNN

CNN 用固定大小的卷积核无法处理长距离依赖。

RNN 的核心思想：<b>每一步处理当前 token 时将上一步的隐状态 </b><b>$h_{t-1}$</b><b> 一起送入，隐状态充当记忆，在序列中传递信息</b>

$$
h_t = tanh(W_h \cdot h_{t-1} + W_x \cdot x_t + b)
$$

tanh 是一个激活函数
