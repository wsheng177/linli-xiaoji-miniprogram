/* v1.8.104 专项校验：统一「我的店铺」→「我的货架」
   1) 旧店铺端（p-shop-manage）前端彻底下线
   2) 「我的」页入口与首页四宫格统一指向 p-shelf
   3) 旧「我的店铺」独有能力「卖出记录」迁移到货架页（金豆口径）
   4) 修复 v1.8.99 遗留 bug：catchtap 直绑方法首参拿不到 id（改为 onTap + data-act 分发）
   5) 商城「群友闲置」与货架表统一数据源 */
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');
let pass = 0, fail = 0;
function chk(name, ok) {
  if (ok) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}
const read = p => fs.readFileSync(path.join(R, p), 'utf8');

const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const acts = read('utils/acts.js');
const ids = read('utils/ids.js');
const cd = read('utils/cloud-data.js');

/* ---------- 1. 版本与基线 ---------- */
const V = pkg.version.split('.').map(Number);
chk('版本号 >= 1.8.104（通用写法）', V[0] > 1 || V[1] > 8 || V[2] >= 104);
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version + '\\n') >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);
chk('index.js CRLF 完整', (js.match(/\r\n/g) || []).length > 5000 && (js.match(/(?<!\r)\n/g) || []).length === 0);
chk('index.wxml CRLF 完整', (wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0);
chk('app.wxss LF 完整', (wxss.match(/\r\n/g) || []).length === 0);
chk('页面容器闭合', (wxml.match(/<scroll-view\b/g) || []).length === (wxml.match(/<\/scroll-view>/g) || []).length);
chk('block 标签闭合', (wxml.match(/<block\b/g) || []).length === (wxml.match(/<\/block>/g) || []).length);
chk('WXSS 大括号平衡', (wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length);

/* ---------- 2. 旧店铺端彻底下线 ---------- */
chk('WXML 无 p-shop-manage 页面', wxml.indexOf('p-shop-manage') < 0);
chk('WXML 无 p-shop-manage 入口', wxml.indexOf('data-p="p-shop-manage"') < 0);
['shopLoad(', 'shopRefresh(', 'shopMyGoods(', 'shopMySales(', 'shopOpenDo(', 'shopPickCat(', 'shopPickCond(', 'shopProductDo(', 'cloudBuy(', 'cloudBuyDo(']
  .forEach(fn => chk('旧店铺方法已删除 ' + fn, js.indexOf(fn) < 0));
['shopCat', 'shopCond', 'myShop', 'shopProducts', 'shopSales']
  .forEach(k => chk('旧店铺 data 字段已删除 ' + k, js.indexOf(k + ':') < 0));
chk('旧店铺游客门禁已移除', js.indexOf("'p-shop-manage':1") < 0);
chk('cloud-data 无 shopOpen 包装', cd.indexOf('shopOpen') < 0);
chk('cloud-data 无 shopOrderBuy 包装', cd.indexOf('shopOrderBuy') < 0);
chk('cloud-data 无 shopMyProducts 包装', cd.indexOf('shopMyProducts') < 0);
chk('cloud-data 无 shopProductSave 包装', cd.indexOf('shopProductSave') < 0);
chk('cloud-data 无 shopSales 包装', cd.indexOf("rpc('jdxj_shop_sales'") < 0);
chk('ids 清理旧店铺 id', ids.indexOf('shopNm') < 0 && ids.indexOf('shopPnm') < 0 && ids.indexOf('shopPrice') < 0 && ids.indexOf('shopIntro') < 0);
chk('WXSS 旧 .sh-wrap 样式已清理', wxss.indexOf('.sh-wrap') < 0);
chk('WXSS 旧 .sh-input 样式已清理', wxss.indexOf('.sh-input') < 0);
chk('WXSS 旧 .sh-goods 样式已清理', wxss.indexOf('.sh-goods') < 0);
chk('WXSS 旧 .sh-sale 样式已清理', wxss.indexOf('.sh-sale ') < 0);
chk('WXSS 保留 .mall-cloud-buy 商城购买按钮', wxss.indexOf('.mall-cloud-buy') >= 0);
chk('WXSS 保留通用弹层 .sheet-reg .sh-t', wxss.indexOf('.sheet-reg .sh-t') >= 0);
chk('WXSS 保留通用弹层 .sheet-reg .sh-btns', wxss.indexOf('.sheet-reg .sh-btns') >= 0);

/* ---------- 3. 入口统一到 p-shelf ---------- */
chk('「我的」页入口指向 p-shelf', wxml.indexOf('data-p="p-shelf"') >= 0);
chk('「我的」页入口标题为「我的货架」', wxml.indexOf('>我的货架</view>') >= 0);
chk('「我的」页入口不再出现「我的店铺」', wxml.indexOf('>我的店铺</view>') < 0);
chk('「我的」页副标题展示真实在售数', wxml.indexOf("onSaleCount ? '在售 ' + onSaleCount + ' 件'") >= 0);
chk('「我的」页副标题空态文案', wxml.indexOf("'上架闲置好物'") >= 0);
chk('index.js 统计在售件数 onSaleCount', js.indexOf('onSaleCount') >= 0);
chk('index.js 进入我的页加载货架', js.indexOf("if (view === 'p-mine') this.loadMyShelf();") >= 0);
chk('群主工作台入口改为我的货架', wxml.indexOf('data-act="260" data-n="2613">我的货架</view>') >= 0);
chk('acts 256 指向 p-shelf', acts.indexOf("openPage('p-shop-manage')") < 0);
chk('acts 首页四宫格 p-shelf 保留', acts.indexOf("openPage('p-shelf')") >= 0);

/* ---------- 4. 卖出记录能力迁移 ---------- */
chk('index.js 有 loadShelfSales 方法', js.indexOf('async loadShelfSales()') >= 0);
chk('index.js data 有 shelfSales', js.indexOf('shelfSales: []') >= 0);
chk('货架页渲染卖出记录区块', wxml.indexOf('我的卖出记录') >= 0);
chk('卖出记录绑定 shelfSales.length', wxml.indexOf('{{shelfSales.length}}') >= 0);
chk('卖出记录展示实收金豆', wxml.indexOf('实收 {{item.net}} 金豆') >= 0);
chk('卖出记录展示佣金', wxml.indexOf('佣金 {{item.commission}}') >= 0);
chk('卖出记录展示买家', wxml.indexOf('买家 {{item.buyer}}') >= 0);
chk('卖出记录空态文案', wxml.indexOf('还没有卖出记录') >= 0);
chk('cloud-data 封装 shelfSales RPC', cd.indexOf("rpc('jdxj_shelf_sales'") >= 0);
chk('cloud-data 导出 shelfSales', cd.indexOf('shelfMy, shelfSales,') >= 0);
chk('进入货架页同时加载商品与卖出记录', js.indexOf("if (view === 'p-shelf') { this.loadMyShelf(); this.loadShelfSales(); }") >= 0);
chk('WXSS 新增 np-f4-n 计数样式', wxss.indexOf('.np-f4-n{') >= 0);

/* ---------- 5. 修复 catchtap 直绑参数 bug ---------- */
const broken = ['shelfBuy', 'editShelf', 'shelfSetStatus', 'mallRedeem', 'adminShip', 'editMallGoods', 'toggleMallGoods', 'callSetStatus', 'cloudBuy'];
broken.forEach(fn => {
  const re = new RegExp('catchtap="' + fn + '"');
  chk('WXML 不再直接 catchtap 绑定 ' + fn + '（首参拿不到 id）', !re.test(wxml));
});
[262, 263, 264, 265, 266, 267, 268, 269, 270].forEach(a => {
  chk('新增 data-act=' + a + ' 动作分发', wxml.indexOf('data-act="' + a + '"') >= 0);
});
chk('acts 新增 openShelfDetail 动作', acts.indexOf('"openShelfDetail()"') >= 0);
chk('acts 新增 shelfBuy 动作', acts.indexOf('"shelfBuy()"') >= 0);
chk('acts 新增 editShelf 动作', acts.indexOf('"editShelf()"') >= 0);
chk('acts 新增 shelfSetStatus 动作', acts.indexOf('"shelfSetStatus()"') >= 0);
chk('acts 新增 mallRedeem 动作', acts.indexOf('"mallRedeem()"') >= 0);
chk('acts 新增 adminShip 动作', acts.indexOf('"adminShip()"') >= 0);
chk('acts 新增 editMallGoods 动作', acts.indexOf('"editMallGoods()"') >= 0);
chk('acts 新增 toggleMallGoods 动作', acts.indexOf('"toggleMallGoods()"') >= 0);
chk('acts 新增 callSetStatus 动作', acts.indexOf('"callSetStatus()"') >= 0);
chk('execOne 支持 openShelfDetail 带 id', js.indexOf("case 'openShelfDetail': this.openShelfDetail(String(ds.id || ''))") >= 0);
chk('execOne 支持 shelfBuy 带 id', js.indexOf("case 'shelfBuy': this.shelfBuy(String(ds.id || ''))") >= 0);
chk('execOne 支持 shelfSetStatus 带 id+st', js.indexOf("case 'shelfSetStatus': this.shelfSetStatus(String(ds.id || ''), String(ds.st || ''))") >= 0);
chk('execOne 支持 callSetStatus 带 id+st', js.indexOf("case 'callSetStatus': this.callSetStatus(String(ds.id || ''), String(ds.st || ''))") >= 0);

/* ---------- 6. 商城与货架数据源统一 ---------- */
chk('商城云端商品读货架表', js.indexOf('CLOUD.shelfProducts.list({ pageSize: 20 })') >= 0);
chk('商城云端商品只展示在售', js.indexOf("(r.status || '') === 'ON_SALE'") >= 0);
chk('商城云端价格取 price_grams', js.indexOf('price: Number(r.price_grams) || 0') >= 0);
chk('商城云端价格单位为金豆', wxml.indexOf('{{item.price}} 金豆') >= 0);
chk('商城云端空态引导去我的货架', wxml.indexOf('可去「我的货架」发布') >= 0);
chk('首页商品位仍读货架表', js.indexOf('CLOUD.shelfProducts.list({ pageSize: 12 })') >= 0);

console.log('\n' + (fail ? 'FAIL=' + fail : 'ALL PASS') + ' (pass=' + pass + ')');
process.exit(fail ? 1 : 0);
