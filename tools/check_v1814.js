/* v1.8.14 小区封面图 / 群主改图校验（不进小程序包） */
const fs = require('fs');
const assert = require('assert');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(BASE, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(BASE, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(BASE, 'app.wxss'), 'utf8');
const store = require(path.join(BASE, 'utils/store.js'));
const TXT = require(path.join(BASE, 'utils/txt.js'));
const CM = require(path.join(BASE, 'utils/communities.js'));

console.log('=== v1.8.14 小区封面图 / 群主改图校验 ===');

/* ---------- 静态检查 ---------- */
assert.strictEqual(TXT[280], '当前版本 v1.8.19', '版本号文案未同步');
assert(js.includes('版本 v1.8.19') && wxml.includes('v1.8.19'), '页面版本号未同步');
['community-highrise.jpg', 'community-garden.jpg', 'community-block.jpg'].forEach(f =>
  assert(fs.existsSync(path.join(BASE, 'images', f)), '缺封面图 ' + f));
assert(CM.COVER && CM.LIST.every(c => c.img), '小区默认封面映射缺失');
assert.strictEqual(CM.MAP.c001.img, CM.COVER.block, '演示小区默认封面类型不符');
assert.strictEqual(CM.MAP.bt001.img, CM.COVER.highrise, '高层项目默认封面类型不符');
assert(store.DEFAULT.communityImages && typeof store.DEFAULT.communityImages === 'object', 'store 缺封面覆盖字段');
assert(wxss.includes('v1.8.14 小区封面图'), '缺封面图样式段');
['buildCommunityImageMap', 'refreshCommunityImage', 'openCommunityPhoto',
 'chooseCommunityPhoto', 'resetCommunityPhoto', 'tapCommunityPhoto', 'previewCommunityPhoto'
].forEach(fn => assert(js.includes('  ' + fn + '('), '缺方法 ' + fn));
assert(wxml.includes('communityImageMap[item.id]'), '小区列表未展示封面');
assert(wxml.includes('catchtap="tapCommunityPhoto"'), '封面点击入口缺失');
assert(wxml.includes('np-chat-cover'), '群聊头部未展示封面');
assert(wxml.includes('np-profile-community'), '资料页未展示封面');
assert(js.includes("{ t: '小区封面图'"), '群主管理菜单缺改图入口');
assert(js.includes("if (kind === 'communityPhoto')"), '改图菜单未分发');
console.log('OK 静态检查：版本 / 图片资源 / 数据映射 / 页面 / 样式 / 方法');

/* ---------- 运行时 mock ---------- */
let cfg = null, picked = null, copied = null, previewed = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {} });
global.getCurrentPages = () => [{}, {}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  showToast: () => {}, navigateTo: () => {}, redirectTo: () => {}, navigateBack: () => {},
  switchTab: () => {}, setClipboardData: () => {}, previewImage: o => { previewed = o; },
  chooseMedia: o => {
    picked = o;
    (o.success || function () {})({ tempFiles: [{ tempFilePath: '/tmp/picked.jpg' }] });
  },
  getFileSystemManager: () => ({
    copyFile: o => { copied = o; (o.success || function () {})(); }
  }),
  env: { USER_DATA_PATH: '/tmp/user' }
};
require(path.join(BASE, 'pages/index/index.js'));
assert(cfg, 'Page 未注册');

function makeCtx(opts) {
  opts = opts || {};
  const ctx = Object.assign({}, cfg, {
    data: Object.assign({}, cfg.data, {
      val: Object.assign({}, cfg.data.val),
      onMap: Object.assign({}, cfg.data.onMap),
      profile: Object.assign({}, cfg.data.profile, { phone: '13800136621' }),
      communityId: 'c001', communityLabel: '紫荆苑社区',
      isGroupOwner: opts.owner !== false,
      communityImageMap: {}, communityImage: ''
    }),
    store: store.load()
  });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.toasts = []; ctx.logs = []; ctx.persistCount = 0;
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.goBack = () => {};
  ctx.logAction = (a, d) => ctx.logs.push([a, d]);
  ctx.persist = () => { ctx.persistCount++; store.save(ctx.store); };
  ctx.openSheet = o => { Object.assign(ctx.data, o); ctx.data.sheetShow = true; };
  ctx.closeSheet = () => { ctx.data.sheetShow = false; };
  ctx.setData = patch => {
    Object.keys(patch || {}).forEach(k => {
      const m = /^([^.\[]+)(?:\.([^\[]+))?$/.exec(k);
      if (!m) return;
      if (m[2]) { ctx.data[m[1]] = ctx.data[m[1]] || {}; ctx.data[m[1]][m[2]] = patch[k]; }
      else ctx.data[m[1]] = patch[k];
    });
  };
  return ctx;
}

/* 1) 默认映射：每个小区都有封面，当前小区取对应图 */
let ctx = makeCtx();
ctx.buildCommunityImageMap();
assert.strictEqual(Object.keys(ctx.data.communityImageMap).length, CM.LIST.length, '映射数量不符');
assert.strictEqual(ctx.data.communityImage, CM.COVER.block, 'c001 默认封面错误');
assert.strictEqual(ctx.data.communityImageMap.bt001, CM.COVER.highrise, '高层默认封面错误');
console.log('OK 默认封面映射');

/* 2) 群主换图：选图 → 落盘 → 全站映射刷新 */
ctx = makeCtx();
ctx.buildCommunityImageMap();
ctx.chooseCommunityPhoto();
assert(picked && picked.sourceType[0] === 'album', '未调起相册选图');
assert.strictEqual(copied.srcPath, '/tmp/picked.jpg', '未复制所选图片');
assert.strictEqual(ctx.store.communityImages.c001, copied.destPath, '覆盖值未写入 store');
assert.strictEqual(ctx.data.communityImage, copied.destPath, '当前封面未刷新');
assert.strictEqual(ctx.data.communityImageMap.c001, copied.destPath, '列表映射未刷新');
assert(ctx.persistCount > 0, '改图未落盘');
assert(ctx.toasts.some(t => t.includes('全站同步')), '缺改图成功提示');
assert(ctx.logs.some(l => l[0] === '更换小区封面图'), '未记操作日志');
console.log('OK 群主换图闭环');

/* 3) 恢复默认：删除覆盖并回到默认封面 */
ctx = makeCtx();
ctx.store.communityImages.c001 = '/tmp/user/custom.jpg';
ctx.resetCommunityPhoto();
assert(!ctx.store.communityImages.c001, '未删除自定义图覆盖');
assert.strictEqual(ctx.data.communityImage, CM.COVER.block, '未回到默认封面');
assert.strictEqual(ctx.data.communityImageMap.c001, CM.COVER.block, '列表未回到默认封面');
console.log('OK 恢复默认封面');

/* 4) 非群主不能改图 */
ctx = makeCtx({ owner: false });
ctx.openCommunityPhoto();
assert(ctx.toasts.some(t => t.includes('仅群主')), '非群主未拦截');
assert(!ctx.data.sheetShow, '非群主竟打开改图菜单');
console.log('OK 非群主改图拦截');

/* 5) 切小区后当前封面同步 */
ctx = makeCtx();
ctx.buildCommunityImageMap();
ctx.pickCommunity('bt001');
assert.strictEqual(ctx.data.communityImage, CM.COVER.highrise, '切换小区后封面未更新');
console.log('OK 切换小区封面同步');

/* 6) 预览按点击项取图源 */
ctx = makeCtx();
ctx.previewCommunityPhoto({ currentTarget: { dataset: { src: '/images/community-garden.jpg' } } });
assert(previewed && previewed.current === '/images/community-garden.jpg', '预览图源错误');
console.log('OK 封面预览');

/* 7) 旧本机数据兼容 */
global.wx.getStorageSync = () => ({ communityImages: null });
assert.deepStrictEqual(store.load().communityImages, {}, '旧数据封面字段未兜底');
console.log('OK 旧数据兼容');

console.log('\nALL PASS — v1.8.14 小区封面图 / 群主改图校验通过');
process.exit(0);
