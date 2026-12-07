---
name: shenblog-quote-wall
description: 为 shenblog 已发布的文章和笔记评分，精选并校验首页文字墙摘录，将评分和候选保存到仓库。用于更新文章评分、重选文字墙候选，或新增文章时准备文字墙试排。
---

# shenblog 文章评分与文字墙选句

在 shenblog 仓库根目录执行。完整更新先独立评分，再精选摘录。用户只要求评分或选句时，执行对应部分。用 `python3 scripts/quote-wall/prepare.py catalog` 获取 Hugo 当前已发布的文章和笔记清单及评分批次 `revision`。若 Hugo 不在 PATH，可在子命令前加 `--hugo /path/to/hugo`。

## 文章质量评分

逐篇阅读 Markdown 的标题、摘要和正文。评审文章自身承诺的内容，忽略篇幅、日期、主题热度和是否适合做摘录。短笔记按自身目标衡量。

- `accuracy`（准确性，0–40）检查事实、术语、公式、代码、版本和适用条件。核心结论错误或示例在所述条件下无法运行时重扣。
- `completeness`（完整性，0–20）检查标题与摘要的承诺，以及关键解释或步骤是否齐全。
- `clarity`（表达，0–20）检查结构、概念定义、符号和例子是否易懂。
- `practicality`（实用性，0–20）按文章类型判断读者能否验证、复现或迁移内容。教程重在前置条件、步骤和预期结果，概念笔记重在例子、适用场景与判断依据。

各项使用整数。同一问题优先在最相关的一项扣分。总分 90–100 可作站内参考，80–89 有少量明确改进项，70–79 需要局部修订，60–69 需要较多校订，低于 60 优先补正文或修正关键错误。评语用一两句话点名相关章节、公式或代码，给出具体依据和最优先的修改。未核验的外部事实或运行结果标明待核验。带技术正文或主题导读的章节页照常评分，纯导航章节页用 `scores: null` 并写明跳过原因。

把结果写成 JSON 对象 `{"revision":"清单中的批次号","entries":[{"source":"清单中的仓库相对路径","scores":{"accuracy":32,"completeness":16,"clarity":16,"practicality":16},"comment":"具体评语"}]}`。每个清单路径恰好出现一次。执行 `python3 scripts/quote-wall/prepare.py save-scores <评分 JSON 路径>`，由脚本计算总分并写入 `data/articleQuality.json`。如果清单或原文变动，重新获取批次并复审变动内容后再保存。

## 文字墙选句

读取仓库根目录 `AGENTS.md` 中「首页文字墙选句」和「新增文章时重选」两节。复审现有 `data/quoteWall.json` 的旧条目，并从已发布文章和笔记中重新精选至多 80 条。优先保留能独立成立、有明确技术指代的原文，兼顾主题，每篇最多两条。合格条目不足 80 条时保留实际数量。选句使用摘录规则判断，候选排序及抽样权重由脚本计算。

将候选写成 JSON 数组，每条只包含 `text`、`kind` 和 `source`。`kind` 使用 `term`、`question`、`conclusion`、`formula` 或 `principle`，`source` 是原文的仓库相对路径。执行 `python3 scripts/quote-wall/prepare.py save-candidates <候选 JSON 路径>`。若脚本报告与原文不符、重复或超出每篇限额，回到原文修正后重试。通过后脚本写入本地候选 `data/quoteWallCandidates.json`。

报告已保存的评分和候选数量，提示用户刷新 [文字墙试排页](http://127.0.0.1:1314/) 试排并选用 Seed。用户通过页面确认后，页面生成发布使用的 `data/quoteWall.json`。
