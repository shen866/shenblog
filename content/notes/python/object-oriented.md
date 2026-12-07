---
title: "09 · 面向对象"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f0581dd82f7e42c82ff5306"
weight: 9
---

## Python 的对象观

先立三个观念：

1. <b>一切皆对象</b>。int、函数、类本身都是对象，可以塞进 list、传给函数、运行时创建
2. <b>对象是命名空间的打包</b>：属性（数据）+ 方法（函数），谁的属性谁的方法一目了然
3. <b>协议优先于继承</b>：语言能力由 dunder 方法定义（`len()` 调 `__len__`，`in` 调 `__contains__`，`for` 调 `__iter__`）。一个类实现了某组协议，它就「是」那个东西——不需要声明实现了什么接口，这叫鸭子类型

## 类的基础骨架

```py
class Dog:
    kind = "canine"                 # 类属性：全体实例共享

    def __init__(self, name, age):  # 初始化方法：创建实例后自动调用
        self.name = name            # 实例属性
        self.age = age

    def bark(self):                 # 实例方法：第一个参数 self 是实例自身
        return f"{self.name} says woof"

    @staticmethod
    def is_pet():                   # 静态方法：不碰实例也不碰类
        return True

    @classmethod
    def from_birth_year(cls, name, year):   # 类方法：第一个参数 cls 是类自身
        return cls(name, 2026 - year)

d = Dog("Rex", 3)
d.name        # 'Rex'
d.bark()      # 等价于 Dog.bark(d)
```

三种方法的区分看第一个参数和用途：`self` 绑定实例、`cls` 绑定类、静态方法谁都不绑。`from_birth_year` 这种「另一种构造方式」是类方法的经典场景（Python 里构造器只能有一个 `__init__`，替代构造走类方法）。

## 属性访问的控制

Python 的态度：约定重于强制。

| 写法 | 含义 | 实际约束 |
| --- | --- | --- |
| `name` | 公开 | 无 |
| `_name` | 内部使用 | 无强制，社区约定：外部别碰 |
| `__name` | 私有 | 解释器做名称改写（name mangling 成 `_类名__name`），防子类意外覆盖，不是安全机制 |
| `@property` | 计算属性 | 方法当属性用，见下 |

@property 是 Python OO 最常用的装饰器：

```py
class Circle:
    def __init__(self, r):
        self.r = r

    @property
    def area(self):              # 读：c.area，不写括号
        return 3.14 * self.r ** 2

    @area.setter
    def area(self, value):       # 写：c.area = 10，可校验
        self.r = (value / 3.14) ** 0.5
```

公开属性 + 需要时升级成 property，是推荐路径——先直接暴露 `self.x`，将来要校验再加 property，调用方零改动。

## 继承与 super

```py
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        raise NotImplementedError   # 抽象：要求子类覆写

class Dog(Animal):
    def __init__(self, name, age):
        super().__init__(name)      # 调父类初始化，别手写 Animal.__init__
        self.age = age

    def speak(self):
        return "woof"
```

- 方法解析顺序（MRO）：多继承时按 C3 线性化，子类优先、从左到右。多继承在 Python 合法但社区克制使用，常见形态是 mixin（小功能片）
- `super()` 保证 MRO 顺序正确，手写父类名会跳过这层机制

## dataclass：数据类的现行标准

只想要「装数据的容器 + 自动生成初始化/比较/打印」，别手写样板，`@dataclass` 生成：

```py
from dataclasses import dataclass, field

@dataclass
class User:
    name: str
    age: int = 18              # 默认值
    tags: list = field(default_factory=list)   # 可变默认用工厂，绕开默认参数共享陷阱

u = User("hs", 28)             # __init__ 自动按注解生成
u                            # User(name='hs', age=28, tags=[])  打印友好
```

类型注解 + 装饰器，编译期生成 `__init__`、`__repr__`、`__eq__`。`dict` 的强化替代：字段可校验、可带方法、可frozen=True 变不可变。

## 特殊方法：让类融入语言

实现一组 dunder，类就获得对应的语言级能力。这是「协议优先」的落地清单：

| 方法 | 对应语法 | 能力 |
| --- | --- | --- |
| `__init__` | `Class(...)` | 初始化 |
| `__len__` | `len(x)` | 长度 |
| `__getitem__` / `__setitem__` | `x[i]` / `x[i]=v` | 下标访问（配合切片协议） |
| `__contains__` | `v in x` | 成员判断 |
| `__iter__` / `__next__` | `for` / `next()` | 迭代（见第 07 篇） |
| `__eq__` / `__lt__` | `==` / `<` | 比较；dataclass 自动生成 |
| `__str__` / `__repr__` | `str(x)` / 交互式回显 | 字符串化；repr 面向调试 |
| `__enter__` / `__exit__` | `with x:` | 上下文管理 |
| `__call__` | `x()` | 实例可当函数调 |

第 07 篇的 `CountDown` 就是这条路的实例。写类时先问：它要融入哪种语法？找到对应的协议实现它。

## 惯用法速记

- 类内共享常量用类属性；每实例独立的数据用 `self.x`
- `isinstance(x, T)` 做类型判断，优于 `type(x) is T`（认可子类）
- 容器类优先组合内置类型（`self._items = []`），需要时才从零实现协议
- 异常也是类：自定义异常继承 `Exception`，按领域分层

## 一句话收拢

Python 的 OO 是「协议 + 约定」的组合：能力由 dunder 方法授予，可见性靠约定，数据类交给 dataclass，继承克制使用。写类的目标永远是让使用方用上语言原生语法（len、for、in、with），而不是发明自己的调用方式。
