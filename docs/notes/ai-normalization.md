---
title: "BatchNorm 和 LayerNorm"
date: "2026-08-31"
category: "人工智能"
tags: [人工智能]
---

# BatchNorm 和 LayerNorm

### BatchNorm

在Batch方向归一化

在 <b>batch 维度</b>上统计均值/方差——同一个通道的所有样本（以及空间位置）共享一组统计量。样本之间<b>不独立</b>。

### LayerNorm

在特征方向归一化

在 <b>特征维度</b>上统计均值/方差——每个样本（在 Transformer 里是每个 token）各自算自己的统计量。样本之间<b>完全独立</b>。

> 待核对 · 从批方差到仿射变换，每一步的公式是什么？哪些量由当前批次计算，哪些量随训练更新？
