/* v1.8.103 专项校验：小集商城收窄为「官方礼品 · 金豆兑换」，去掉邻里货架/排队/余额支付 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const cloud = read('utils/cloud-data.js');
const txt = require(path.join(root, 'utils/txt.js'));
let pass = 0;
function chk(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}
function block(start, end) {
  const a = wxml.indexOf(start), b = wxml.indexOf(end, a);
  chk(a >= 0 && b > a, '区块定位成功: ' + start);
  return wxml.slice(a, b);
}

console.log('\n[1] 版本与文件基线');
chk(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式合法（当前 ' + pkg.version + '）');
chk(js.indexOf('版本 v' + pkg.version + '\\n') >= 0, '关于弹窗版本串一致');
chk(wxml.indexOf('>v' + pkg.version + '<') >= 0, '关于页版本串一致');
chk(txt.indexOf('当前版本 v' + pkg.version) >= 0, '文案版本串一致');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整');
chk((js.match(/\r\n/g) || []).length > 6000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整');

console.log('\n[2] 入口文案只讲官方礼品与金豆兑换');
chk(txt[21] === '小集商城' && txt[22] === '官方礼品 · ' && txt[23] === '金豆兑换 · ' && txt[24] === '数量有限', '商城入口文案改为官方礼品/金豆兑换/数量有限');
const desc = [22, 23, 24].map(i => txt[i]).join('');
chk(desc.indexOf('邻里') < 0 && desc.indexOf('余额') < 0 && desc.indexOf('快递') < 0, '入口描述不再含邻里货架/余额/快递');

console.log('\n[3] 商城页面只剩官方礼品兑换');
const gifts = block("<!-- 小集商城：仅官方礼品金豆兑换 -->", "<!-- 礼品下单：真实收件地址 + 金豆支付 -->");
chk(gifts.indexOf('data-act="266"') >= 0 && gifts.indexOf('立即兑换') >= 0, '礼品卡直接金豆兑换（v1.8.104 起走 onTap+data-act=266 分发）');
chk(gifts.indexOf('{{item.price}} 金豆') >= 0, '礼品价格以金豆显示');
chk(!/邻里货架|mallGiftTab|mallQueue|排队叫号|toggleFavMall|钱包|余额/.test(gifts), '商城页已移除邻里货架/排队/余额/收藏等无关功能');
chk(gifts.indexOf('isAdmin') >= 0 && gifts.indexOf('goMallAdmin') >= 0, '管理员礼品维护入口保留');
chk(gifts.indexOf('我的兑换订单') >= 0, '兑换订单记录保留');

const checkout = block("<!-- 礼品下单：真实收件地址 + 金豆支付 -->", "<!-- 我的兑换订单 -->");
chk(checkout.indexOf('确认兑换 · 金豆支付') >= 0 && checkout.indexOf('{{checkoutTotal}} 金豆') >= 0, '下单页改为金豆支付');
chk(checkout.indexOf('goExchangePage') < 0 && checkout.indexOf('余额不足') < 0 && checkout.indexOf('叫号') < 0, '下单页去掉余额兑换与叫号提示');

const orders = block("<!-- 我的兑换订单 -->", "<!-- 我的货架 -->");
chk(orders.indexOf('{{item.price_grams}} 金豆') >= 0 && orders.indexOf('price_cash') < 0, '订单页以金豆展示且不再显示现金价');

const admin = block("<!-- 管理员商城后台：礼品管理 + 订单发货 -->", "<!-- 浏览足迹 -->");
chk(admin.indexOf('data-t="goods"') >= 0 && admin.indexOf('data-t="orders"') >= 0 && admin.indexOf('data-t="queue"') < 0, '后台只剩礼品管理与订单发货');
chk(admin.indexOf('兑换金豆') >= 0 && admin.indexOf('{{item.price}} 金豆') >= 0, '后台价格口径改为金豆');

console.log('\n[4] JS 与云调用改造');
chk(js.indexOf("case 'mallRedeem'") >= 0 && js.indexOf('async mallRedeem(id)') >= 0, '点击事件直达兑换，不再排队');
const lm = js.slice(js.indexOf('  async loadMallData() {'), js.indexOf('  async mallQueue(id) {'));
chk(lm.indexOf('price_grams') >= 0 && lm.indexOf('CLOUD.shelfProducts.list') < 0 && lm.indexOf('CLOUD.mallQueue.list') < 0, '礼品列表只读云礼品与本人订单，按金豆计价');
const so = js.slice(js.indexOf('  async submitMallOrder() {'), js.indexOf('  async goMallOrders() {'));
chk(so.indexOf('CLOUD.mallOrderRedeem') >= 0 && so.indexOf('CLOUD.mallOrderBuy') < 0, '下单走金豆兑换 RPC');
chk(so.indexOf("'new_grams'") >= 0 && so.indexOf('this.data.cash') >= 0, '兑换后按新金豆刷新资产、现金不变');
chk(js.indexOf("kindText: '商城礼品'") >= 0 && js.indexOf("priceText: Number(p.price_grams).toFixed(2) + ' 金豆'") >= 0, '收藏页商城礼品按金豆显示');

console.log('\n[5] 云调用包装');
chk(cloud.indexOf('async function mallOrderRedeem(') >= 0 && cloud.indexOf("rpc('jdxj_mall_order_redeem'") >= 0, '前端包装调用 jdxj_mall_order_redeem');
chk(cloud.indexOf('mallOrderBuy, mallOrderRedeem, mallOrderList') >= 0, '兑换包装已导出');

console.log('\n[6] 结构完整性');
const stack = [];
let bad = 0;
for (const m of wxml.matchAll(/<((\/)?)(view|scroll-view|block|text|image|input|button|textarea|swiper|swiper-item)\b[^>]*?(\/?)>/g)) {
  const c = m[2], t = m[3], sc = m[4];
  if (['image', 'input'].includes(t) || sc === '/') continue;
  if (c) { if (stack[stack.length - 1] === t) stack.pop(); else bad++; }
  else stack.push(t);
}
chk(bad === 0 && stack.length === 0, 'WXML 标签栈平衡');
console.log('\nALL PASS v1.8.103 官方礼品金豆兑换');
