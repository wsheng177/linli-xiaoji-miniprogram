/*
 * v1.8.27 专项校验：修复「地图选点显示不出来 / 只提示已取消」
 *  1) app.json 声明 chooseLocation 隐私接口，位置权限用途覆盖地图选点
 *  2) 调用前检查 scope.userLocation 授权态
 *  3) 失败分支区分主动取消 / 拒绝授权 / 接口未开通，不再一律「已取消」
 *  4) 运行时验证三种失败分支
 *  5) 版本统一（按当前包版本通用断言，不写死具体版本号）
 */
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(BASE, p), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exit(1); }
  pass++; console.log('OK   ' + msg);
}

const appJson = JSON.parse(read('app.json'));
const js = read('pages/index/index.js');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 隐私接口与权限声明（v1.8.28 修正：后台未开通 chooseLocation 前不得声明，否则上传/审核被拦截）');
assert(!(appJson.requiredPrivateInfos || []).includes('chooseLocation'), '后台接口未开通时 app.json 不声明 chooseLocation，避免上传被拦截');
assert((appJson.requiredPrivateInfos || []).includes('getLocation'), 'getLocation 声明保留，定位不受影响');
assert(appJson.permission && appJson.permission['scope.userLocation'] &&
  appJson.permission['scope.userLocation'].desc.length > 0 &&
  appJson.permission['scope.userLocation'].desc.length <= 30,
  '位置权限用途说明不为空且不超过 30 字符（微信 80058 硬性限制）');

console.log('\n[2] 调用前授权检查');
assert(js.includes('wx.getSetting({'), '调用地图选点前检查授权状态');
assert(js.includes("setting.authSetting['scope.userLocation']"), '读取 scope.userLocation 授权态');
assert(js.includes('if (auth === false) { needAuth(); return; }'), '明确拒绝过授权时直接引导去设置');
assert(js.includes('const doChoose = () => {') && js.includes('wx.chooseLocation({'), '授权可用时调用微信原生地图选点');

console.log('\n[3] 失败原因区分，不再一律「已取消」');
assert(js.includes('if (/cancel/i.test(msg))'), '主动取消单独识别');
assert(js.includes('已取消地图选点，可手动填写小区名称'), '取消时给出手动填写兜底');
assert(js.includes('if (/auth|deny|permission|privacy|forbid/i.test(msg))'), '授权类失败单独识别');
assert(js.includes("wx.showModal({ title: '地图选点暂不可用'"), '接口未开通 / 系统定位未开有明确提示');
assert(!/else \{\s*this\.toast\('已取消地图选点'\);\s*\}/.test(js), '不再把所有失败显示成「已取消地图选点」');

console.log('\n[4] 运行时：取消 / 拒绝授权 / 接口不可用三种分支');
let cfg = null;
let chooseCb = null;
let lastModal = null;
let getSettingResp = { authSetting: {} };
let forceFail = null;
global.Page = o => { cfg = o; };
global.App = () => {};
global.getApp = () => ({ globalData: {}, resetSession: () => {} });
global.getCurrentPages = () => [{}];
global.wx = {
  getStorageSync: () => null, setStorageSync: () => {}, removeStorageSync: () => {},
  getWindowInfo: () => ({ statusBarHeight: 20 }),
  getMenuButtonBoundingClientRect: () => ({ top: 24, bottom: 56 }),
  setNavigationBarColor: () => {}, showToast: () => {}, hideToast: () => {},
  showLoading: () => {}, hideLoading: () => {}, makePhoneCall: () => {},
  previewImage: () => {}, chooseImage: () => {}, chooseMedia: () => {},
  setClipboardData: () => {}, getStorageInfoSync: () => ({ currentSize: 3 }),
  getFileSystemManager: () => ({ copyFile: o => o.success && o.success() }),
  env: { USER_DATA_PATH: '/tmp' },
  getSetting: o => { if (o.success) o.success(getSettingResp); },
  chooseLocation: o => {
    chooseCb = o;
    if (forceFail) { if (o.fail) o.fail(forceFail); }
    else if (o.success) o.success({ name: '测试新建小区', address: '内蒙古自治区包头市昆都仑区友谊大街 8 号', latitude: 40.65, longitude: 109.84 });
  },
  showModal: o => { lastModal = o; }, openSetting: () => {}
};
require(path.join(BASE, 'pages/index/index.js'));
assert(!!cfg, '页面配置加载成功');
function makeCtx() {
  const ctx = Object.assign({}, cfg, { data: Object.assign({}, cfg.data) });
  Object.keys(cfg).forEach(k => { if (typeof cfg[k] === 'function') ctx[k] = cfg[k].bind(ctx); });
  ctx.setData = p => { Object.assign(ctx.data, p); };
  ctx.toasts = []; ctx.sheets = [];
  ctx.toast = m => ctx.toasts.push(String(m));
  ctx.logAction = () => {};
  ctx.persist = () => {};
  ctx.goBack = () => {};
  ctx.openSheet = o => ctx.sheets.push(o);
  ctx.closeSheet = () => {};
  ctx.store = {};
  return ctx;
}
const ctx = makeCtx();

getSettingResp = { authSetting: {} }; forceFail = null; chooseCb = null; lastModal = null;
ctx.pickApplyLocation();
assert(!!chooseCb && ctx.data.applyName === '测试新建小区', '未拒绝授权时正常打开地图并回填名称');

getSettingResp = { authSetting: { 'scope.userLocation': false } }; forceFail = null; chooseCb = null; lastModal = null;
ctx.pickApplyLocation();
assert(!chooseCb && lastModal && lastModal.title === '需要位置权限', '曾拒绝授权时直接提示去设置，不再打开地图');

getSettingResp = { authSetting: {} }; forceFail = { errMsg: 'chooseLocation:fail cancel' }; chooseCb = null; lastModal = null;
ctx.pickApplyLocation();
assert(ctx.toasts.some(t => t.indexOf('已取消地图选点，可手动填写小区名称') >= 0), '用户主动取消时提示可手动填写');

forceFail = { errMsg: 'chooseLocation:fail auth deny' }; lastModal = null;
ctx.pickApplyLocation();
assert(lastModal && lastModal.title === '需要位置权限', '地图内拒绝授权时引导开启位置权限');

forceFail = { errMsg: 'chooseLocation:fail 接口未开通' }; lastModal = null;
ctx.pickApplyLocation();
assert(lastModal && lastModal.title === '地图选点暂不可用', '接口不可用 / 定位未开时给出可操作提示');

console.log('\n[5] 版本同步');
assert(/^1\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式正确（' + pkg.version + '）');
assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
assert(read('pages/index/index.wxml').includes('v' + pkg.version), '设置页版本一致');
assert(read('utils/txt.js').includes('当前版本 v' + pkg.version), '文案表版本一致');

console.log('\nALL PASS — v1.8.27 地图选点修复校验通过（' + pass + ' 项）');
process.exit(0);
