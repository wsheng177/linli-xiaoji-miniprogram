/* v1.8.7 包头小区导入校验（不进小程序包）
   覆盖：真实小区数据 / 数据驱动渲染 / 搜索真过滤 / 新小区可选 / 演示数据不丢失 */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const TXT = require(path.join(BASE, 'utils/txt.js'));
const CM = require(path.join(BASE, 'utils/communities.js'));

console.log('=== v1.8.7 包头小区导入校验 ===');

/* ---------- 静态检查 ---------- */
assert(/^当前版本 v1\.8\.\d+$/.test(TXT[280]), '版本号文案未同步');
assert(/版本 v1\.8\.\d+/.test(js) && /v1\.8\.\d+/.test(wxml), '页面版本号未同步');
assert(CM.REAL_LIST.length >= 40, '真实小区数量不足 40');
assert(!CM.DEMO_LIST && !CM.ALL_LIST, '演示兼容数据已彻底删除');
assert(CM.LIST.length >= 45, '小区总数不足 45');
const ids = CM.LIST.map(c => c.id);
assert.strictEqual(new Set(ids).size, ids.length, '小区 id 有重复');
CM.LIST.forEach(c => {
  assert(c.id && c.label && c.area && c.kind && c.year && c.initial, '小区字段缺失：' + c.id);
  assert(c.initial.length === 1, '首字必须单字：' + c.id);
});
const labels = CM.LIST.map(c => c.label);
['中冶·德贤华府', '中国铁建·景晟学府', '保利公园壹号', '万科城', '世茂云锦', '燕赵锦苑', '梧桐府', '方兴理想家']
  .forEach(n => assert(labels.includes(n), '缺确认高层项目：' + n));
assert(CM.LIST.filter(c => c.demo).length === 0, '可见 LIST 无演示小区');
assert(['bt001','bt002','bt003','bt004','bt005'].every(k => !!CM.MAP[k]), '真实小区 MAP 索引可用');
assert(CM.COMMUNITY_ONLY_LIST.length >= 94 && CM.LIST.length === CM.COMMUNITY_ONLY_LIST.length + CM.CAMPUS_LIST.length && CM.CAMPUS_LIST.length === 32, '真实社区 + 32 个真实校园（社区数只增不减）');
assert(wxml.includes('wx:for="{{communityList}}"'), '小区页未改为数据驱动');
assert(wxml.includes('catchtap="pickCommunity"') && wxml.includes('data-id="{{item.id}}"'), '小区卡未绑定新选择方法');
assert(wxml.includes('data-iact="searchCommunity"'), '搜索框未接真过滤');
assert(js.includes('filterCommunities(v)'), '缺搜索过滤实现');
assert(!wxml.includes('data-act="57"'), '仍残留写死的小区卡');
console.log('OK 静态检查：40+5 小区 / id 唯一 / 数据驱动 / 搜索绑定 / 版本');

/* ---------- 运行时 mock ---------- */
let cfg = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {}, showToast: () => {}, hideToast: () => {},
  showLoading: () => {}, hideLoading: () => {}, makePhoneCall: () => {},
  previewImage: () => {}, chooseImage: () => {}, chooseMedia: () => {},
  setClipboardData: () => {}, getStorageInfoSync: () => ({ currentSize: 3 }),
  getFileSystemManager: () => ({ copyFile: o => o.success && o.success() }),
  env: { USER_DATA_PATH: '/tmp' }
};
require(path.join(BASE, 'pages/index/index.js'));
assert(cfg, '页面配置未加载');

function makeCtx() {
  const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data, {
    val: Object.assign({}, cfg.data.val),
    onMap: Object.assign({}, cfg.data.onMap),
    profile: Object.assign({}, cfg.data.profile)
  }), store: require(path.join(BASE, 'utils/store.js')).load() });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.persist = () => {};
  ctx.setData = patch => {
    Object.keys(patch || {}).forEach(k => {
      const m = /^([^.\[]+)(?:\.([^\[]+))?$/.exec(k);
      if (m) {
        if (m[2]) { ctx.data[m[1]] = ctx.data[m[1]] || {}; ctx.data[m[1]][m[2]] = patch[k]; }
        else ctx.data[m[1]] = patch[k];
      }
    });
  };
  return ctx;
}

/* 搜索过滤（默认城市包头，v1.8.23 起按城市过滤） */
const ctx = makeCtx();
const BT = CM.LIST.filter(c => c.city === '包头市');
ctx.filterCommunities('');
assert.strictEqual(ctx.data.communityTotal, BT.length, '初始总数不对');
ctx.filterCommunities('万科');
const vk = BT.filter(c => c.label.indexOf('万科') >= 0).length;
assert.strictEqual(ctx.data.communityTotal, vk, '搜「万科」应命中 ' + vk + ' 个');
assert(ctx.data.communityList.every(c => c.label.indexOf('万科') >= 0), '搜索结果不精确');
ctx.filterCommunities('九原');
assert(ctx.data.communityList.length > 5 && ctx.data.communityList.every(c => c.area.indexOf('九原') >= 0), '按区域过滤失败');
ctx.filterCommunities('2026');
assert(ctx.data.communityList.length >= 3, '按交付年份过滤失败');
ctx.filterCommunities('不存在的名字');
assert.strictEqual(ctx.data.communityList.length, 0, '空态未生效');
ctx.filterCommunities('');
assert.strictEqual(ctx.data.communityTotal, BT.length, '清空搜索未恢复全量');
console.log('OK 搜索过滤：名称 / 区域 / 年份 / 空态 / 清空');

/* 新小区可选 + 回写 */
const c2 = makeCtx();
c2.pickCommunity({ currentTarget: { dataset: { id: 'bt001' } } });
assert.strictEqual(c2.data.communityId, 'bt001', '新小区未选中');
assert.strictEqual(c2.data.communityLabel, '中冶·德贤华府', '小区名未回写');
assert.strictEqual(c2.store.communityId, 'bt001', 'store 未写入');
assert.strictEqual(c2.data.regCommunityPicked, true, '注册必填标记未置位');
assert(c2.data.locText.indexOf('九原区') >= 0, 'locText 未用真实区域');
assert(c2.data.profile.community === '中冶·德贤华府闲置群', '社群名未同步');
/* 旧 act 字符串调用仍兼容 */
c2.pickCommunity('bt002');
assert.strictEqual(c2.data.communityId, 'bt002', '旧版字符串调用失效');
assert.strictEqual(c2.data.onMap.p_community_pickCommunity, 808, '真实小区高亮未回写');
/* 未开通的仍拦截 */
const c3 = makeCtx();
c3.pickCommunity({ currentTarget: { dataset: { id: '__closed__' } } });
assert.strictEqual(c3.data.communityId, 'bt001', '未开通小区被误选');
assert(c3.toasts.some(t => t.indexOf('暂未开通') >= 0), '未开通无提示');
console.log('OK 选择闭环：新小区可选 / 旧调用兼容 / 未开通拦截');

console.log('\nALL PASS — v1.8.7 包头小区导入校验通过');
process.exit(0);
