---
title: "05 · 四种内置数据结构"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f058185912fccfd420707ba"
weight: 5
---

| 结构 | 可变 | 键/序 | 典型用途 |
| --- | --- | --- | --- |
| `list` | 是 | 有序，按下标 | 有序集合的默认选择 |
| `tuple` | 否 | 有序，按下标 | 定长记录；作 dict 的 key（list 不可哈希，不能当 key） |
| `dict` | 是 | 按键，3.7+ 保插入序 | 映射的默认选择，Python 的数据组织主角 |
| `set` | 是 | 无序、去重、元素须可哈希 | 去重、成员判断（`in` 是 O(1)）、集合运算 |

## dict

```py
user = {"name": "hs", "age": 28}
user["name"]           # 访问；键不存在抛 KeyError
user.get("email")      # 不存在返回 None
user.get("email", "-") # 给默认值
user.items()           # 键值对视图，遍历时用
```

## set 运算

```py
a = {1, 2, 3}
b = {2, 3, 4}
a & b    # {2, 3} 交集
a | b    # {1, 2, 3, 4} 并集
a - b    # {1} 差集
```

## tuple 与可哈希性

tuple 不可变，因此可哈希，能当 dict 的 key 或放进 set；list 可变、不可哈希，不行。「可哈希 ≈ 不可变（递归地）」是判断数据结构能否做键的规则。

## 选型依据：`in` 的代价

list 的 `in` 是 O(n) 逐个比对，set/dict 的 `in` 是 O(1) 哈希查找。高频成员判断，先转 set：

```py
if name in set(names):   # names 很长且多次判断时
    ...
```
