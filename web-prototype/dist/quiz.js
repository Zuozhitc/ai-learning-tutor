// Fixed, authored checkpoints. Rules grade choices; no model judgment is implied.
window.QUIZZES = {
  probability_vs_regression: [
    {question:'系统甲预测“未来30天是否购买”，输出0.8。这是什么任务？',options:['回归，因为输出了小数','分类，因为目标是购买或不购买','聚类，因为客户被分成了组'],correct:1,explanation:'目标是预先定义的类别，所以是分类。输出概率不改变任务目标。'},
    {question:'甲输出的0.8代表什么？',options:['客户一定会购买','客户会花0.8元','对购买这一类别的概率估计'],correct:2,explanation:'0.8 是购买概率的估计，不是金额，也不保证这个客户一定购买。'},
    {question:'系统乙预测“未来30天购买金额”，输出800元。哪种解释合适？',options:['回归；800元是该时间范围内的金额预测','分类；800是类别编号','聚类；800代表客户价值等级'],correct:0,explanation:'目标是金额数值，这是回归；单位和预测时间范围都应明确，估计不等于保证。'}
  ],
  classification_vs_clustering: [
    {question:'甲有历史客户“是否购买”的标签，希望预测新客户。更接近什么任务？',options:['聚类，因为对象都是客户','分类，因为有明确目标和对应历史标签','不能判断，因为没有指定算法'],correct:1,explanation:'按已知目标和相应历史标签学习，再预测新客户，可设为监督分类。'},
    {question:'乙没有预先定义客群，希望从使用行为中发现相似群体。更适合先考虑什么？',options:['回归，因为行为中有数字','分类，因为所有分组都是分类','聚类，因为是在探索相似群体'],correct:2,explanation:'这里希望发现分组结构，可以考虑聚类；之后还需要解释分组特点。'},
    {question:'某客户属于聚类的第2组，我们可以直接得出什么？',options:['客户属于编号为2的组，实际含义还要分析','比第1组更有价值','购买概率是20%'],correct:0,explanation:'簇编号用于区分组，不天然表示价值、等级或购买概率。'}
  ],
  probability_to_action: [
    {question:'概率估计为0.7，规则是分数大于或等于0.6就跟进。该客户是否入选？',options:['不入选，因为还没达到1','入选，因为0.7大于或等于0.6','无法判断，因为阈值必须是0.5'],correct:1,explanation:'依据这道题明确给定的规则，客户进入跟进名单。'},
    {question:'0.7和0.6分别是什么？',options:['0.7是概率估计，0.6是约定的决策阈值','0.7是阈值，0.6是金额','两者都是模型预测的金额'],correct:0,explanation:'模型给估计；团队约定规则。概率、阈值和行动是三个不同环节。'},
    {question:'进入跟进名单，是否意味着一定购买？',options:['是，因为超过阈值就确定购买','是，因为0.6是普遍最优阈值','否；入选是行动决策，不保证实际购买'],correct:2,explanation:'跟进不保证购买，阈值是否合适还需结合资源、误报漏报与实际结果验证。'}
  ]
};
window.QUESTION_SUGGESTIONS = {
  probability_vs_regression:['分类输出概率，为什么不是回归？','输入X和目标Y有什么区别？'],
  classification_vs_clustering:['分类和聚类都分组，区别是什么？','聚类第2组比第1组更有价值吗？'],
  probability_to_action:['概率、阈值和行动有什么区别？','为什么99%准确率也可能没有价值？']
};
