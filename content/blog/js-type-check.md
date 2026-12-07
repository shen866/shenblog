---
title: "js中判断数据类型的方法"
date: "2024-01-15"
category: "JavaScript"
tags:
  - "javascript"
  - "数据类型"
description: "用 typeof、Array.isArray、instanceof 等方法判断 JavaScript 值的类型，理解跨运行环境、原型链与自定义类型标签的边界。"
---

## 1、typeof运算符

`typeof` 返回一个字符串，适合识别基本类型和函数。数组、日期和普通对象都会得到 `"object"`。`typeof null` 会返回 "object"，所以检查 `null` 要用 `value === null`。

```js
console.log(typeof 123);            // "number"
console.log(typeof "hello");        // "string"
console.log(typeof true);           // "boolean"
console.log(typeof undefined);      // "undefined"
console.log(typeof 1n);             // "bigint"
console.log(typeof Symbol("id"));   // "symbol"
console.log(typeof null);           // "object"
console.log(typeof []);             // "object"
console.log(typeof {});             // "object"
console.log(typeof (() => {}));     // "function"
```

`NaN` 和 `Infinity` 都属于 `number`。检查有限数用 `Number.isFinite`，单独检查 `NaN` 用 `Number.isNaN`。这两个方法都不会先把字符串转为数字。

```js
console.log(typeof NaN);              // "number"
console.log(Number.isNaN(NaN));       // true
console.log(Number.isFinite(42));     // true
console.log(Number.isFinite("42"));   // false
console.log(Number.isFinite(Infinity)); // false
```

## 2、constructor属性

许多对象会从原型继承 `constructor`。例如，数组通常继承 `Array.prototype.constructor`。`constructor` 属性可以被改写。没有原型的对象也可能根本没有这个属性，因此它适合调试时观察，容易让作类型判断的代码得出错误结论。

```js
const arr = [1, 2, 3];
console.log(arr.constructor === Array);       // true
console.log(Object.create(null).constructor); // undefined

const obj = { constructor: Array };
console.log(obj.constructor === Array);       // true
console.log(Array.isArray(obj));               // false
```

## 3、instanceof 检查原型链

默认情况下，`value instanceof Class` 会沿着 `value` 的原型链查找 `Class.prototype`。子类实例也能通过父类的检查。类还可以实现 `Symbol.hasInstance` 来自定义这个判断。

```js
class Animal {}
class Dog extends Animal {}

const dog = new Dog();
console.log(dog instanceof Dog);       // true
console.log(dog instanceof Animal);    // true
console.log("dog" instanceof String);  // false
```

不同的 JavaScript 运行环境（realm）有各自的内置构造函数和原型。来自另一个 iframe 的数组就可能无法通过当前页面的 `instanceof Array`。下面的 Node.js 示例用 `vm` 创建另一个执行环境来复现这个差异。

```js
const { runInNewContext } = require("node:vm");
const otherArray = runInNewContext("[1, 2, 3]");

console.log(otherArray instanceof Array); // false
console.log(Array.isArray(otherArray));   // true
```

## 4、Array.isArray 判断数组

`Array.isArray` 直接识别数组，跨 realm 也适用。原型链上有 `Array.prototype` 的对象和类型化数组会得到 `false`。

```js
console.log(Array.isArray([]));                             // true
console.log(Array.isArray(new Uint8Array(2)));              // false
console.log(Array.isArray(Object.create(Array.prototype))); // false
```

## 5、Object.prototype.toString.call 读取类型标签

调用 `Object.prototype.toString.call(value)` 可以得到形如 `[object Date]` 的标签，适合调试和输出日志。对象可以用 `Symbol.toStringTag` 自定义标签，所以业务逻辑要根据实际需要检查值或字段。

```js
const tag = (value) => Object.prototype.toString.call(value);

console.log(tag(new Date(0)));                  // "[object Date]"
console.log(tag(/abc/));                         // "[object RegExp]"
console.log(tag(null));                          // "[object Null]"
console.log(tag({ [Symbol.toStringTag]: "Date" })); // "[object Date]"
```

## 实际选择

| 场景 | 使用 |
| --- | --- |
| 字符串、布尔值、数字或函数 | `typeof value === "string"` 等 |
| 值是否为 `null` | `value === null` |
| 值是否为有限数字 | `Number.isFinite(value)` |
| 值是否为数组 | `Array.isArray(value)` |
| 对象是否满足当前运行环境中的类实例检查 | `value instanceof Class` |
| 调试时查看对象的类型标签 | `Object.prototype.toString.call(value)` |
| 接口数据能否安全用于后续逻辑 | 逐项检查必需字段的存在、类型和取值范围 |

## 参考

- [MDN · typeof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof)
- [MDN · instanceof](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/instanceof)
- [MDN · Array.isArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray)
- [MDN · Object.prototype.toString](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/toString)
