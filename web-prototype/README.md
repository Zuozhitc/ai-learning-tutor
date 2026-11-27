# 学习页面交互原型

“知序”为临时工作名。原型包含学习首页、单元学习与学习记录。三个单元采用固定教学内容和段末参考自查，不连接真实模型或 Python 后端。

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
```

脚本验证流程与本地状态恢复，不调用模型、不向外发送学习内容。真实浏览器的交互与布局检查见[页面设计记录](../docs/page-design.md)。

后续通过应用服务连接现有教学课控与检索。该静态版本不包含模型入口、密钥、后台配置或真实用户会话。
