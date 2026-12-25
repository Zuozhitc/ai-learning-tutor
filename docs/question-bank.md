# AIPM知识练习编排与验证

根据用户希望增加练习量的需求，按AIPM-Wiki的00、01、02部分选取22个主题，编排66道单选题。题目考查知识理解、情境应用与边界判断，每个主题各3题；原有三个教学单元的9题保留，独立于扩展题库计数。

| 章节 | 范围 | 主题数 | 题数 |
| --- | --- | --- | --- |
| 00 学习路线 | 入门路径、能力模型、岗位对象、协作责任 | 4 | 12 |
| 01 AI基础 | 学习范式、业务到ML、数据划分、指标、LLM、上下文、RAG、Prompt、Agent、MCP | 10 | 30 |
| 02 AI PM技能 | 需求发现、PRD、评测集、错误归因、标注、成本、选型、兜底 | 8 | 24 |

这是部分主题的第一轮编排，不代表覆盖原项目00—02的全部内容。选择题提供固定答案与解释，当前未经过外部专家审题或独立效度验证，不能用于职业资格认证或完整能力定级。

## 来源与许可

原作由破壁BreakingWall（archlizheng）维护，采用[CC BY-NC-SA 4.0](https://github.com/archlizheng/AIPM-Wiki/blob/dd2b9de7eb3ceecd10c3b70fc649e5c94cb18b3b/LICENSE)。改编题目、解析和主题编排以同一许可共享，保留署名、原作和许可链接，标记修改。非商业限制仍适用；收费课程、商业推广和商业产品使用需另行确认授权。

逐文章的固定版本链接和blob SHA在[sources.json](../content/aipm-wiki/sources.json)，[ATTRIBUTION.md](../content/aipm-wiki/ATTRIBUTION.md)说明适用范围。网页首页入口、练习回顾和独立来源页可查看这些信息；原作未为本项目背书。

校订了原业务到ML文章中把部分概率输出直接归为回归的表述；根据[scikit-learn官方说明](https://scikit-learn.org/stable/modules/classification_threshold.html)，区分类别概率估计与决策，不能仅凭数字形式定义任务。成本题使用虚构教学单价，不把原文模型价目表、招聘或政策日期当作当前事实题。未复制图片、外链书籍及04面试题。

## 练习行为

- 首页和导航进入扩展练习，可选6题、12题或当前范围全部题；每主题可直接练3题。
- 常规抽题优先使用未提交过的题，同轮不重复；题量超过未作答数量时补入已见题，并标为复练。
- 每轮选完再统一提交，随后展示正确选项、解释、原文及主题分项计数。
- 首次提交与复练分别统计，保留每次结果。错题池取每题最新一次已提交结果，复练答对后移出池；旧成绩仍可回看。
- 自动保存草稿与选项；另开一轮不会覆盖旧草稿。浏览器本地存储不可用时提示；无跨设备同步。

学习者的作答状态只在本地浏览器，不发布到GitHub。本轮浏览器测试使用助手自行选择的选项，不记为真实学习者效果。分数仅是本题库上的表现。

## 工程与验证

内容源为content/aipm-wiki/build_bank.py与sources.json，生成questions.json和网页practice-bank.js。页面交互由practice.js负责，独立存储于zhixu-aipm-practice-v1，不改写旧课程的记录。题目正确答案不进入既有教材检索索引。

```powershell
python content/aipm-wiki/build_bank.py
python -m unittest discover -s tests -v
node web-prototype/tests/prototype-smoke.cjs
node web-prototype/tests/practice-smoke.cjs
```

31项Python测试通过，含结构、题目唯一性、来源路径与网页导出一致性验证。两个Node回归检查通过，覆盖旧课程、扩展练习、未选全的提交拦截、同轮去重、范围筛选、首次与复练计数、错题池、恢复旧草稿的提交顺序和来源署名。浏览器走通主题练习、刷新恢复、提交回顾、错题抽取和来源页；桌面与390像素手机宽度检查未见横向溢出，未记录脚本错误。

这些是功能与数据检查，不是题目语义的自动验真或真实教学效果。下一步应让学习者记录不明确的题干、可同时成立的选项、解释跳步及相关主题缺题，再结合外部审题迭代。
