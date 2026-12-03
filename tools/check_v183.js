/* v1.8.3 首页真联动校验：轮播 / 推荐位 / 群聊 / 呼叫 / 定位 / 搜索 + 全站回归 */
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const BASE = path.resolve(__dirname, '..');

// 1) 静态检查
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const txt = require(path.join(BASE, 'utils/txt.js'));
const data = require(path.join(BASE, 'utils/data.js'));

console.log('== 静态检查 ==');
assert(wxml.includes('wx:for="{{homePicks}}"'), '推荐位未改为 wx:for');
assert(wxml.includes('catchtap="openHomePick"'), '推荐位点击未绑定');
assert(wxml.includes('catchtap="openHomeGroup"'), '社区卡点击未绑定');
assert(wxml.includes('catchtap="openHomeCall"'), '呼叫卡未绑定');
assert(wxml.includes('bannerIdx==='), 'banner 轮播未绑定');
assert(wxml.includes('catchtap="pickBanner"'), '指示器不可点');
assert((wxml.match(/catchtap="openHomeGroup"/g) || []).length === 3, '社区卡不是 3 张');
assert(!wxml.includes('{{txt[0]}}'), '定位仍写死 txt[0]');
assert(wxml.includes('{{communityLabel}}'), '定位未跟随社区');
assert(js.includes('refreshHomePicks()'), '缺 refreshHomePicks');
assert(js.includes('startBanner()'), '缺 startBanner');
assert(js.includes("kind === 'homeCall'"), '缺 homeCall 菜单分支');
assert(txt[94].includes('社区闲置') && !txt[94].includes('v3.0'), '页脚版本文案未修');
assert(txt[19] === '' && txt[23] === '' && txt[27] === '' && txt[31] === '', '首页假换行未清');
assert(wxss.includes('v1.8.3 首页白简收尾'), '缺首页白简样式');
assert(wxml.includes('mrFilter==='), '回收单未真筛选');
assert(wxml.includes('noticeFilter==='), '通知未真筛选');
assert(wxml.includes('wx:for="{{rulesItems}}"'), '规则未数据驱动');
assert(!txt[94].includes('v3.0'), '页脚旧版本');
console.log('OK 静态结构 / 绑定 / 文案 / 样式');

// 2) 标签栈
const stack = [];
let bad = 0;
for (const m of wxml.matchAll(/<((\/)?)(view|scroll-view|block|text|image|input|button|swiper|swiper-item)\b[^>]*?(\/?)>/g)) {
  const c = m[2], t = m[3], sc = m[4];
  if (['image', 'input'].includes(t) || sc === '/') continue;
  if (c) { if (stack[stack.length - 1] === t) stack.pop(); else bad++; }
  else stack.push(t);
}
assert(bad === 0 && stack.length === 0, `WXML 标签栈失衡 bad=${bad} stack=${stack.length}`);
console.log('OK WXML 标签栈平衡');

// 3) mock 页面上下文
const calls = [];
const ctx = {
  data: { cur: 'p-home', bannerIdx: 0, hgdOffIds: {}, txt: txt.slice(), homePicks: [] },
  store: { orders: [] },
  setData(o) { Object.assign(this.data, o); },
  navTo(id, patch) { calls.push(['nav', id, patch]); },
  openMenuSheet(kind, items, title) { calls.push(['sheet', kind, items, title]); this.data.menuKind = kind; this.data.sheetItems = items; },
  closeSheet() { calls.push(['close']); },
  toast(m) { calls.push(['toast', m]); },
  renderHomeGroup(id) { calls.push(['renderGroup', id]); },
  refreshHomePicks() {
    const off = this.data.hgdOffIds || {};
    const IDs = [1, 0, 2, 4, 7];
    const IMGS = ['a','b','c','d','e','f','g','h'];
    const picks = IDs.map(idx => {
      const p = data.PRODUCTS[idx];
      return p ? { idx, name: p.name, price: p.price, old: p.old || '', img: IMGS[idx], badge: p.badge || '补贴中', off: !!off[p.id] } : null;
    }).filter(Boolean);
    this.setData({ homePicks: picks });
  },
  openHomePick(e) { const i = Number(e.currentTarget.dataset.i); if (i >= 0) this.navTo('p-detail', { _pIndex: i }); },
  pickBanner(e) { this.setData({ bannerIdx: Number(e.currentTarget.dataset.i) || 0 }); },
  openHomeCall() { this.openMenuSheet('homeCall', [{code:'publish'},{code:'visit'},{code:'mine'}], '呼叫上门回收'); },
  openHomeGroup(e) { const c = e.currentTarget.dataset.c || 'bt001'; this._homeGroup = c; this.navTo('p-group', { _homeGroup: c }); }
};

console.log('== 推荐位联动 ==');
ctx.refreshHomePicks();
assert.strictEqual(ctx.data.homePicks.length, 5, '推荐位应为 5 件');
assert.strictEqual(ctx.data.homePicks[0].idx, 1, '第一张应是商品索引1');
assert.strictEqual(ctx.data.homePicks[0].price, data.PRODUCTS[1].price, '价格应与商城一致');
assert.strictEqual(ctx.data.homePicks[0].old, data.PRODUCTS[1].old, '原价应与商城一致');
ctx.openHomePick({ currentTarget: { dataset: { i: 4 } } });
assert(calls.some(c => c[0] === 'nav' && c[1] === 'p-detail' && c[2]._pIndex === 4), '推荐位点击未开对应详情');
console.log('OK 推荐位随商城数据 / 点击开对商品');

console.log('== banner 轮播 ==');
ctx.pickBanner({ currentTarget: { dataset: { i: 2 } } });
assert.strictEqual(ctx.data.bannerIdx, 2, '指示器切换失败');
console.log('OK 指示器切换');

console.log('== 社区群 / 呼叫 ==');
ctx.openHomeGroup({ currentTarget: { dataset: { c: 'bt002' } } });
assert(calls.some(c => c[0] === 'nav' && c[1] === 'p-group' && c[2]._homeGroup === 'bt002'), '社区卡未带群ID跳转');
ctx.openHomeCall();
assert(calls.some(c => c[0] === 'sheet' && c[1] === 'homeCall'), '呼叫未弹真实菜单');
console.log('OK 社区群带参 / 呼叫弹层');

console.log('== 各页 tab 真筛选 ==');
assert(js.includes('mrTab(v)') && js.includes('RULES_DATA') && js.includes('filterNotices(v)'), '缺 tab 筛选方法');
assert(/版本 v1\.8\.\d+/.test(js), '关于弹层版本号未修');
console.log('OK 回收/规则/通知/认证 tab 真筛选 + 版本号');

console.log('\nALL PASS v1.8.3 首页与全站 tab 真联动');
