---
title: "07 · 迭代器协议"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f0581e7a504c80f53d83f35"
weight: 7
---

第 06 篇所有高级写法（推导式、生成器、解包、`in`）都建立在迭代器协议上。这是 Python 的「转子」，值得单独一篇。

## 两个角色：可迭代对象 vs 迭代器

先分清两个身份，很多困惑来自把它们混在一起：

- <b>可迭代对象（iterable）</b>：能产出迭代器的对象。list、str、dict、tuple、set、生成器表达式……问「能不能 `for`」就是在问「是不是可迭代对象」。
- <b>迭代器（iterator）</b>：一个有游标的消费端对象，逐个吐出元素，吐完就枯竭。它是<b>一次性</b>的。

```py
nums = [1, 2, 3]
it = iter(nums)     # list 是可迭代对象，iter() 问它要一个迭代器

next(it)            # 1
next(it)            # 2
next(it)            # 3
next(it)            # StopIteration —— 枯竭信号，for 循环听到这个就停
```

`for` 循环的完整展开：

```py
for x in nums:
    body

# 等价于：
_it = iter(nums)
while True:
    try:
        x = next(_it)
    except StopIteration:
        break
    body
```

所以 for 不是魔法，是「要迭代器 → 反复 next → 捕获枯竭」的语法糖。理解了这一层，`in` 运算符、`enumerate`、`zip`、解包的行为都能推导出来：`in` 也是拿迭代器逐个比对；解包也是逐个 next。

## 协议的本质：两个 dunder 方法

| 身份 | 实现的方法 | 含义 |
| --- | --- | --- |
| 可迭代对象 | `__iter__()` | 返回一个迭代器 |
| 迭代器 | `__iter__()`  • `__next__()` | `__next__` 返回下一个元素或抛 StopIteration |

迭代器自己也实现 `__iter__`（返回自身），这样「迭代器」自动满足「可迭代对象」，可以接着喂给 for——协议是自洽的。

自己实现一个，感受协议的形状：

```py
class CountDown:
    def __init__(self, start):
        self.n = start

    def __iter__(self):
        return self              # 自己就是迭代器

    def __next__(self):
        if self.n <= 0:
            raise StopIteration
        self.n -= 1
        return self.n + 1

for i in CountDown(3):
    print(i)                     # 3 2 1
```

实际开发中几乎不写这样的类——有更省事的生成器。

## 生成器：迭代器的语法糖

生成器函数是「会暂停的函数」。调用它拿到的不是返回值，而是一个生成器对象（属于迭代器）：

```py
def countdown(start):
    while start > 0:
        yield start          # 产出值，挂起，记住所有局部状态
        start -= 1

g = countdown(3)
next(g)      # 3 —— 执行到 yield，挂起
next(g)      # 2 —— 从挂起点恢复
next(g)      # 1
next(g)      # StopIteration，函数「返回」了

for i in countdown(3):       # 生成器是迭代器，直接进 for
    ...
```

两个关键点：

1. <b>惰性</b>：函数体在你 next 之前一行都不执行。`countdown(10**9)` 调用本身几乎零成本。
2. <b>状态驻留</b>：每次 yield 挂起时，局部变量、执行位置全部保留在生成器对象里。这就是「记住执行位置」的实现方式——生成器对象内嵌了一个帧。

`yield` 的返回值还能接收外界数据（`g.send(x)`），配合实现协程，这是异步篇的地基。

## 协议带来的「组合即所得」

内置工具都消费「可迭代」这个抽象，不关心具体类型：

```py
list("abc")          # ['a','b','c']   任何可迭代 → list
dict([(1,'a')])      # {1:'a'}        键值对序列 → dict
sum(x for x in ...)  # 生成器表达式直接喂给 sum
sorted(open("f.txt"))  # 文件对象也是可迭代（逐行）
```

文件对象、字典视图、`range`、`zip`、`enumerate`、生成器……全是迭代器。学会协议，就理解了这一大家子的共同行为：一次性、惰性、可遍历。

## 常见坑

<b>迭代器只能消费一次：</b>

```py
g = (x*x for x in range(3))
list(g)     # [0, 1, 4]
list(g)     # [] —— 已枯竭，不报错，静默给空
```

<b>迭代中修改被遍历的容器：</b>

```py
for x in nums:
    nums.remove(x)      # 跳元素，行为意外
```

要过滤就新建列表或倒序遍历，别在迭代中原地改。

## 一句话收拢

Python 的统一遍历模型：万物实现 `__iter__`，for 负责驱动 `next`，StopIteration 是终止信号。推导式、生成器、`in`、解包全是这一个模型的语法投影。
