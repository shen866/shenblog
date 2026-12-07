---
title: "Adam优化器"
date: "2026-08-25"
category: "人工智能"
tags: [AI]
weight: 10
linkTitle: "Adam优化器"
---

梯度方向一致 → 加速

梯度方向震荡 → 阻尼

1. 计算梯度：当前参数处的损失梯度

$$
g_t = \Delta L(\theta_{t-1})
$$

2. 更新一阶矩（动量，对梯度做指数移动平均）

$$
m_t = \beta_1 \cdot m_{t-1} + (1 - \beta_1) \cdot g_t
$$

3. 更新二阶矩（梯度平方）

$$
v_t = \beta_2 \cdot v_{t-1} + (1 - \beta_2) \cdot g_t^2
$$

4. 偏差修正

$$
m_t' = m_t / (1 - \beta_1^t)
$$

$$
v_t' = v_t / (1 - \beta_1^t)
$$

5. 参数更新

$$
\theta_t = \theta_{t-1} - \eta \cdot (m_t / (\sqrt{v_t} + \epsilon))
$$

## PyTorch 实现

```py
import torch
import torch.nn as nn

model = nn.Linear(10, 1)

# 创建优化器
optimizer = torch.optim.Adam(
    model.parameters(),
    lr=1e-3, # 学习率 η
    betas=(0.9, 0.999), # 控制动量和二阶矩
    eps=1e-8, # 防止除零
    weight_decay=1e-4 # L2 正则化，防过拟合
)

# 训练步骤
optimizer.zero_grad() # 梯度清零
loss.backward() # 反向传播（计算梯度）
optimizer.step() # 更新参数
```
