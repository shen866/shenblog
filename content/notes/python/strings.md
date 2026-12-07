---
title: "03 · 字符串"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f0581779c1af4f391b7e790"
weight: 3
---

## 字面量

```py
s1 = 'abc'
s2 = "abc"      # 单双引号完全等价；社区惯例：字符串里含哪种引号就用另一种包裹
s3 = '''多行
文本'''          # 三引号字符串，可跨行
```

字符串是不可变类型：任何「修改」方法都返回新对象。

## f-string：格式化的现行标准（3.6+）

```py
name = "world"
f"hello {name}"            # 花括号内放任意表达式
f"{3.14159:.2f}"           # '3.14'，冒号后接格式说明
f"{1000000:,}"             # '1,000,000'，千分位
f"{0.85:.0%}"              # '85%'，百分比
f"{user!r}"                # !r 调用 repr()，调试输出用
```

格式化规范自成一套小语言（`[填充][对齐][宽度][,][.精度][类型]`），官方文档 Format Specification Mini-Language 一页就够。

## 常用方法

| 方法 | 作用 | 注意 |
| --- | --- | --- |
| `s.startswith(t)` / `s.endswith(t)` | 前缀/后缀判断 | 也接受元组：`s.startswith(("http://", "https://"))` |
| `s.split(sep)` | 按分隔符切分，返回 list | 不带参数 `s.split()` 按任意空白切并丢弃空段，处理文本输入的默认选择 |
| `s.join(iterable)` | 拼接 | 「用 s 当胶水」：`",".join(["a","b"])` → `'a,b'` |
| `s.strip()` / `lstrip()` / `rstrip()` | 去两端空白（或指定字符集） | `strip("abc")` 去掉的是<b>字符集合</b>里的任意字符，不是子串 |
| `s.replace(old, new)` | 替换 | 默认替换全部出现位置 |
| `s.find(t)` / `s.index(t)` | 找子串位置 | find 找不到返回 -1，index 抛 ValueError——选型即风格 |
| `s.upper()` / `s.lower()` | 大小写 | Unicode 感知 |
| `s.isdigit()` / `s.isalpha()` 等 | 字符类别判断 | 一组方法，`help(str)` 看全表 |

`help(str)` 值得养成习惯——任何内置类型都可以这么看完整方法列表。
