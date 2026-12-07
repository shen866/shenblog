# 文章质量评审

评审日期 2026-12-07。检查 `content/` 下的 57 个 Markdown 页面，逐篇给 49 页评分，包含 15 篇博客、29 篇独立笔记和 5 个含技术正文或主题导读的章节首页。另有 8 个站点导航和序章页，检查其入口与链接。

平均分 69.4。90 分及以上 4 篇，80–89 分 6 篇，70–79 分 15 篇，60–69 分 15 篇，低于 60 分 9 篇。得分最高的是《数据分流》95 分，其次是《信息抽取》和《Vue 项目代码与 UI 规范》，各 93 分。

## 评分口径

满分 100。准确性占 40 分，考察事实、公式、代码和适用条件。完整性占 20 分，考察是否兑现标题与摘要。表达占 20 分，考察结构、术语和例子的易读性。实用性占 20 分，考察读者能否验证、复现或迁移。短笔记按自身目标衡量，发布日期与适不适合做文字墙摘录均不计分。

90–100 分可作为站内参考，80–89 分适合阅读且有明确改进项，70–79 分需要局部修订，60–69 分需要较多校订，低于 60 分优先补齐正文或修正关键错误。初步评分基于源码阅读、站点构建、重点示例复现和官方资料核对。其余外部链接与示例仅做静态检查。

## 优先修订

1. **CI/CD 教程的发布链路。** 文章的提交校验会拒绝发布脚本生成的 `release: v1.2.3`，也会接受 51 字符的主题。两处均已用 Node 复现。核对发布凭证时一并移除旧版 Automation Token 操作指引。[原文](../content/blog/ci-cd-practice.md) · [npm 访问令牌](https://docs.npmjs.com/about-access-tokens/) · [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/)
2. **生成器教程的 SSE 示例。** 本地用两段输入模拟一条跨分块的 JSON，原示例抛出 `SyntaxError`。建议按 SSE 事件边界缓冲，并覆盖网络流提前结束的情况。[原文](../content/blog/genetator-iterator.md) · [MDN SSE 格式](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
3. **Claude Code 相关教程。** MCP 应按作用域通过 CLI、项目根目录的 `.mcp.json` 或用户配置接入。Claude Code 实战笔记的手工模型配置应按网关支持的协议核对，启动排障应先保留用户配置。[MCP 教程](../content/blog/npm-mcp-guide.md) · [Claude Code 笔记](../content/notes/engineering/claude-code-guide.md) · [MCP 配置文档](https://code.claude.com/docs/en/mcp) · [第三方网关文档](https://code.claude.com/docs/en/llm-gateway)
4. **深度学习公式。** Adam 计算了偏差修正项，最终更新式却使用了修正前的二阶矩。文本分类笔记的 RNN 形状混用了序列长度与词向量维度，FC 公式也未写完。[Adam 笔记](../content/notes/ai/ai-training/ai-components/ai-adam.md) · [文本分类笔记](../content/notes/ai/ai-training/ai-text-classification.md) · [PyTorch Adam](https://docs.pytorch.org/docs/stable/generated/torch.optim.Adam.html)
5. **容器部署与构建配置。** Docker 的停止和删除应分开讲，Compose 插值和服务环境变量也要分开配置。Vue 工程化文章中的 Vite 前端环境变量会在构建时替换。[Docker 文章](../content/blog/docker-compose-guide.md) · [Vue 工程化文章](../content/blog/vue-engineering-patterns.md) · [Docker 持久化说明](https://docs.docker.com/compose/gettingstarted/) · [Compose 插值](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/) · [Vite 环境变量](https://vite.dev/guide/env-and-mode)

## 逐篇评分

分项依次为准确性、完整性、表达、实用性。

### 博客文章

| 文章 | 总分 | 分项 | 评审意见 |
| --- | ---: | --- | --- |
| [AI Coding：前端 UI 规范笔记](../content/blog/ai-coding-ui-guidelines.md) | **90** | 34 / 19 / 17 / 20 | Token、组件决策树和 Skill 分层给出了可直接采用的规则。把“每次都自动注入”限定到具体宿主和触发方式，再补一个有无 Skill 的实际对比。 |
| [从手动到自动化：前端项目 Commit 规范与 CI/CD 发布实践](../content/blog/ci-cd-practice.md) | **68** | 19 / 18 / 15 / 16 | 覆盖从提交到发布的全链路。发布脚本生成的 release 提交会被本文的 hook 拦截，50 字限制也未生效，旧版 Automation Token 指引需更新。 |
| [跨域](../content/blog/cross_origin_guide.md) | **78** | 27 / 18 / 16 / 17 | CORS、代理和 postMessage 的示例覆盖面广。应区分浏览器发出请求与脚本能否读取响应，旧式 window.name 的跨域保留行为需更正。 |
| [Docker 与 Docker Compose 实战指南](../content/blog/docker-compose-guide.md) | **81** | 28 / 18 / 17 / 18 | 多阶段构建、健康检查、备份和排障有实践价值。停止容器不会清空写入层，服务 env_file 不负责 Compose 文件插值，生产示例应写明变量来源。 |
| [生成器和可迭代对象](../content/blog/genetator-iterator.md) | **84** | 29 / 18 / 18 / 19 | 同步与异步迭代的例子循序渐进。SSE 示例按网络分块切行，JSON 跨块时会解析失败，建议补事件缓冲与取消处理。 |
| [js中判断数据类型的方法](../content/blog/js-type-check.md) | **61** | 30 / 8 / 15 / 8 | typeof 和可改写的 constructor 有示例。摘要承诺的 instanceof 与 Object.prototype.toString 尚无正文，也缺少数组和跨 realm 的选型说明。 |
| [用 Node.js 从零构建一个 Agent 运行时：基于 aura-agent 的架构拆解](../content/blog/nodejs-agent-architecture.md) | **88** | 33 / 18 / 17 / 20 | 围绕循环、工具、记忆、流式和上下文给出具体实现。主循环代码有省略，宜注明源码版本和节选边界，并解释工具权限、失败收尾和消息组截断。 |
| [如何使用 npm 搭建一个 MCP 服务并接入 Claude Code](../content/blog/npm-mcp-guide.md) | **73** | 23 / 18 / 16 / 16 | 覆盖 TypeScript、工具定义、发布和客户端接入。Claude Code 的项目配置位置有误，握手测试缺少初始化完成通知，也未验证真正调用工具。 |
| [Vue2和Vue3中diff算法对比](../content/blog/vue-diff.md) | **79** | 27 / 18 / 17 / 17 | 双端匹配和 Vue 3 的 LIS 示例直观。Vue 2 无 key 时有线性回退查找，不能统一写成 O(n)，静态树的对照也应补上 Vue 2 的缓存条件。 |
| [Vue 源码中的工程化设计：五个可复用的团队开发范式](../content/blog/vue-engineering-patterns.md) | **81** | 27 / 18 / 17 / 19 | 把源码中的架构依赖、测试和构建思路转成团队案例。Vite 的 import.meta.env 在构建时替换，文中把它归为运行时配置，源码实践也宜固定版本。 |
| [Vue 项目代码与 UI 规范：从团队约定到可落地实践](../content/blog/vue-project-code-guidelines.md) | **93** | 36 / 19 / 18 / 20 | 组件、请求层、Token、布局和审查清单构成一套可用团队规范。建议标明行数限制等项目约定的例外，并补对应的自动检查或实际重构示例。 |
| [关于vue的问题](../content/blog/vue-questions.md) | **64** | 36 / 5 / 16 / 7 | 三个链接组织了相关主题。作为索引可以导航，作为问题汇总缺少答案摘要、适用版本和更多典型问题。 |
| [vue响应式原理](../content/blog/vue-reactivity.md) | **41** | 24 / 3 / 11 / 3 | 列出了代理、观察和模板编译步骤，构造函数仍为空。需补依赖收集、触发更新和可运行的最小实现。 |
| [Vue3 虚拟 DOM 与 Diff 算法](../content/blog/vue3-vdom-diff.md) | **85** | 31 / 18 / 17 / 19 | 从 patch 讲到组件更新、Fragment 和 Teleport，具备源码导读价值。按索引更新的无 key 路径有触发条件，建议区分编译标记和通用子节点路径。 |
| [vue3和vue2的区别](../content/blog/vue3-vs-vue2.md) | **55** | 20 / 13 / 13 / 9 | 列出了响应式、编译和 API 迁移差异。Vue 2 setter 引用了未定义变量，Vue 3 Proxy 的 set trap 缺少成功返回值，部分说法也需区分 Options 与 Composition API。 |

### AI 基础与传统语言模型

| 文章 | 总分 | 分项 | 评审意见 |
| --- | ---: | --- | --- |
| [深度学习的发展](../content/notes/ai/ai-deep-learning-history.md) | **48** | 25 / 6 / 10 / 7 | 几处里程碑可作提纲。缺时间、贡献与来源，“当前阶段在堆数据量和算力”也应交代观察范围。 |
| [AI 概述](../content/notes/ai/ai-foundations.md) | **64** | 24 / 14 / 15 / 11 | AI、机器学习、深度学习的层级关系清楚。规则和数据的对比分法主要描述有监督学习，图灵机、图灵测试与 AI 学科起点也被压成了同一时间点。 |
| [语言模型](../content/notes/ai/ai-language-models.md) | **71** | 26 / 15 / 15 / 15 | 从 N-gram、平滑一路过渡到 BERT，并给出了张量尺寸。注意力步骤应使用投影后的 Q、K、V，原始 BERT 的 15% 指被选中预测的位置。 |
| [机器学习](../content/notes/ai/ai-machine-learning.md) | **81** | 34 / 16 / 16 / 15 | 数据、模型、目标函数和优化算法的框架适合入门。可用一个例子补齐验证集、超参数选择和最终测试，说明独立同分布是常见假设。 |
| [PyTorch](../content/notes/ai/ai-pytorch.md) | **51** | 36 / 2 / 10 / 3 | 一句话介绍 PyTorch 的用途。加入张量、autograd 和训练循环的最小例子后，才能作为独立学习笔记使用。 |

### 大语言模型

| 文章 | 总分 | 分项 | 评审意见 |
| --- | ---: | --- | --- |
| [大语言模型](../content/notes/ai/ai-llm/_index.md) | **72** | 27 / 15 / 17 / 13 | 章节串联和八点速查便于复习。“只换 mask”忽略训练目标与权重变化，“BERT 不能生成”和“能力有阈值”也需保留适用范围。 |
| [API 调用](../content/notes/ai/ai-llm/ai-api.md) | **67** | 23 / 15 / 15 / 14 | 缓存、重试、断路器和故障转移有实践价值。应补齐“三条落地路径”，按供应商标明字段、价格和接口差异，并排除 401 的盲目重试。 |
| [三种架构范式](../content/notes/ai/ai-llm/ai-architectures.md) | **64** | 25 / 12 / 15 / 12 | 提供按任务选架构的起点。三种架构缺少逐项结构对照，编码器和解码器的差异也无法仅用 mask 与交叉注意力概括。 |
| [BERT 为什么不适合生成](../content/notes/ai/ai-llm/ai-bert-generation.md) | **77** | 27 / 17 / 17 / 16 | 把 MLM、因果掩码和生成循环保存在同一个解释中，KV Cache 部分有帮助。单换掩码不等于得到生成模型，缓存公式应注明算的是元素数并补每元素字节数。 |
| [语言模型怎么做文本生成](../content/notes/ai/ai-llm/ai-generation.md) | **76** | 31 / 14 / 16 / 15 | 生成循环、EOS 和停止上限讲得直观。比较表应补上温度、top-k 与 top-p 的计算或同一组 logits 的小例子，参数建议注明依赖模型和任务。 |
| [大模型的规模与效果](../content/notes/ai/ai-llm/ai-scaling.md) | **64** | 21 / 16 / 14 / 13 | 串联了 Scaling Law、ICL 和 CoT。固定参数量的涌现门槛与 GPT-4 规模缺可追溯的口径，CoT 对比数字需要回到各自的实验设置。 |
| [SFT：从续写器到问答助手](../content/notes/ai/ai-llm/ai-sft/_index.md) | **79** | 28 / 18 / 17 / 16 | 用聊天模板、答案区 loss mask 和停止行为解释 SFT，适合入门。“同一套权重”应改为同架构、微调后权重，答案区 mask 和知识边界也应作为条件说明。 |
| [大模型的三个阶段](../content/notes/ai/ai-llm/ai-sft/ai-training-stages.md) | **79** | 30 / 17 / 16 / 16 | 用数据、目标与产出区分预训练、SFT 和偏好优化。标题把对齐等同于 RL，与正文 DPO 有冲突，LoRA 节省量也受模型及配置影响。 |

### 深度学习与组件

| 文章 | 总分 | 分项 | 评审意见 |
| --- | ---: | --- | --- |
| [深度学习](../content/notes/ai/ai-training/_index.md) | **66** | 22 / 16 / 15 / 13 | 从数据划分串到反向传播和 F1，适合搭目录。均方误差欠均值或求和约定，交叉熵的标签和预测概率下标需重写，验证集和测试集角色应分清。 |
| [深度学习组件](../content/notes/ai/ai-training/ai-components/_index.md) | **65** | 27 / 12 / 16 / 10 | 能作为组件导航，卷积的局部感受野和共享权重有提示。归一化不能概括为“防止数字过大”，优化器也宜从网络层单列。 |
| [Adam优化器](../content/notes/ai/ai-training/ai-components/ai-adam.md) | **70** | 25 / 15 / 16 / 14 | 一、二阶矩与偏差修正排列清楚。最后更新式应使用修正后的两项，梯度记号宜用 ∇，PyTorch 片段还缺输入、目标和 loss 定义。 |
| [CNN](../content/notes/ai/ai-training/ai-components/ai-cnn.md) | **61** | 27 / 10 / 14 / 10 | 图像与文本示意有帮助。“p=k/2 等长”缺 stride、dilation 和卷积核奇偶条件，可加一组具体输入输出尺寸。 |
| [Dropout](../content/notes/ai/ai-training/ai-components/ai-dropout.md) | **53** | 33 / 4 / 11 / 5 | 一句话给出了训练期随机失活的直觉。缺缩放规则、推理行为和 dropout rate 示例。 |
| [Embedding](../content/notes/ai/ai-training/ai-components/ai-embedding.md) | **68** | 33 / 11 / 15 / 9 | 查表与 One-Hot 对比容易理解。可补矩阵形状和索引例子，说明语义邻近取决于训练目标。 |
| [LSTM 长短期记忆](../content/notes/ai/ai-training/ai-components/ai-lstm.md) | **74** | 32 / 14 / 15 / 13 | 三道门与细胞状态有完整方程。可明确 sigmoid、逐元素乘法和维度，并区分梯度变小与早期信息被遗忘。 |
| [BatchNorm 和 LayerNorm](../content/notes/ai/ai-training/ai-components/ai-normalization.md) | **73** | 33 / 12 / 16 / 12 | 卷积 BatchNorm 与 Transformer LayerNorm 的统计维度对照清楚。需补 BatchNorm 训练和推理的统计量差异，最好给出一个张量形状。 |
| [RNN](../content/notes/ai/ai-training/ai-components/ai-rnn.md) | **60** | 26 / 10 / 14 / 10 | 递推公式说明了隐状态如何传递。CNN “无法处理长距离依赖”的前提过强，需限定单层和有限感受野，再补 RNN 的梯度限制。 |
| [Transformer](../content/notes/ai/ai-training/ai-components/ai-transformer.md) | **31** | 15 / 4 / 8 / 4 | 仅点到多头注意力。Q、K、V 是投影结果，单位通常是 token，需补 V 的作用、缩放、残差和前馈层。 |
| [深度学习数学基础](../content/notes/ai/ai-training/ai-deep-learning-math.md) | **73** | 30 / 14 / 15 / 14 | 内积和 NumPy 示例易跟读。向量可以按行或列表示，梯度是各坐标偏导构成的向量，矩阵维度公式开头的美元符转义应修正。 |
| [神经网络](../content/notes/ai/ai-training/ai-neural-networks.md) | **69** | 27 / 14 / 15 / 13 | 全连接形状和优化器速览有用。浅层网络也能学习特征，余弦退火的重启取决于调度器变体。 |
| [文本 P 分类问题实操笔记](../content/notes/ai/ai-training/ai-text-classification.md) | **44** | 14 / 9 / 12 / 9 | 词表和 Embedding 输入输出有雏形。RNN 的隐状态和权重形状混用了序列长度、嵌入维度与隐藏维度，末尾 FC 公式未完成。 |

### 语言模型应用

| 文章 | 总分 | 分项 | 评审意见 |
| --- | ---: | --- | --- |
| [语言模型的实际应用](../content/notes/ai/ai-applications/_index.md) | **69** | 35 / 9 / 15 / 10 | 有主题导读与全部入口，模块摘要漏掉链接中的匹配和 Agent，可补两项说明及阅读顺序。 |
| [Agent](../content/notes/ai/ai-applications/ai-agent-loop.md) | **67** | 27 / 12 / 15 / 13 | 记忆层和 ReAct 观察循环便于复习。工具调用三节是空标题，OTAC 缺出处，Agent 定义和向量式长期记忆也应注明适用范围。 |
| [AI 产品概述](../content/notes/ai/ai-applications/ai-ai-products.md) | **72** | 26 / 16 / 15 / 15 | 从产品界面到模型能力的拆解有案例。将分类、抽取和匹配统一为标签映射失之过宽，数据量与成本分档宜标成经验范围。 |
| [信息抽取](../content/notes/ai/ai-applications/ai-extraction.md) | **93** | 36 / 19 / 18 / 20 | 从触发词、论元延伸到 BIO 约束、偏移对齐和入库校验。加一条包含多个事件的输入及完整标注输出，可让评估口径更易复用。 |
| [匹配问题](../content/notes/ai/ai-applications/ai-matching.md) | **76** | 28 / 17 / 16 / 15 | 双塔召回与交叉编码器精排的取舍清楚。双塔未必共享权重，余弦相似度并不天然限制在 0 到 1，难负例一节只有标题。 |
| [数据分流](../content/notes/ai/ai-applications/ai-routing.md) | **95** | 38 / 19 / 18 / 20 | 从标签定义、模型和置信度走到权限、复核、成本与实验口径。补一条具体路由记录和阈值选择过程，就能对照整条链验证。 |

### 工程化与工具笔记

| 文章 | 总分 | 分项 | 评审意见 |
| --- | ---: | --- | --- |
| [Claude Code 实战笔记](../content/notes/engineering/claude-code-guide.md) | **59** | 17 / 17 / 15 / 10 | 全局和项目级指令有实际模板，手工配置字段及协议说明需校对。排障段建议删除整个用户配置目录，应换成可恢复、针对故障范围的做法。 |
| [agent-browser Skill 速查](../content/notes/tools/agent-browser-skill.md) | **51** | 19 / 9 / 15 / 8 | 以快照定位和截图记录的思路有用。若指 Vercel agent-browser，原文混用了其他 MCP 的工具名和 CLI，需要注明实现、版本及真实命令。 |

## 导航页检查

首页、归档、博客列表、标签、笔记首页，以及人工智能、工程化、工具三个笔记序章共 8 页，按导航功能检查。人工智能序章的目录未列出已生成页面的《深度学习的发展》和《PyTorch》，可按收录意图处理。[人工智能序章](../content/notes/ai/_index.md)

## 核验范围

Hugo Extended 0.160.1 重新构建成功，57 个源页面的输出文件均存在。检查正文中 79 处显式站内 Markdown 链接、图片和页内锚点，目标均可在本次构建产物中找到。外部资料按涉及关键结论或现行工具行为的条目抽查。

原文细节核对来源包括浏览器的 `window.name` 行为、Vue 的渲染优化、BERT 的训练设置、涌现能力对指标的依赖，以及 agent-browser 的工具接口。[MDN window.name](https://developer.mozilla.org/en-US/docs/Web/API/Window/name) · [Vue 渲染机制](https://vuejs.org/guide/extras/rendering-mechanism.html) · [BERT 论文](https://arxiv.org/abs/1810.04805) · [涌现能力研究](https://arxiv.org/abs/2304.15004) · [agent-browser 官方命令](https://github.com/vercel-labs/agent-browser/blob/main/skill-data/core/references/commands.md)
