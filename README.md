# AI 基础概念学习辅导

页面入口现为[快速入门](https://zuozhitc.github.io/ai-learning-tutor/?lang=zh#/)（3节短课）、[系统学习](https://zuozhitc.github.io/ai-learning-tutor/?lang=zh#/practice)（22主题）和[知识问答](https://zuozhitc.github.io/ai-learning-tutor/?lang=zh#/qa)（随时可用），用途见[导航说明](docs/navigation.md)。

新增[逐选项反馈与站内知识卡](docs/answer-feedback.md)：66道扩展题及原9道确认题会分别解释所选项、正确项和对应知识；22主题补充学习目标，纠错可直接在本页完成。

新增[主题短读](docs/topic-learning.md)：22个主题各有连接卡、知识卡和小案例，先读再练；中英文均可体验。[从第一个主题开始](https://zuozhitc.github.io/ai-learning-tutor/?lang=zh#/practice/topic/learning-path) · [English topic lesson](https://zuozhitc.github.io/ai-learning-tutor/?lang=en#/practice/topic/learning-path)。

Language: [中文体验](https://zuozhitc.github.io/ai-learning-tutor/?lang=zh) · [English demo](https://zuozhitc.github.io/ai-learning-tutor/?lang=en)。页面顶部可切换语言，课程、66题及解析和问答展示均提供英文，练习进度共用。维护说明见[语言版本](docs/languages.md)。

状态：模型无关教学框架、选择题课程、知识问答展示版与66题扩展练习。网页提供固定答案判分及本地记录，知识问答支持实际教材检索和Codex离线示例；尚未接实时模型或Python课控服务。

项目主页：[Zuozhitc/ai-learning-tutor](https://github.com/Zuozhitc/ai-learning-tutor)。后续进展持续更新到本仓库。

公开体验：[打开完整学习网页](https://zuozhitc.github.io/ai-learning-tutor/)。无需GitHub或ChatGPT登录，包含快速入门、系统学习、知识问答与全部66题练习。选择“所选范围全部题目”后点击“综合练习”，可载入整套题。

扩展练习按AIPM-Wiki的00、01、02部分编排，覆盖22个主题。[来源与许可](content/aipm-wiki/ATTRIBUTION.md)：署名破壁BreakingWall，改编内容采用CC BY-NC-SA 4.0，仅限符合条款的非商业使用。每题附原文链接及解析。也可按[本地运行方法](web-prototype/README.md)体验。

这是一个以 AI 产品经理实践为目标的个人项目。参考已有教学产品的形态，从一个小学习场景开始，逐步完成问题验证、需求定义、原型、验收、试用和迭代。

## 已确定

- 面向学习者提供辅导。
- 内容方向确定为 AI 基础概念；项目发起者也将作为首位试用者参与操作。
- 首个知识单元确定为分类、回归与聚类，重点连接实际问题、任务选择、数字含义和结果应用。
- 项目资料以公开 GitHub 仓库持续展示。
- 首个项目优先保证过程清晰、范围可控和结果可验证，不以原创产品形态为前提。
- 以学习者能否独立完成目标任务来验证价值，具体方法与标准待定义。
- 记录人和 AI 的分工，以及假设、决策、失败、验证结果与版本变化。

## 尚未确定

- 学习者人群与使用情境。
- 首个单元的最终范围与教学流程；已收集概率、阈值、预测值及评估指标等历史疑问。
- 发起者之外可接触的试用者及需求证据。
- 第一版功能范围、技术方案、时间与成本预算。
- 正式名称及上线方式。

## 拟议推进路径

| 阶段 | 核心问题 | 对应产物 | 进入下一阶段的依据 |
| --- | --- | --- | --- |
| 1. 场景与问题 | 谁在学什么，卡在哪里，现在怎么解决？ | 场景说明、访谈或观察记录 | 有具体实例支持问题，而非只凭想象 |
| 2. 范围与目标 | 第一版帮助完成什么，哪些需求暂缓？ | 一页需求、优先级、成功标准 | 核心任务及完成条件明确 |
| 3. 辅导流程与方案 | 如何澄清、提示、练习、纠错和检查理解？ | PRD、交互流程、方案比较 | 能依据流程演练正常与失败情境 |
| 4. 原型与验证 | 是否能按预期运行并给出可靠辅导？ | 原型、用例、评测结果、失败案例 | 达到事先定义的质量门槛 |
| 5. 真实试用 | 用户是否会用，是否能独立完成目标任务？ | 试用记录、任务结果和反馈 | 如实呈现有效与无效部分，小样本不外推 |
| 6. 版本迭代 | 修改什么，为什么，修改后有没有改善？ | 版本对比、回归结果和复盘 | 用证据解释取舍与变化 |

以上是拟议路径，不代表对应工作已经完成。阶段随需求证据调整，不预设必须使用 RAG 或 Agent。

## 进展

- [2026-12-30：快速入门、系统学习与独立知识问答入口](docs/progress/2026-12-30-navigation.md)

- [2026-12-30：逐选项解释、站内知识回看与学习目标](docs/progress/2026-12-30-feedback.md)

- [2026-12-29：主题知识卡、前后连接与先学后练](docs/progress/2026-12-29-topic-cards.md)

- [2026-10-20：确定教学 AI 与学习者辅导方向](docs/progress/2026-10-20.md)
- [2026-10-22：跨概念讲解中的理解缺口](docs/progress/2026-10-22.md)
- [2026-10-23：模型无关教学流程内核](docs/progress/2026-10-23.md)
- [2026-11-16：首位学习者的部分作答与待确认信息](docs/progress/2026-11-16.md)
- [2026-11-27：页面设计与可点击原型](docs/progress/2026-11-27.md)
- [2026-12-25：AIPM-Wiki题库扩展与许可核验](docs/progress/2026-12-25.md)
- [扩展题库设计与运行方法](docs/question-bank.md)
- [页面设计与教学流程映射](docs/page-design.md)
- [交互原型源码与运行方法](web-prototype/README.md)
- [场景与问题定义草稿](docs/problem-brief.md)
- [首位学习者访谈记录](docs/research/2026-10-20-first-learner.md)
- [首版需求摘要草案](docs/mvp-brief.md)
- [关联概念辅导流程草案](docs/learning-flow.md)
- [教学来源与 8B + RAG 候选方案](docs/knowledge-and-rag.md)
- [检索原型：运行方法与方式取舍](docs/retrieval-prototype.md)
- [17题检索诊断报告](reports/retrieval-v0/retrieval.md)
- [模型无关框架：设计与操作](docs/framework.md)
- [框架验证报告](reports/framework-v0/verification.md)

## 回放教学流程

8B仅为受限模型设计假设，尚未选型。应用内部保留生成契约，不提供服务地址、密钥或模型选择界面。以Codex手动填写请求/响应和固定样例先验证框架。

```powershell
python -m tutor_rag.workflow demo --out output/framework-demo.json
python -m unittest discover -s tests -v
```

已完成25项测试，以及包含补充重答、支线暂存、暂停恢复的合成回放。固定样例与Codex手动走查不代表真实8B能力或真实用户学习效果。详细操作见[框架说明](docs/framework.md)。

## 运行检索原型

Python 3.10+，无需安装额外依赖；在项目目录执行：

```powershell
python -m tutor_rag search "分类输出0.7的概率，为什么不叫回归？"
python -m tutor_rag search "想预估他下个月花多少钱，这要什么任务？" --mode concept-bm25
python -m tutor_rag prompt "分类输出概率为什么不是回归？"
python -m tutor_rag evaluate --out reports/retrieval-v0
python -m unittest discover -s tests -v
```

默认 BM25，概念增强版供对照。search 展示教材候选与官方来源，prompt 导出准备交给模型的上下文，**二者均不生成答案**。当前有11张教学卡、6个来源记录，内容为AI对照来源整理的初稿。小诊断集中BM25为12/13题找到前三位相关卡，增强版为13/13，但增强版对4个无支持问题中的2个也返回候选。结果不是独立盲测或教学效果验证。

## 当前下一步

先试用扩展题库的短轮练习，记录题干歧义、干扰项质量与解析是否有帮助，再补充或校订题目。首次作答与复练分开记录；66题与助手自测不等于标准化能力评估。此前对话试用的数字含义仍待补充，本轮网页测试不改变那次真实试用结论。
