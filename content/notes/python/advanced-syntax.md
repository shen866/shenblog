---
title: "06 · 高级写法"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f0581e0bc2dddf114d98918"
weight: 6
---

## 推导式（comprehension）

把「循环 + 收集」折叠成一行声明式写法，Python 的招牌语法：

```py
# 列表推导：[表达式 for 变量 in 可迭代 if 条件]
squares = [x * x for x in range(10) if x % 2 == 0]

# 多循环拍平
pairs = [(i, j) for i in range(3) for j in range(3) if i != j]

# 字典推导、集合推导同样存在
name_len = {name: len(name) for name in ["aa", "bbb"]}
unique_lens = {len(name) for name in ["aa", "bbb", "cc"]}
```

阅读顺序和循环执行顺序完全一致：先 `for` 后 `if` 后表达式。

适用边界：表达式保持简单。一旦需要多行逻辑或双重条件，退回普通 `for` 循环——可读性优先（之禅第一条）。

## 解包（unpacking）

```py
a, b = b, a                # 交换：右边先打包成 tuple 再解包

first, *rest = [1, 2, 3, 4]   # first=1, rest=[2,3,4]
*head, last = [1, 2, 3]       # head=[1,2], last=3

x, y = (3, 4)              # 函数返回多值就是这个协议
k1, k2 = {"x": 1, "y": 2}  # 字典解包按键
```

星号 `*` 收集剩余元素成 list，位置灵活（开头、中间、结尾都行）。

## enumerate / zip：遍历的标准搭档

```py
for i, ch in enumerate("abc"):
    ...               # (0,'a') (1,'b') (2,'c')，同时拿到下标和元素

names = ["a", "b"]
scores = [90, 80]
for name, score in zip(names, scores):
    ...               # 按位配对；长度不同时以短的为准
```

`enumerate` 和 `zip` 解开了初学者的两个惯性：不要手写计数器，不要按下标取第二个列表的元素。

## 海象运算符 `:=`（3.8+）

在表达式内部完成赋值，把「计算一次 + 复用结果」合在一处：

```py
if (n := len(data)) > 10:
    print(n)          # n 在 if 体内可用

while (line := input()) != "quit":
    process(line)
```

使用边界：只为<b>消除重复求值</b>而用，不为炫技。Readability counts 管着它。

## 生成器表达式：推导式的惰性版

```py
sum(x * x for x in range(10**8))
```

去掉方括号，逐项产生值，全程不落地整个序列。处理大数据流的默认选择：能惰性就不物化。

## `*args` / `**kwargs`：参数收集与转发

```py
def f(*args, **kwargs):
    # args 是 tuple，收集多余的位置参数
    # kwargs 是 dict，收集多余的关键字参数
    ...

f(1, 2, x=3, y=4)
```

包装函数、装饰器里经常见到 `f(*args, **kwargs)` 原样转发。配套形参语法：

```py
def g(a, b, /, c, *, d):
    # / 左侧：只能位置传参；* 右侧：只能关键字传参
    ...
```

显式声明参数的传入方式，是 "Explicit is better than implicit" 在函数签名上的落地。

## 待下钻：迭代器协议

本篇所有高级写法都建立在<b>迭代器协议</b>上：`for` 循环底层在调什么、`in` 怎么工作、生成器为什么能「记住」执行位置。这是原理层的下一个下钻点。
