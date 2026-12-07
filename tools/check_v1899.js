/* 四大入口真化专项校验：呼叫上门 / 小集商城 / 我的货架 / 我的收藏 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
const chk = (ok, msg) => { if (ok) pass++; else { fail++; console.log('FAIL ' + msg); } };
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const acts = read('utils/acts.js');
const cloud = read('utils/cloud-data.js');

/* 1. 版本与文件基线 */
chk(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式合法（当前 ' + pkg.version + '）');
chk(js.indexOf('版本 v' + pkg.version + '\\n') >= 0, '关于弹窗版本串一致');
chk(wxml.indexOf('>v' + pkg.version + '<') >= 0, '关于页版本串一致');
chk(txt.indexOf('当前版本 v' + pkg.version) >= 0, '文案版本串一致');
chk((js.match(/\r\n/g) || []).length > 6000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整');
chk((wxss.match(/\r\n/g) || []).length === 0, 'app.wxss LF 完整');
chk((wxml.match(/<scroll-view\b/g) || []).length === (wxml.match(/<\/scroll-view>/g) || []).length, '页面容器闭合');
chk((wxml.match(/<block\b/g) || []).length === (wxml.match(/<\/block>/g) || []).length, 'block 标签闭合');

/* 2. 四宫格：动作 / 文案 / 入口 */
const gridStart = wxml.indexOf('id="bigGrid"');
const gridEnd = wxml.indexOf('cls[68]', gridStart);
const grid = wxml.slice(gridStart, gridEnd);
['258', '259', '260', '261'].forEach((n, i) => chk(grid.indexOf('data-act="' + n + '"') >= 0, '四宫格第 ' + (i + 1) + ' 格动作 ' + n));
chk(acts.indexOf("openPage('p-call')") >= 0 && acts.indexOf("openPage('p-mall-gifts')") >= 0
  && acts.indexOf("openPage('p-shelf')") >= 0 && acts.indexOf("openPage('p-favorites')") >= 0, 'ACTS 四个新动作存在');
[['呼叫上门', 17], ['小集商城', 21], ['我的货架', 25], ['我的收藏', 29], ['邻里货架', 33]].forEach(([v, i]) => {
  chk(txt.indexOf('"' + v + '"') >= 0, '金刚区文案含 ' + v + '（索引 ' + i + '）');
});

/* 3. 新页面 WXML */
['p-call', 'p-call-manage', 'p-mall-gifts', 'p-mall-checkout', 'p-mall-orders', 'p-shelf', 'p-shelf-detail', 'p-mall-admin']
  .forEach(id => chk(wxml.indexOf("wx:if=\"{{cur==='" + id + "'}}\"") >= 0, '页面 ' + id + ' 存在'));
chk(wxml.indexOf('catchtap="submitCall"') >= 0 && wxml.indexOf('catchtap="togCallSync"') >= 0, '呼叫表单与群聊同步开关绑定');
/* v1.8.104 起：mallRedeem / adminShip / shelfBuy 等带参方法统一改为 onTap + data-act 分发
   （catchtap 直绑时微信传入的是事件对象，取不到 dataset.id） */
chk(wxml.indexOf('data-act="266"') >= 0 && wxml.indexOf('data-act="267"') >= 0, '商城金豆兑换与管理员发货绑定');
chk(wxml.indexOf('catchtap="saveShelfProduct"') >= 0 && wxml.indexOf('data-act="263"') >= 0, '货架上架与金豆购买绑定');
chk(wxml.indexOf('kindText') >= 0 && wxml.indexOf('catchtap="openFavDetail"') >= 0, '收藏页按类型展示并可打开');
chk(wxml.indexOf('{{item.unit||"¥"}}{{item.price}}') >= 0, '首页商品位支持金豆单位');
chk(wxml.indexOf('np-home-shelf-empty') >= 0, '首页货架空态存在');

/* 4. 游客门禁与 JS 方法 */
['p-call', 'p-call-manage', 'p-shelf', 'p-mall-checkout', 'p-mall-orders', 'p-mall-admin']
  .forEach(id => chk(js.indexOf("'" + id + "':1") >= 0, '私有页 ' + id + ' 游客门禁'));
['submitCall(', 'loadMyCalls(', 'loadHostCalls(', 'callSetStatus(', 'loadMallData(', 'mallQueue(',
 'submitMallOrder(', 'saveShelfProduct(', 'shelfBuy(', 'loadAdminData(', 'adminCall(', 'adminShip(',
 'refreshFavorites(', 'refreshHomePicks(', '_requireAdmin(', 'mallAdminBootstrap()']
  .forEach(fn => chk(js.indexOf(fn) >= 0, '方法存在 ' + fn));

/* 5. 云服务封装：表 + RPC */
['jdxj_pickup_calls', 'jdxj_shelf_products', 'jdxj_mall_goods', 'jdxj_mall_queue', 'jdxj_mall_orders']
  .forEach(t => chk(cloud.indexOf("table: '" + t + "'") >= 0, '云表封装 ' + t));
['jdxj_pickup_list', 'jdxj_pickup_set_status', 'jdxj_shelf_buy', 'jdxj_shelf_my',
 'jdxj_mall_goods_save', 'jdxj_mall_queue_join', 'jdxj_mall_queue_call', 'jdxj_mall_order_buy',
 'jdxj_mall_order_ship', 'jdxj_my_mall_orders', 'jdxj_mall_admin_bootstrap']
  .forEach(r => chk(cloud.indexOf("cloud.database.rpc('" + r + "'") >= 0, 'RPC 封装 ' + r));
['pickupCalls', 'shelfProducts', 'mallGoods', 'mallQueue', 'mallOrders', 'shelfBuy', 'mallGoodsSave',
 'mallOrderBuy', 'mallOrderShip', 'mallAdminBootstrap'].forEach(n => chk(cloud.indexOf(n + ',') >= 0, 'cloud-data 导出 ' + n));

/* 6. 业务规则：群聊同步、抽佣 10%、排队与管理员限制 */
chk(js.indexOf("【呼叫上门】") >= 0 && js.indexOf('this.pushChatMsg(') >= 0, '呼叫上门同步到站内群聊');
chk(wxml.indexOf('平台 / 群主佣金') >= 0 && js.indexOf('0.10') >= 0, '货架交易 10% 抽佣文案与逻辑');
chk(wxml.indexOf('礼品数量有限，兑换后由管理员发货') >= 0, '商城金豆兑换发货说明');
chk(js.indexOf("role === 'owner' || role === 'admin'") >= 0, '商城后台仅 owner/admin');
chk(js.indexOf("NOT IN ('owner','admin')") < 0, '前端无绕过管理员判断');
chk(wxml.indexOf('仅平台管理员可发布 / 下架礼品') >= 0, '后台权限提示');
chk(js.indexOf('ALTER COLUMN role') < 0, '前端不改数据库结构');

/* 7. 样式：输入框高度铁律 */
chk(/\.np-f4-input\s*\{[^}]*height:\s*38px[^}]*line-height:\s*38px/.test(wxss), 'np-f4-input 高度 38px');
chk(/\.np-f4-area\s*\{[^}]*min-height:\s*74px[^}]*line-height:/.test(wxss), 'np-f4-area 行高完整');
chk(/\.np-f4-tab\.on\{[^}]*border-bottom:2px solid #E1251B/.test(wxss), '商城 Tab 选中态');
chk((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');

console.log('check_v1899:', pass, 'pass,', fail, 'fail');
if (fail) process.exit(1);
