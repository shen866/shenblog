---
title: "04 · 列表与深浅拷贝"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f0581febd4ae84f9879ed5c"
weight: 4
---

## 构造与运算

```py
a = [1, 2, 3]
len(a)          # 3
1 in a          # True

a + [4, 5]      # [1,2,3,4,5]  拼接，返回新列表
a * 2           # [1,2,3,1,2,3]  重复
```

`+` 和 `*` 在序列上的重载是一致性设计：任何序列都支持拼接与重复。

## 方法速查

| 方法 | 作用 | 返回值 |
| --- | --- | --- |
| `a.append(x)` | 尾部追加一个元素（任意类型，不展开） | None，原地改 |
| `a.extend(it)` | 尾部追加一个可迭代对象的所有元素 | None |
| `a.insert(i, x)` | 在下标 i 处插入 | None |
| `a.pop()` / `a.pop(i)` | 弹出并返回末尾 / 指定下标元素 | 被弹出的元素 |
| `a.remove(x)` | 删除<b>第一个等于 x</b> 的元素，找不到抛 ValueError | None |
| `a.index(x)` | 第一个等于 x 的下标 | 下标 |
| `a.count(x)` | 等于 x 的元素个数 | 次数 |
| `a.sort(key=..., reverse=...)` | 原地排序 | None |
| `sorted(a, key=..., reverse=...)` | 排序副本 | 新列表 |
| `a.reverse()` | 原地反转 | None |
| `a.copy()` | 浅拷贝 | 新列表 |

两个刻意的设计区分：

- <b>`append`</b><b> vs </b><b>`extend`</b>：`append([4,5])` 把列表当一个元素塞进去，得到嵌套；`extend([4,5])` 拆开逐个加入。一个「加一个」，一个「加一批」。
- <b>`sort`</b><b> vs </b><b>`sorted`</b>：「原地」和「返回新对象」拆成两个名字，看名字就知道副作用。惯例：要新列表就 `sorted(a)`，确认要原地改才 `a.sort()`。

## `key` 排序

```py
words = ["pear", "fig", "apple"]
words.sort(key=len)                          # 按长度
words.sort(key=str.lower)                    # 忽略大小写按字母序

users.sort(key=lambda u: (-u["age"], u["name"]))
# 年龄降序，同年龄姓名升序——key 返回元组，按元组逐元素比较
```

`key` 的思想：只提供「提取比较键」的逻辑，比较本身交给框架。多字段排序用元组表达优先级，负号表达降序，不需要手写比较函数。

## 深浅拷贝

```py
import copy

a = [1, [2, 3]]
b = a                # 绑定同一对象
c = a.copy()         # 浅拷贝：外层新，内层对象仍共享
c[1].append(4)       # a[1] 也变！

d = copy.deepcopy(a) # 递归拷贝，彻底独立
```

规律：拷贝的深度 = 获得的隔离层级。浅拷贝隔外层，深拷贝隔全部。深拷贝有代价（递归遍历 + 处理循环引用），默认用浅拷贝，确有必要才 `deepcopy`。

## 默认参数陷阱

```py
def f(x=[]):      # 空列表只在函数定义时建一次，所有调用共享
    x.append(1)
    return x

f()   # [1]
f()   # [1, 1]  ← 意外

def f(x=None):    # Pythonic 写法：None 哨兵 + 函数内新建
    if x is None:
        x = []
    ...
```

`is None` 顺手记下：Python 里判空/判 None 用 `is`，不用 `==`——身份比较和值比较是两个运算符（`is` / `==`），None 是单例，用 `is` 表达「就是这个对象」。
