---
title: "LSTM 长短期记忆"
date: "2026-12-07"
category: "人工智能"
tags: [AI]
weight: 9
linkTitle: "LSTM 长短期记忆"
---

梯度消失：序列很长时，早期信息经过多次 tanh 传递后接近 0，模型忘记了很早之前的内容

LSTM：三个门控制信息流

- 遗忘门：$f_t = \sigma(W_f \cdot [h_{t-1}, x_t] + b_f)$
- 输入门：$i_t = \sigma(W_i \cdot [h_{t-1}, x_t] + b_i)$
- 输出门：$o_t = \sigma(W_o \cdot [h_{t-1}, x_t] + b_o)$

$\sigma$ 是一个激活函数

细胞状态更新流程：

- 候选值：$\widetilde{c}_t = tanh(W_c \cdot [h_{t-1}, x_t] + b)$
- 细胞更新：$c_t = f_t \bigodot c_{t-1} + i_t \bigodot \widetilde{c}_t$
- 隐状态：$h_t = o_t \bigodot tanh(c_t)$
