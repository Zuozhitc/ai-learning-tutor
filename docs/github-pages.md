# GitHub Pages 公开体验

公开入口：https://zuozhitc.github.io/ai-learning-tutor/ 。页面包含课程、课后检索问答展示版与66题扩展练习，无需GitHub或ChatGPT账号。记录只存在访问者当前浏览器，不上传作答内容。

在扩展练习页将“每轮题量”改为“所选范围全部题目”，点击“综合练习”可载入整套66题；也支持章节与单主题练习。

发布来源为main分支的仓库根目录，根目录.nojekyll禁用Jekyll。根目录index.html将访问跳转到web-prototype/dist/，保留片段路由，默认进入扩展练习。实际前端资源使用相对路径，适配项目站点子目录。

更新前端并推送main后，GitHub自动运行“pages build and deployment”；构建成功后应检查公开入口、静态资源和路由。无需为部署添加模型密钥。原ChatGPT Site继续保留私有权限，不作为公开体验的前置条件。

题目许可与署名仍以[改编说明](../content/aipm-wiki/ATTRIBUTION.md)为准。公开可访问不改变非商业与相同方式共享等使用条件。
