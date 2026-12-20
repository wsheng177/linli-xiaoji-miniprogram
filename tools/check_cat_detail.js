/* v2.6.0 品类回收详情页专项校验 */
const fs = require('fs');
const path = require('path');
const dir = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(dir, f), 'utf8');
let pass = 0, fail = 0;
function chk(ok, msg) { if (ok) { pass++; } else { fail++; console.log('FAIL: ' + msg); } }

const js = rd('pages/index/index.js');
const wxml = rd('pages/index/index.wxml');
const wxss = rd('app.wxss');
const data = rd('utils/data.js');
const catData = JSON.parse(rd('utils/cat-data.js').replace(/^[\s\S]*?module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
const acts = require('../utils/acts.js');
const txt = require('../utils/txt.js');

// 数据文件
chk(catData.length === 16, '品类数据 16 类');
chk(catData.reduce((a, d) => a + d.y.length, 0) === 193, '可回收明细 193 项');
chk(catData.reduce((a, d) => a + d.n.length, 0) === 112, '不可回收明细 112 项');
chk(catData.every(d => d.img === '/images/cat/' + d.k + '.jpg'), '每类都有白底图路径');
chk(catData[0].k === '纸壳纸箱' && catData[catData.length - 1].k === '手机数码', '品类首尾顺序正确');

// 16 张图片文件存在
catData.forEach(d => chk(fs.existsSync(path.join(dir, 'images/cat', d.k + '.jpg')), '图片存在 ' + d.k));

// 硬约束未破坏
chk(acts.length === 272, 'acts.js 仍为 272');
chk(txt.length === 1285, 'txt.js 仍为 1285');

// JS 逻辑
chk(js.indexOf("require('../../utils/cat-data.js')") >= 0, '引入品类数据');
chk(js.indexOf('goCatDetail(e)') >= 0, 'goCatDetail 方法存在');
chk(js.indexOf("navTo('p-cat-detail'") >= 0, '跳转详情页');
chk(js.indexOf('loadCatDetail()') >= 0, '详情页加载方法');
chk(js.indexOf('saveCatCfg()') >= 0 && js.indexOf('loadCatAdmin()') >= 0, '后台配置方法');
chk(js.indexOf("case 'goCatBooking'") >= 0 && js.indexOf("case 'saveCatCfg'") >= 0, 'dock 动作 case 已注册');
chk(js.indexOf('goCatAdmin()') >= 0, '后台入口方法');
chk(js.indexOf("wx.setStorageSync('jdxj_cat_cfg'") >= 0, '配置本地持久化');

// WXML
chk((wxml.match(/catchtap="goCatDetail"/g) || []).length === 16, '16 个品类点击改详情页');
chk((wxml.match(/data-cat="/g) || []).length >= 16, '品类 data-cat 参数');
chk(wxml.indexOf("cur==='p-cat-detail'") >= 0, '详情页 WXML 存在');
chk(wxml.indexOf("cur==='p-cat-admin'") >= 0, '配置后台 WXML 存在');
chk(wxml.indexOf("cur==='p-cat-admin-edit'") >= 0, '配置编辑页 WXML 存在');
chk(wxml.indexOf('catYes') >= 0 && wxml.indexOf('catNo') >= 0, '可回收/不可回收表格渲染');
chk(wxml.indexOf('行情参考') < 0 && wxml.indexOf('参考 {{item.ref}}') < 0, '详情页与管理端不再显示行情参考');
chk(wxml.indexOf('后台配置') < 0, '详情页不再显示后台配置字样');
chk(wxml.indexOf('回收金额<text class="cd-unit">每1公斤</text>') >= 0 && wxss.indexOf('.cd-unit{') >= 0, '回收金额表头带每公斤单位');
chk(wxml.indexOf('品类回收配置') >= 0, '管理端入口文案');

// data.js 页面注册
chk(data.indexOf('"p-cat-detail"') >= 0 && data.indexOf('"p-cat-admin"') >= 0, '新页面已注册 PAGE_META');
chk(data.indexOf('goCatBooking()') >= 0, '详情页底部按钮配置');

// 样式
chk(wxss.indexOf('.cd-hero{') >= 0 && wxss.indexOf('.cd-table{') >= 0, '详情页样式存在');
chk(wxss.indexOf('.ca-item{') >= 0 && wxss.indexOf('.nh-cat-img{') >= 0, '后台与图标样式存在');

// CRLF 约束
chk(!/^LF/.test('') && js.indexOf('\r\n') >= 0, 'index.js 保持 CRLF');
chk(wxml.indexOf('\r\n') >= 0, 'index.wxml 保持 CRLF');

// 跨页传参回归：新页面实例必须在 setPage 前收到品类参数，否则明细为空
chk(js.indexOf("if (patch.data && typeof patch.data === 'object') this.setData(patch.data);") >= 0, 'onLoad 在渲染前恢复 patch.data');
chk(js.indexOf("'_queueBiz', '_catPending'") >= 0, '_catPending 进入跨页透传白名单');
chk(js.indexOf("this.navTo('p-cat-detail', { _catPending: k, data: { catCur: k } });") >= 0, '详情页显式透传品类参数');

// 结构回归：品类详情页必须是 viewport 的直接子页，不能嵌在其它 wx:if 页面里（否则整页空白）
const VOID = new Set(['image','input','import','include','icon','map','textarea','canvas','switch','slider','checkbox','radio','progress','video','audio','live-player','live-pusher','rich-text','open-data','web-view','button','picker-view-column','movable-view','cover-view','cover-image','ad','official-account','wxs']);
const stack = [];
let detailDepth = -1;
for (const m of wxml.matchAll(/<((\/)?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
  const close = !!m[2], name = m[3], selfclose = !!m[5] || VOID.has(name);
  if (selfclose) { if (close && stack.length && stack[stack.length - 1] === name) stack.pop(); continue; }
  if (close) { if (stack.length && stack[stack.length - 1] === name) stack.pop(); }
  else stack.push(name);
  if (m.index === wxml.indexOf('<scroll-view scroll-y="true" class="page active np-page cd-page"')) detailDepth = stack.length;
}
chk(detailDepth === 3, '详情页是 viewport 直接子页（screen>viewport>scroll-view，未被其它页面 wx:if 嵌套）');

console.log('结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
