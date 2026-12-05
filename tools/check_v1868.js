/* v1.8.68 专项校验：模式二店铺端（开店/上架/钱包余额购买/抽佣/卖出记录）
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
chk('版本号 >= 1.8.68（通用写法）', V[0] > 1 || V[1] > 8 || V[2] >= 68);
chk('index.js 版本串一致', js.indexOf('版本 v' + pkg.version) >= 0);
chk('wxml 关于版本一致', wxml.indexOf('>v' + pkg.version + '<') >= 0);

/* 云访问层 */
chk('shops 表封装', cd.indexOf("table: 'jdxj_shops'") >= 0);
chk('shopOpen RPC', cd.indexOf("rpc('jdxj_shop_open'") >= 0);
chk('shopProductSave RPC', cd.indexOf("rpc('jdxj_shop_product_save'") >= 0);
chk('shopOrderBuy RPC', cd.indexOf("rpc('jdxj_shop_order_buy'") >= 0);
chk('shopMyProducts RPC', cd.indexOf("rpc('jdxj_shop_my_products')") >= 0);
chk('shopSales RPC', cd.indexOf("rpc('jdxj_shop_sales')") >= 0);
chk('cloud-data 导出', cd.indexOf('shopOpen, shopProductSave, shopOrderBuy, shopMyProducts, shopSales') >= 0);

/* 资源表 */
chk('ids shopNm', ids.indexOf('"shopNm": 2607') >= 0);
chk('ids shopPnm/shopPrice', ids.indexOf('"shopPnm": 2611') >= 0 && ids.indexOf('"shopPrice": 2612') >= 0);
chk('act256 店铺入口', acts.indexOf("openPage('p-shop-manage')") >= 0);
chk('act257 商品照上传', acts.indexOf("upAdd(this,'商品照')") >= 0);

/* index.js 行为 */
chk('游客门禁 p-shop-manage', js.indexOf("'p-shop-manage':1,") >= 0);
chk('data 店铺字段', js.indexOf("shopCat: '', shopCond: '', myShop: null, shopProducts: [], shopSales: []") >= 0);
chk('onLoad 店铺加载钩子', js.indexOf("if (view === 'p-shop-manage') this.shopLoad();") >= 0);
chk('shopLoad 方法', js.indexOf('async shopLoad(silent)') >= 0);
chk('shopOpenDo 方法', js.indexOf('async shopOpenDo()') >= 0);
chk('shopProductDo 上架', js.indexOf('async shopProductDo()') >= 0);
chk('cloudBuy 确认弹层', js.indexOf("sheetAction: 'shopBuy'") >= 0);
chk('cloudBuyDo 云端扣款', js.indexOf('CLOUD.shopOrderBuy(b.id)') >= 0);
chk('余额不足引导兑换', js.indexOf('先把小金豆兑换成余额吧') >= 0);
chk('自购拦截提示', js.indexOf('这是你自己店里的宝贝') >= 0);
chk('佣金入账提示', js.indexOf('卖家已入账 ¥') >= 0);
chk('照片 base64 封顶', js.split('shopProductDo').length > 1 && js.indexOf('b64.length <= 250000') >= 0);
chk('ops 留痕 SHOP_OPEN/GOODS', js.indexOf("'SHOP_OPEN'") >= 0 && js.indexOf("'SHOP_GOODS'") >= 0);
chk('sheetOk 分发 shopBuy', js.indexOf("this.cloudBuyDo()") >= 0);

/* wxml */
chk('店铺面板存在', wxml.indexOf("cur==='p-shop-manage'") >= 0);
chk('开通表单绑定', wxml.indexOf('id="shopNm"') >= 0 && wxml.indexOf('catchtap="shopOpenDo"') >= 0);
chk('上架表单绑定', wxml.indexOf('id="shopPnm"') >= 0 && wxml.indexOf('catchtap="shopProductDo"') >= 0);
chk('分类/成色 chips', wxml.indexOf('shopPickCat') >= 0 && wxml.indexOf('shopPickCond') >= 0);
chk('照片槽 act257', wxml.indexOf('data-act="257"') >= 0);
chk('我的宝贝/卖出记录', wxml.indexOf('shopProducts') >= 0 && wxml.indexOf('shopSales') >= 0);
chk('商城购买按钮', wxml.indexOf('catchtap="cloudBuy"') >= 0);
chk('我的页店铺入口', wxml.indexOf('data-p="p-shop-manage"') >= 0);
chk('群主入口 act256', wxml.indexOf('data-act="256"') >= 0);
chk('np-head 规范', wxml.indexOf('<view class="np-title">我的店铺</view>') >= 0);

/* 样式 */
chk('sh-input 高度铁律', /\.sh-input\s*\{[^}]*height:\s*38px[^}]*line-height:\s*38px/.test(wxss));
chk('购买按钮样式', wxss.indexOf('.mall-cloud-buy') >= 0);
chk('app.wxss 无 CRLF', !(wxss.match(/\r\n/g) || []).length);

/* CRLF 完整性 */
chk('index.js CRLF', (js.match(/\r\n/g) || []).length > 5000 && !(js.match(/[^\r]\n/g) || []).length);
chk('index.wxml CRLF', (wxml.match(/\r\n/g) || []).length > 800 && !(wxml.match(/[^\r]\n/g) || []).length);

console.log('\n' + (fail ? 'FAIL=' + fail : 'ALL PASS') + ' (pass=' + pass + ')');
process.exit(fail ? 1 : 0);
