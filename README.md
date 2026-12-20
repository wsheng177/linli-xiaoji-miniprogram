# 邻里小集 · 社区闲置 — 微信小程序

当前版本：**v2.9.25** · AppID：`wx65e5cf19627a9db8`

可直接导入微信开发者工具预览。页面采用单页多视图结构（67 个视图），业务入口为
首页 / 商城 / 订单 / 我的，旧货架、旧积分兑换、群聊与小区信息入口已全部移除。

## 本地运行

1. 微信开发者工具 → 导入项目 → 选择本目录。
2. 根目录执行 `npm ci`，再用开发者工具「工具 → 构建 npm」生成 `miniprogram_npm`。
3. 本地设置勾选「不校验合法域名」，点「预览」扫码真机查看。

## 演示数据

`utils/demo-data.js` 中 `DEMO_ON = true` 时，商城与订单页内置 8 件白底商品图、
6 笔租赁订单、5 笔回收订单，方便手机预览排版。云端一旦返回真实数据，
会整体覆盖演示数据；正式发布时将 `DEMO_ON` 改为 `false` 即可。

## 自动化检查

```bash
npm run check        # 顺序执行 tools/check_*.js（45 套）
npm run check:locks  # 格式锁 / 页面数 / 旧词 / 交付文件
npm run uicheck:render
npm run uicheck:shot
npm run report       # 生成 site/index.html 截图报告
npm run pack         # 生成交付 zip
```

GitHub 上对应 Actions：
- `.github/workflows/check.yml`：push / PR / 定时 / 手动触发，跑全量校验 + 截图 + 打包 + 上传工件。
- `.github/workflows/codeql.yml`：JS 静态安全扫描。
- `.github/workflows/pages.yml`：发布逐页截图报告。
- `.github/workflows/release.yml`：打 tag 时自动归档 zip。
- `.github/workflows/upload-exp.yml`：配置密钥后可自动上传微信体验版。

## 目录

```
app.js / app.json / app.wxss        全局入口
pages/index/                        唯一页面，67 个视图
utils/                              数据、动作、文案、演示数据
images/                             品牌 logo、图标、白底商品图
tools/                              校验、截图、打包、报告脚本
```
