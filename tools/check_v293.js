/* v2.9.3 专项校验：截图复核报告修复（P0 运行 bug + P1 排版统一 + P2 体验） */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const js = rd('pages/index/index.js');
const xml = rd('pages/index/index.wxml');
const wx = rd('app.wxss');
const app = rd('app.js');
const pkg = JSON.parse(rd('package.json'));
const readme = rd('README.md');

console.log('== v2.9.3 专项校验 ==');

// [P0] 运行 bug
chk(!/const vt = vf\s*===/.test(js), 'vf 未定义语句已删除');
chk(!/\bvf\b/.test(js), 'JS 中无残留 vf 变量');
chk(/onError\(err\)/.test(app) && /onUnhandledRejection\(res\)/.test(app), 'app.js 全局异常监听存在');
chk(/npm ci/.test(readme) && /构建 npm/.test(readme), 'README 补充 npm ci + 构建 npm 步骤');

// [P0] 我的页安全区 + 角标（v2.9.11 顶部胶囊已移除，功能并入下方模块）
chk(xml.indexOf('class="mine-top-safe"') < 0 && !/mine-top-safe/.test(wx), '顶部胶囊容器与样式已移除（v2.9.11）');
chk(/var\(--cap/.test(wx), '安全区 --cap 变量仍在其他头图使用');
chk(xml.indexOf('orderCounts.PENDING_HOST') >= 0 && xml.indexOf('orderCounts.TO_DELIVER') >= 0, '角标 PENDING_HOST/TO_DELIVER 字段存在');
chk(xml.indexOf('class="or-badge">{{orderCounts.TO_DELIVER}}') >= 0, '待线下交付绑定 TO_DELIVER');
chk(xml.indexOf('class="or-badge">{{orderCounts.DONE}}') >= 0, '已完成绑定 DONE');
chk(xml.indexOf('class="or-badge">{{orderCounts.AFTER_SALE}}') >= 0, '售后绑定 AFTER_SALE');
// v2.9.12 我的页订单快捷块(mOrders/data-act 34-37)已移除：功能由订单页 p-orders 的租赁/回收 tab 覆盖
chk(xml.indexOf('id="mOrders"') < 0 && xml.indexOf('data-act="34"') < 0, '我的页订单快捷块已移除（v2.9.12）');
chk(xml.indexOf('id="mCells"') >= 0, '我的页常用区保留');

// [P1] 商城双列商品卡
chk(xml.indexOf('class="mall-goods-card"') >= 0, '商城商品卡用字面量 class');
chk(xml.indexOf('class="mall-goods-img"') >= 0, '商品图铺满容器');
chk(xml.indexOf('data-act="262"') >= 0, '商品卡 data-act=262 保留');
chk(xml.indexOf('class="mall-trust"') < 0, '静态卖点标签层已移除（v2.9.9，仅保留两层真筛选）');
chk(xml.indexOf('class="mall-empty-acts"') < 0, '空状态无效跳首页入口已移除（v2.9.6）');
chk(/\.mall-goods-img\{[^}]*height:300rpx/.test(wx), '商品图 1:1 纵向（300rpx）');
chk(/\.mall-goods-name\{[^}]*-webkit-line-clamp:2/.test(wx), '商品名两行截断');
chk(!/width:66px;height:66px/.test(xml.slice(xml.indexOf('mall-goods-card'), xml.indexOf('mall-goods-card') + 1200)), '商品卡无 66px 小图内联');

// [P1] 订单中心卡片
chk(/openRentOrderDetail\s*\(e\)/.test(js) && xml.indexOf('catchtap="openRentOrderDetail"') >= 0, '租赁卡点击进详情');
chk(/data-id="\{\{item\.bizId\}\}"/.test(xml), '订单卡携带订单号');
chk(/toggleRentMore\s*\(\)/.test(js) && /rentMoreOpen/.test(js), '状态筛选更多展开方法存在');
chk(/rentTabsPrimary/.test(js) && /rentTabsMore/.test(js), '状态筛选拆分为高频+更多');
chk(xml.indexOf('class="or-thumb"') >= 0, '订单卡含缩略图');
chk(xml.indexOf('class="or-price"') >= 0, '订单卡含金额区');
chk(/\.or-tabs-scroll::after/.test(wx), '状态横滑渐隐存在');

// [P1] 视觉统一
chk(/\.tabbar \.tab\.on \.mp-img\{filter/.test(wx), '底部导航选中图标统一染色');
chk(/\.or-card \.or-thumb/.test(wx), '订单缩略图样式存在');

// 结构 / 版本
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'WXML view 配平');
chk((xml.match(/<block/g) || []).length === (xml.match(/<\/block>/g) || []).length, 'WXML block 配平');
chk((xml.match(/\{\{/g) || []).length === (xml.match(/\}\}/g) || []).length, 'WXML mustache 配平');
const jb = fs.readFileSync(path.join(ROOT, 'pages/index/index.js'));
chk(jb.toString().includes('\r\n'), 'index.js 保持 CRLF');
chk(/^2\.9\.(\d+|10)$/.test(pkg.version), 'package.json = 2.9.3~2.9.10');
chk(/>v2\.9\.(\d+|10)</.test(xml), '关于行版本 v2.9.3~2.9.10');

console.log('v2.9.3 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
