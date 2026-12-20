/* v2.9.2 专项校验：审核报告修复（订单中心 + 我的页 + 交易安全） */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
function chk(ok, name) { if (ok) { pass++; } else { fail++; console.log('FAIL:', name); } }

const js = rd('pages/index/index.js');
const xml = rd('pages/index/index.wxml');
const wxss = rd('app.wxss');
const cd = rd('utils/cloud-data.js');
const acts = rd('utils/acts.js');
const actsArr = require(path.join(root, 'utils/acts.js'));
const txtSrc = rd('utils/txt.js');
const pkg = JSON.parse(rd('package.json'));
const txt = require(path.join(root, 'utils/txt.js'));
const cnt = (s, sub) => s.split(sub).length - 1;

// [1] 版本统一
chk(/^2\.9\.\d+$/.test(pkg.version), 'package.json = 2.9.x');
chk(/版本 v2\.9\.\d+\\n/.test(js), '关于弹窗版本 v2.9.x');
chk(/>v2\.9\.\d+</.test(xml), '关于行版本 v2.9.x');
chk(/当前版本 v2\.9\.\d+/.test(txtSrc), 'txt 版本文案 v2.9.x');
chk(/v2\.9\.\d+ 业务红线/.test(js), '业务红线注释版本 v2.9.x');

// [2] 我的页确定性修复
chk(xml.includes("{{isAdmin?'管理员':(isGroupOwner?'小集管家':'社区业主')}}"), '身份标签按角色渲染');
chk(xml.includes('{{orderCounts.PENDING_HOST}}'), '订单角标绑定真实统计');
chk(xml.includes('{{noticeUnread ? noticeUnread + \' 条未读\' : \'暂无未读\'}}'), '未读消息绑定真实统计');
chk(xml.includes('wx:if="{{isGroupOwner||isAdmin}}" class="{{cls[502]}}"'), '管家工作台按角色显示');
chk(xml.includes('{{hostStatsText}}'), '管家待处理数改为真实统计');
chk(xml.includes('<view class="{{cls[519]}}">›</view>'), '地址行右侧改为箭头');
chk(txt[1271] === '常见问题 · 意见反馈 · 联系客服', '帮助与反馈副标题修正');
chk(xml.includes('{{txt[1282]}}</view><view class="{{cls[2404]}}">{{txt[1283]}}'), '设置行标题/副标题修正');
chk(txt[1282] === '设置' && txt[1283] === '通知与隐私', '设置文案索引正确');

// [3] 统一订单中心
const o = xml.indexOf("cur==='p-orders'"), oe = xml.indexOf('</scroll-view>', o);
const orders = xml.slice(o, oe);
chk(orders.includes('class="oc-seg"') && orders.includes('数据-tab="RENT"') === false && orders.includes('data-tab="RENT"'), '订单中心分段控件存在');
chk(orders.includes('{{item.n}}<text wx:if="{{rentCounts[item.k]}}"'), '租赁状态带真实数量');
chk(orders.includes('wx:for="{{mallMyOrders}}"') && orders.includes('item.rentStatus'), '租赁订单读取云端 mallMyOrders');
chk(orders.includes('wx:for="{{myOrders}}"'), '回收订单保留本地兼容');
chk(js.includes('_normalizeMallOrder(x)') && js.includes('_recalcOrderCounts()'), '订单状态映射与统计方法存在');
chk(js.includes('switchOrderCenter(e)') && js.includes('switchRentOrderTab(e)'), '订单中心切换方法存在');
chk(js.indexOf("view === 'p-mall-orders' || view === 'p-orders'") >= 0, '进入订单页加载云端租赁单');
chk((acts.match(/openPage\('p-orders','RENT:/g) || []).length === 5, '我的页 5 个订单入口统一进订单中心');

// [4] 取消退款与租期
chk(js.indexOf('|| mine.filter(x => x.st !== \'CANCELLED\')[0]') < 0, '取消订单危险兜底已删除');
chk(js.includes('_cancelOrderBusy'), '取消订单处理锁存在');
chk(js.includes('points: Number(amount), cash: 0'), '退款流水改 points 字段');
chk(js.includes('const cash = Number(f.points) || Number(f.cash) || 0'), '流水展示兼容 points 与旧 cash');
const aft = js.slice(js.indexOf('  _afterRentSuccess(cg, payLabel, rpc) {'), js.indexOf('  async goMallOrders(', js.indexOf('  _afterRentSuccess(cg, payLabel, rpc) {')));
chk(aft.includes("_rpcString(rpc, 'rent_due_at')"), '到期提醒以云端 rent_due_at 为准');
chk(aft.indexOf('Date.now() + days') < 0, '到期提醒不再按下单时间计算');
chk(xml.indexOf('catchtap="checkoutQty"') < 0 && xml.indexOf('>租赁数量<') < 0, '无效数量步进器已删除');
chk(xml.indexOf('积分/期') < 0 && xml.indexOf('积分/天') >= 0, '计费单位统一为积分/天');

// [5] 交易安全
chk(js.includes('submittingMallOrder: false') && js.includes('this._submittingMallOrder'), '下单提交锁存在');
chk(xml.includes('{{submittingMallOrder?\'disabled\':\'\'}}'), '主按钮禁用态绑定');
chk(js.includes('_ensureClientOrderNo()'), '客户端幂等键生成方法存在');
chk(cd.includes('p_client_order_no: String(x.clientOrderNo || \'\')'), '云接口透传幂等键');
chk(js.includes('_resolvePayConfirm(cf, clientOrderNo'), '支付确认失败查单兜底存在');
chk(cd.includes("rpc('jdxj_mall_order_query'") && cd.includes('mallOrderQuery,'), '查单 RPC 桩与导出存在');
chk(js.includes('payPendingOrderNo'), '支付结果待确认态存在');

// [6] 格式与数据锁
const jcr = (js.match(/\r\n/g) || []).length, jlf = (js.match(/\n/g) || []).length;
chk(jcr === jlf && jcr > 6500, 'index.js 保持 CRLF');
const xcr = (xml.match(/\r\n/g) || []).length, xlf = (xml.match(/\n/g) || []).length;
chk(xcr === xlf && xcr > 1100, 'index.wxml 保持 CRLF');
chk((wxss.match(/\r/g) || []).length === 0, 'app.wxss 保持 LF');
chk(Array.isArray(txt) && txt.length === 1285, 'txt.js 元素数 1285');
chk(Array.isArray(actsArr) && actsArr.length === 272, 'acts.js 元素数 272');
chk(cnt(xml, '<view') === cnt(xml, '</view>'), 'WXML view 标签配平');
chk(cnt(xml, '{{') === cnt(xml, '}}'), 'WXML 插值括号配平');

console.log('v2.9.2 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
