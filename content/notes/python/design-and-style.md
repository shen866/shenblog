---
title: "01 · Python 设计理念与规范"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f0581729345f1f8c267dfc3"
weight: 1
---

## Python 之禅（The Zen of Python, PEP 20）

在终端运行 `import this`，输出这门语言的设计宣言。和日常写代码直接相关的几条：

- Beautiful is better than ugly. / Explicit is better than implicit. —— 语法糖存在的理由，以及糖的边界
- There should be one-- and preferably only one --obvious way to do it. —— 一个需求社区收敛出一个惯用写法，这个写法叫 <b>Pythonic</b>
- Simple is better than complex. —— 内置数据结构只有四种（list / dict / tuple / set），组合出一切

遇到风格抉择时回来看这份宣言。

## PEP 8：官方代码风格规范

不是法律，但几乎所有开源项目和 linter 默认以它为准。

| 规范 | 内容 |
| --- | --- |
| 缩进 | 4 个空格，不用 Tab。缩进是语法的一部分，不是风格 |
| 命名 | 变量/函数 `snake_case`，类 `CamelCase`，常量 `UPPER_SNAKE`，私有成员前导单下划线 `_internal` |
| 行长 | 79 字符（现代项目常放宽到 88，配合 `black` 格式化器） |
| 空行 | 顶层函数/类之间空两行，类内方法之间空一行 |

## 底层心智模型：数据模型（data model）

Python 把一切东西都建模成对象，语言行为由数据模型统一定义。切片、迭代、`in` 运算符、函数调用，本质都是调用对象上的特殊方法（`__getitem__`、`__iter__`、`__contains__` 等，双下划线开头的方法社区叫 dunder）。这是「原理层」的地基。

## 可变性是类型的属性

类型系统第一课：

- <b>不可变</b>：`str`、`tuple`、`int`、`float`、`bool`。任何「修改」操作都返回新对象，原对象不变。
- <b>可变</b>：`list`、`dict`、`set`。方法直接原地修改，多数返回 `None`（刻意设计——`a.sort()` 和 `sorted(a)` 的返回值语义绝不混淆）。

判断一段代码行为之前，先确认操作对象的类型属于哪一类。

## Pythonic 判断流程

拿到一段写法抉择，按这个顺序想：

1. <b>查内置</b>：len / sorted / enumerate / zip / in——九成需求内置协议已覆盖
2. <b>查数据结构</b>：成员判断频率高不高，要不要换 set；是映射还是序列
3. <b>写法收敛</b>：一行变换用推导式，需要复用结果用海象运算符，大批量数据用生成器
4. <b>可读性一票否决</b>：任何糖，读起来费脑子就退回显式循环——Readability counts
