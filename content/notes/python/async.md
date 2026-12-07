---
title: "08 · 异步"
category: "Python"
tags: ["Python"]
draft: true
notion_url: "https://app.notion.com/p/42005f375f058101a097e4b940fd44cd"
weight: 8
---

## 异步要解决什么问题

程序里有大量时间花在<b>等待</b>上：网络响应、磁盘读写、定时。等待时 CPU 空转。同步代码的等待是阻塞的——线程卡住，谁也用不了。

异步的思路：在等待期间把线程让出来去执行别的任务，等结果就绪再回来继续。一个线程承载多个并发任务，吞吐来自「不傻等」。

适用边界先说清：

- <b>I/O 密集</b>（网络服务、并发爬虫、大量文件读写）——异步收益巨大
- <b>CPU 密集</b>（计算、编解码）——异步救不了，要靠多进程

## 三个核心语法

```py
import asyncio

async def fetch(url):
    await asyncio.sleep(1)     # 模拟网络等待；sleep 期间让出线程
    return f"data of {url}"

async def main():
    a = await fetch("a.com")   # await 挂起当前协程，等它完成
    b = await fetch("b.com")
    return a, b

asyncio.run(main())            # 程序入口：创建事件循环并运行
```

- <b>`async def`</b>：定义一个协程函数。调用它不执行，返回一个协程对象——和生成器「调用即拿到惰性对象」同一个思想
- <b>`await`</b>：挂起点。交出控制权，等右边完成后恢复，并拿到返回值
- <b>`asyncio.run()`</b>：启动事件循环的入口，整个程序只有一个地方调它

## 事件循环：一切的总指挥

事件循环（event loop）是单线程的调度器。心智模型：

1. 维护一个「就绪任务」队列
2. 取出队首任务，跑到它 `await` 交出控制权
3. 把挂起的任务挂到「等结果」的集合里，回头跑下一个就绪任务
4. 某个等待完成（网络包到了、sleep 到点了），对应任务重回就绪队列
5. 循环往复，直到没有任务

所以协程的「并发」是<b>协作式</b>的：谁让出（await），谁才轮得到别人。一个协程里写死循环不让出，整个事件循环全部饿死。这是和线程抢占式调度的本质区别，也是调试异步的第一直觉。

## 真正的并发：gather 与 Task

`await` 串行；并发要显式创建多个任务：

```py
async def main():
    t1 = asyncio.create_task(fetch("a.com"))   # 立即开始调度，不阻塞
    t2 = asyncio.create_task(fetch("b.com"))
    a, b = await asyncio.gather(t1, t2)        # 等两者都完成
```

`asyncio.create_task()` 把协程包成 Task 并立刻排进事件循环——这是「启动并发」和「等待结果」的分离。`gather` 收拢多个任务的结果；或者更精细地用 `asyncio.wait(FIRST_COMPLETED)` 做「谁先好先要谁」。

并发爬虫的典型骨架：

```py
async def crawl(urls):
    sem = asyncio.Semaphore(10)        # 信号量限流：最多 10 个并发

    async def one(url):
        async with sem:
            return await fetch(url)

    return await asyncio.gather(*(one(u) for u in urls))
```

## async with 和 async for：协议的异步版

`await` 只解决函数调用，`async with` / `async for` 把协议扩展到上下文管理和迭代：

```py
async with aiohttp.ClientSession() as session:
    # __aenter__ / __aexit__ 的语法投影，连接池的获取与归还
    async for chunk in response.content:
        # __aiter__ / __anext__ 的异步版，逐块读流式响应
        ...
```

用到第三方库（aiohttp、asyncpg）时才会频繁见到它们。

## 常用工具速查

| 工具 | 作用 |
| --- | --- |
| `asyncio.create_task(coro)` | 把协程排入事件循环，立即开始 |
| `asyncio.gather(*aws)` | 并发等待，按传入顺序返回结果 |
| `asyncio.wait(tasks, return_when=FIRST_COMPLETED)` | 精细控制：谁先完成处理谁 |
| `asyncio.Semaphore(n)` | 并发上限 |
| `asyncio.Lock` | 协程间互斥 |
| `asyncio.Queue` | 生产者-消费者管道 |
| `asyncio.sleep(s)` | 异步版 sleep，唯一该用的等待 |

## 和迭代器协议的关系

协程是生成器的近亲：`yield` 挂起并产出，`yield from`（3.3）之后演进成 `await` 的语义基础。async/await 的关键字是后加的，但事件循环驱动挂起函数的那套机制，和 next() 驱动生成器是同一个设计——再一次验证了「协议 + 语法糖」的 Python 模式。

## 排错直觉

- 整个程序卡住：某处有个协程写了不让出的死循环，或忘了 `await`（拿到协程对象而不是结果，常见警告 `RuntimeWarning: coroutine was never awaited`）
- 并发没生效：全部写成 `await a; await b` 的串行，没 create\_task
- 结果顺序乱：gather 保证返回顺序与传入一致，若按完成顺序处理要用 wait + 队列

## 一句话收拢

asyncio = 事件循环 + 协程 + await 挂起点。并发靠显式建 Task，吞吐靠等待时让出，协作式调度决定了「想让出才轮得到别人」。
