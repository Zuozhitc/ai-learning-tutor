# 学习页面交互原型

公开网页：[知序完整体验](https://zuozhitc.github.io/ai-learning-tutor/)，无需账号登录。每轮题量选择“所选范围全部题目”，再点击“综合练习”即可载入66题。

“知序”为临时工作名。原型包含学习首页、三个单元的选择练习、课后问答、66题扩展练习、学习记录及来源许可页。不连接实时模型或 Python HTTP 后端。

扩展题库按00学习路线12题、01 AI基础30题、02 AI PM技能24题编排。支持6题、12题、全部、单主题3题、错题复练、草稿恢复、逐题解析及固定版本的原文链接。改编来源与许可见[署名文件](../content/aipm-wiki/ATTRIBUTION.md)。

课后问答使用11张教材卡的浏览器BM25检索。6个常见问题显示Codex离线整理的示例，其他问法显示候选教材与出处；没有实时生成。扩展题库与检索语料独立管理，未把选择题答案灌入教材检索。

## 本地运行

在仓库根目录执行：

```powershell
python -m http.server 8766 --bind 127.0.0.1 --directory web-prototype/dist
```

打开 http://127.0.0.1:8766/ 。直接用 file 地址打开可能影响浏览器存储；请用本地 HTTP 服务。进度仅保存在该站点当前浏览器的 localStorage，更换浏览器、端口或域名不会共享记录。

## 验证

Node.js 环境执行：

```powershell
node web-prototype/tests/prototype-smoke.cjs
node web-prototype/tests/practice-smoke.cjs
python -m tools.check_browser_retrieval
```

脚本验证流程与本地状态恢复，不调用模型、不向外发送学习内容。扩展题库的许可、验证与边界见[题库设计](../docs/question-bank.md)。

编辑题目后运行 `python content/aipm-wiki/build_bank.py` 重建JSON与浏览器数据。修改来源时保留原作者、许可、固定版本和校订说明。

后续通过应用服务连接现有教学课控与检索。该静态版本不包含模型入口、密钥、后台配置或真实用户会话。
