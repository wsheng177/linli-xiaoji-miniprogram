/* v2.9.15 专项校验：胶囊统一压扁（28px）与文字垂直居中 + 管家档案副标题截断修复 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const xml = rd('pages/index/index.wxml');
const wx = rd('app.wxss');
const js = rd('pages/index/index.js');
const txt = rd('utils/txt.js');
const pkg = JSON.parse(rd('package.json'));

console.log('== v2.9.15 专项校验：胶囊压扁与文字居中 ==');

// [1] 筛选/分类/标签胶囊：统一 28px 扁胶囊 + flex 居中
chk(/\.screen \.chip,\.screen \.av-f,\.screen \.np-chip,\.screen \.np-tag,\.screen \.np-fb-chip,\.screen \.np-f4-chip,\.screen \.v27-cat\{[^}]*display:inline-flex!important;align-items:center!important;justify-content:center!important;[^}]*height:28px!important/.test(wx), '筛选/标签胶囊统一 28px 且 flex 居中');
chk(/\.screen \.chip \.n\{display:inline-flex!important;align-items:center!important;justify-content:center!important;height:14px!important/.test(wx), '胶囊角标数字居中对齐');
chk(/\.screen \.mall-cats \.chip,\.screen \.or-tabs \.chip\{[^}]*height:28px!important/.test(wx), '商城分类/订单状态胶囊同样 28px 居中');

// [2] 分段条内 chip 保持圆角矩形，仅压扁与居中
chk(/\.screen \.seg \.chip\{display:flex!important;align-items:center!important;justify-content:center!important;height:28px!important/.test(wx), '分段条 chip 28px 居中（保持圆角矩形）');
chk(/\.screen #walletBody \.wp-seg \.chip\{height:28px!important/.test(wx), '资产明细分段 chip 28px 居中');

// [3] 页签类胶囊（服务评价/投诉管理/附近抢单/回收接单）
chk(/\.screen \.sr-page \.sr-tab,\.screen \.v27-tab,\.screen \.hr-tab\{[^}]*height:28px!important/.test(wx), '页签类胶囊统一 28px 居中');
chk(/\.screen \.admin-page \.sr-tab,\.screen \.admin-page \.v27-tab\{border-radius:999px!important;height:28px!important/.test(wx), '后台页签同步 28px 圆胶囊');

// [4] 后台顶部分段页签（商品审核/管家审核/积分与归还/用户管理）
chk(/\.screen \.admin-page \.admin-tab\{padding:10rpx 16rpx!important;align-items:center!important\}/.test(wx), '后台分段页签容器收紧内边距');
chk(/\.screen \.admin-page \.admin-tab \.at\{[^}]*display:flex!important;align-items:center!important;justify-content:center!important;[^}]*height:28px!important/.test(wx), '后台分段页签项 28px 居中');

// [5] 表单选项胶囊 / 操作按钮 / 主按钮居中
chk(/\.screen \.np-f4-payway\{[^}]*height:28px!important/.test(wx), '交付/租赁方式选项胶囊 28px 居中');
chk(/\.screen \.abar \.mp-button\{[^}]*display:flex!important;align-items:center!important;justify-content:center!important;height:32px!important/.test(wx), '后台通过/驳回按钮 32px 胶囊且文字居中');
chk(/\.screen \.hr-refresh\{[^}]*height:28px!important/.test(wx), '回收接单刷新按钮 28px 胶囊居中');
chk(/\.screen \.np-f4-primary,\.screen \.np-f4-area-btn,\.screen \.np-f4-step,\.screen \.or-empty-btn,\.screen \.np-fixed-btn,\.screen \.np-empty-btn,\.screen \.nh-hero-btn,\.screen \.mall-goods-btn,\.screen \.np-rc-ok,\.screen \.pp-btn\{[^}]*display:flex!important;align-items:center!important;justify-content:center!important/.test(wx), '主按钮/空态按钮统一 flex 居中（修正字偏上）');
chk(/\.screen \.np-f4-step\{width:30px!important;height:30px!important/.test(wx), '步进圆钮 30px 居中');
chk(/\.screen \.nh-hero-tag\{[^}]*height:24px!important/.test(wx), '首页图头小标签 24px 扁胶囊居中');

// [6] 管家档案副标题截断修复
chk(/\.screen \.hc-admin-s\{white-space:normal!important;overflow:visible!important;text-overflow:clip!important/.test(wx), '管家档案副标题允许换行不再截断');
chk(xml.indexOf('hc-admin-s') >= 0 && xml.indexOf('好评率 {{item.rating') >= 0, '管家档案副标题字段保留');
chk(xml.indexOf("{{item.phone ? ' · '+item.phone : ''}}") < 0, '管家档案副标题去掉冗余手机号，避免挤压换行');
chk(/\.screen \.hc-admin-edit,\.screen \.hc-admin-toggle\{[^}]*height:26px!important/.test(wx), '管家档案修改/上下架小胶囊压扁居中');

// [7] 结构、格式与版本锁
chk(pkg.version === '2.9.25', 'package.json version = 2.9.25');
chk(xml.indexOf('>v2.9.25<') >= 0, '关于行版本同步 v2.9.25');
chk(txt.indexOf('"当前版本 v2.9.25"') >= 0, 'txt 当前版本文案 v2.9.25');
chk(js.indexOf('v2.9.25 业务红线') >= 0, 'index.js 业务红线版本同步 v2.9.25');
chk((xml.match(/<scroll-view/g) || []).length === 67 && (xml.match(/<\/scroll-view>/g) || []).length === 67, '67 个页面 scroll-view 配平');
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'view 标签配平');
chk((xml.match(/\r\n/g) || []).length > 1000 && (xml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml 保持 CRLF');
chk((js.match(/\r\n/g) || []).length > 1000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js 保持 CRLF');
chk((wx.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((wx.match(/\{/g) || []).length === (wx.match(/\}/g) || []).length, 'WXSS 花括号配平');

console.log('v2.9.15 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
