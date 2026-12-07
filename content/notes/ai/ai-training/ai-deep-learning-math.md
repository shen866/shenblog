---
title: "深度学习数学基础"
date: "2026-08-25"
category: "人工智能"
tags: [AI]
weight: 4
linkTitle: "深度学习数学基础"
---

标量：单独的数

向量：有序的数值列表，有大小有方向

```py
import numpy as np

# 标量
temp = 36.5

# 向量
v = np.array([3,4])

print(v) # [3, 4]
print(v.shape) # (2,)

# 向量长度
print(np.linalg.norm(v)) # 5.0
```

内积（点积）：对应位置相乘再相加，结果是一个标量

向量的模相乘再乘以<b>向量夹角的余弦值</b>

向量夹角的余弦值可以衡量两个向量方向的相似程度

```py
import numpy as np
a = np.array([1,2,3])
b = np.array([4,5,6])

result = np.dot(a, b)
# 1*4+2*5+3*6 = 32
print(result) # 32
```

矩阵：数的二维排列

向量是列为一的矩阵

## 矩阵乘法

\$$(m \times n)(n \times p) = (m \times p)$$

$C[i][j]$ = A 的第 i 行与 B 的第 j 列做内积

## 函数与导数

- 导数：函数在某点的斜率
- 偏导数：对多变量函数，对某一方向求导
- 梯度：将所有偏导数组合成向量就是梯度
