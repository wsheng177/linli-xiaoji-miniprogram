/* v1.8.104 改写：v1.8.68 店铺端专项校验 → 旧店铺端「已下线并统一到我的货架」回归校验
   保留原脚本的防回归价值（确认旧功能确实下线、没有残留），并锁定统一后的新口径。
   用法：node tools/check_v1868.js，全部 PASS 退出码 0 */
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');
let fail = 0, pass = 0;
function chk(name, ok) {
  if (ok) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}
const js = fs.readFileSync(path.join(R, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(R, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(R, 'app.wxss'), 'utf8');
const cd = fs.readFileSync(path.join(R, 'utils/cloud-data.js'), 'utf8');
const ids = fs.readFileSync(path.join(R, 'utils/ids.js'), 'utf8');
const acts = fs.readFileSync(path.join(R, 'utils/acts.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(R, 'package.json'), 'utf8'));

/* 版本 */
const V = pkg.version.split('.').map(Number);
chk('版本号 >= 1.8.104（通用写法）', V[0] > 1 || V[1] > 8 || V[2] >= 104);
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version + '\\n') >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);

/* ---------- 旧店铺端前端已下线（v1.8.104） ---------- */
chk('WXML 无 p-shop-manage 页面', wxml.indexOf('p-shop-manage') < 0);
chk('WXML 无「我的店铺」标题', wxml.indexOf('>我的店铺</view>') < 0);
chk('WXML 无旧店铺表单 id', wxml.indexOf('id="shopNm"') < 0 && wxml.indexOf('id="shopPnm"') < 0 && wxml.indexOf('id="shopPrice"') < 0 && wxml.indexOf('id="shopIntro"') < 0);
chk('WXML 无旧店铺 chips 三元', wxml.indexOf('shopCat===') < 0 && wxml.indexOf('shopCond===') < 0);
chk('WXML 无旧商品照上传位 data-act=257', wxml.indexOf('data-act="257"') < 0);
['shopLoad(', 'shopRefresh(', 'shopMyGoods(', 'shopMySales(', 'shopOpenDo(', 'shopPickCat(', 'shopPickCond(', 'shopProductDo(', 'cloudBuy(', 'cloudBuyDo(']
  .forEach(fn => chk('旧店铺方法已删除 ' + fn, js.indexOf(fn) < 0));
chk('旧店铺 data 字段已清空', js.indexOf('myShop: null') < 0 && js.indexOf('shopProducts: []') < 0 && js.indexOf('shopSales: []') < 0);
chk('旧店铺游客门禁已移除', js.indexOf("'p-shop-manage':1") < 0);
chk('旧店铺 sheet 分发已移除', js.indexOf("sheetAction: 'shopBuy'") < 0);

/* ---------- 云端：旧店铺 RPC 前端封装下线（云端表与 RPC 保留以便回退） ---------- */
chk('cloud-data 无 shopOpen 封装', cd.indexOf('function shopOpen') < 0 && cd.indexOf("rpc('jdxj_shop_open'") < 0);
chk('cloud-data 无 shopProductSave 封装', cd.indexOf('function shopProductSave') < 0 && cd.indexOf("rpc('jdxj_shop_product_save'") < 0);
chk('cloud-data 无 shopOrderBuy 封装', cd.indexOf('function shopOrderBuy') < 0 && cd.indexOf("rpc('jdxj_shop_order_buy'") < 0);
chk('cloud-data 无 shopMyProducts 封装', cd.indexOf('function shopMyProducts') < 0 && cd.indexOf("rpc('jdxj_shop_my_products'") < 0);
chk('cloud-data 无 shopSales 封装', cd.indexOf('function shopSales') < 0 && cd.indexOf("rpc('jdxj_shop_sales'") < 0);
chk('cloud-data 导出不再含旧店铺 RPC', cd.indexOf('shopOpen, shopProductSave') < 0 && cd.indexOf('shopMyProducts, shopSales') < 0);
chk('cloud-data 仍保留 shops 表封装（便于回退）', cd.indexOf("table: 'jdxj_shops'") >= 0);

/* ---------- 资源表清理 ---------- */
chk('ids 已移除 shopNm', ids.indexOf('shopNm') < 0);
chk('ids 已移除 shopPnm/shopPrice', ids.indexOf('shopPnm') < 0 && ids.indexOf('shopPrice') < 0);
chk('ids 已移除 shopIntro', ids.indexOf('shopIntro') < 0);
chk('acts 256 已改指 p-shelf', acts.indexOf("openPage('p-shop-manage')") < 0);
chk('acts 首页四宫格 p-shelf 保留', acts.indexOf("openPage('p-shelf')") >= 0);

/* ---------- 统一后的新口径：全部收敛到「我的货架」 ---------- */
chk('「我的」页入口指向 p-shelf', wxml.indexOf('data-p="p-shelf"') >= 0);
chk('「我的」页入口标题为「我的货架」', wxml.indexOf('>我的货架</view>') >= 0);
chk('「我的」页入口副标题为真实在售数', wxml.indexOf("onSaleCount ? '在售 ' + onSaleCount + ' 件'") >= 0);
chk('货架页存在', wxml.indexOf("cur==='p-shelf'") >= 0);
chk('货架页有卖出记录区块（承接旧能力）', wxml.indexOf('我的卖出记录') >= 0);
chk('卖出记录绑定 shelfSales', wxml.indexOf('{{shelfSales.length}}') >= 0);
chk('卖出记录为金豆口径', wxml.indexOf('实收 {{item.net}} 金豆') >= 0);
chk('cloud-data 封装货架卖出记录 RPC', cd.indexOf("rpc('jdxj_shelf_sales'") >= 0);
chk('cloud-data 导出 shelfSales', cd.indexOf('shelfMy, shelfSales,') >= 0);
chk('商城云端商品与货架同源（读 jdxj_shelf_products）', js.indexOf('CLOUD.shelfProducts.list({ pageSize: 20 })') >= 0);
chk('商城云端价格口径为金豆', wxml.indexOf('{{item.price}} 金豆') >= 0);

/* ---------- 样式 ---------- */
chk('旧 .sh-wrap 样式已清理', wxss.indexOf('.sh-wrap') < 0);
chk('旧 .sh-input 样式已清理', wxss.indexOf('.sh-input') < 0);
chk('旧 .sh-goods/.sh-sale 样式已清理', wxss.indexOf('.sh-goods') < 0 && wxss.indexOf('.sh-sale ') < 0);
chk('保留 .mall-cloud-buy 商城购买按钮样式', wxss.indexOf('.mall-cloud-buy') >= 0);
chk('保留通用弹层 .sheet-reg .sh-t/.sh-body/.sh-btns', wxss.indexOf('.sheet-reg .sh-t') >= 0 && wxss.indexOf('.sheet-reg .sh-body') >= 0 && wxss.indexOf('.sheet-reg .sh-btns') >= 0);
chk('app.wxss 无 CRLF', !(wxss.match(/\r\n/g) || []).length);

/* ---------- CRLF 完整性 ---------- */
chk('index.js CRLF', (js.match(/\r\n/g) || []).length > 5000 && !(js.match(/[^\r]\n/g) || []).length);
chk('index.wxml CRLF', (wxml.match(/\r\n/g) || []).length > 800 && !(js.match(/[^\r]\n/g) || []).length);

console.log('\n' + (fail ? 'FAIL=' + fail : 'ALL PASS') + ' (pass=' + pass + ')');
process.exit(fail ? 1 : 0);
