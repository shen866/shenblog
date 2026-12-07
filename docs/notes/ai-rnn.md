---
title: "循环层"
date: "2026-08-31"
category: "人工智能"
tags: [人工智能]
---

# 循环层

# RNN
### 为什么需要RNN

CNN用固定大小的卷积核无法处理长距离依赖。

RNN的核心思想：**每一步处理当前token时将上一步的隐状态 $h_{t-1}$ 一起送入隐状态充当记忆，在序列中传递信息**
$$h_t = tanh(W\_h \cdot h_{t-1} + W\_x \cdot x_t + b)$$
tanh是一个激活函数



# LSTM 长短期记忆

梯度消失：序列很长是早起信息进过多次tanh传递后接近0，模型旺季了很早之前的内

LSTM：三个门控制信息流

遗忘门：$f_t = \sigma (W\_f \cdot [h_{t-1}, x_t] + b\_f)$
输入门：$i_t = \sigma (W\_i \cdot [h_{t-1}, x_t] + b\_i)$
输出门：$o_t = \sigma (W\_o \cdot [h_{t-1}, x_t] + b\_o)$

$\sigma$是一个激活函数

细胞状态跟新流程：
候选值：$\widetilde{c}_t = tanh(W\_c \cdot [h_{t-1}, x_t] + b)$
细胞更新：$c_t = f_t \bigodot c_{t-1} + i_t \bigodot \widetilde{c}_t$
隐状态：$h_t = o_t \bigodot tanh(c_t)$
