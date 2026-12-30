# AIPM Wiki 改编练习来源与许可

本目录的题目、解析和主题编排改编自 **破壁BreakingWall（archlizheng）** 创建维护的 [AIPM-Wiki](https://github.com/archlizheng/AIPM-Wiki) 的00学习路线、01 AI基础知识、02 AI PM核心技能。核验日期为2026年12月25日，固定来源版本和逐文章路径见[sources.json](sources.json)。

原作依 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 授权。本目录的改编内容及网页导出内容继续采用相同许可：转载须适当署名、保留原作和许可链接、标注修改；仅限非商业用途；再次改编并分享须相同方式共享。原作没有为知序项目背书。商业推广、收费课程或商业产品使用不能仅凭本许可推定获准，需要另行确认权利。应用程序代码和其他独立材料不因本目录而整体改为此许可。

修改包括：选取22个主题，重写66道单选题、干扰选项和解析；题目场景、数字与编排为本项目教学设计，非原作者官方题目或职业认证。未搬运03案例、04面试题、图片、外链书籍或其他第三方原文。

校订说明：原业务到ML文章的部分段落将违约概率或概率输出直接当作回归。本版按预测目标判断任务，分类同样可估计类别概率；用[scikit-learn分类阈值文档](https://scikit-learn.org/stable/modules/classification_threshold.html)核对。保留这个修订说明，不能将原文不一致表述当作标准答案。

未把原作历史招聘信息、模型价目表、政策生效日等动态快照改写成当前事实题。成本题为明确标注的虚构教学单价，不代表任何厂商报价。

题库用于学习者自测，尚未经过外部专家审题或独立效度验证；选择题成绩不代表完整职业能力，不是模型基准成绩。网页公开展示作者、许可与每题文章链接，题目及来源数据可由公开项目仓库下载，站点登录不改变改编内容的许可权利。
# English translation

An English edition of the 66 adapted questions, options and explanations is provided in `questions.en.json` and the public demo. It is translated and edited from this project's Chinese adaptations, preserves the original question IDs and answer positions, and is also licensed under CC BY-NC-SA 4.0. Credit remains with the original work by 破壁BreakingWall (archlizheng), AIPM-Wiki; links and the pinned source revision are retained in each edition. Translation and adaptation do not imply endorsement by the original author. The original linked articles are in Chinese.
# Topic lesson adaptation

`topic-cards.json` and `locales/en/topic-cards.json` add 22 short topic lessons in each language, each organized as a connecting card, a concept card and a worked scenario. These are teaching adaptations of the selected source concepts, not official AIPM-Wiki lessons. They retain the same author attribution, pinned article links and CC BY-NC-SA 4.0 license as the adapted questions. Reading a card is not treated as proof of mastery.
# Option-specific teaching feedback

The adapted questions now include individual distractor explanations, linked teaching points and bilingual topic goals. These additions, including `option-feedback.zh.txt`, `topic-goals.json` and `locales/en/option-feedback.txt`, continue under CC BY-NC-SA 4.0 with the same original author attribution and modification notice. Source links remain on the in-app attribution page; teaching feedback is presented directly inside the learning page.
