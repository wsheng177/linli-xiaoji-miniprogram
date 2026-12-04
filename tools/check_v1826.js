/*
 * v1.8.26 专项校验：
 *  1) 申请开通小区无闪跳（新实例首帧锁定 cur、弹窗关闭时序）
 *  2) 进入页群主意向询问（是 / 否），三项精简表单，旧多余字段全部从可见 WXML 移除
 *  3) 全国省市区三级数据 + 地图选点回填地址 / 识别省市区
 *  4) 云端提交 COMMUNITY_APPLY，成功后三工作日 + 消息通知提示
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

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
const N = require(path.join(BASE, 'utils/regions-national.js'));

console.log('\n[1] 无闪跳：新实例首帧锁定目标页');
const loadIdx = js.indexOf('  onLoad(options) {');
const firstSetIdx = js.indexOf('this.setData({ cur: view', loadIdx);
const storeIdx = js.indexOf('this.loadStore()', loadIdx);
const viewDeclCount = (js.match(/const view = \(options && options\.view\) \|\| 'p-home';/g) || []).length;
assert(firstSetIdx > loadIdx && firstSetIdx < storeIdx, 'onLoad 首帧先锁定 cur，再加载本机数据');
assert(viewDeclCount === 1, 'view 只声明一次，避免旧逻辑覆盖首帧');
assert(js.includes('this._closeSheetOnShow = true;'), '弹窗确认先跳新页、旧弹层延后关闭');
assert(js.includes('if (this._closeSheetOnShow) {'), '旧页返回时收起弹层');

console.log('\n[2] 申请页：群主意向弹窗 + 三项精简表单');
const applyLine = wxml.split('\n').filter(l => l.indexOf("cur==='p-community-apply'") >= 0)[0] || '';
assert(!!applyLine, '申请页仍为独立 cur 页面块');
assert(applyLine.includes('class="np-head"') && applyLine.includes('np-title') && applyLine.includes('np-head-ph'), '使用统一标准头部');
assert(js.includes('是否愿意担任该小区的群主？'), '进入页询问是否愿意担任群主');
assert(js.includes("sheetOkText: '是，愿意'") && js.includes("sheetCancelText: '否，不担任'"), '提供是 / 否两个选项');
assert(js.includes("sheetAction: 'ownerYes'") && js.includes("sheetCancelAction: 'ownerNo'"), '是 / 否分别落业务动作');
assert(applyLine.includes('bindinput="onApplyNameInput"'), '小区名称为手填 / 地图回填输入');
assert(applyLine.includes('bindchange="onApplyProvincePick"') && applyLine.includes('bindchange="onApplyCityPick"') && applyLine.includes('bindchange="onApplyDistrictPick"'), '省市区三个下拉联动');
assert(applyLine.includes('bindinput="onApplyPhoneInput"'), '联系电话为独立输入项');
assert(applyLine.includes('catchtap="pickApplyLocation"'), '提供地图选点入口');
assert(!/cls\[84[6-9]\]|cls\[85[0-9]\]|cls\[88[6-9]\]|cls\[89[0-3]\]/.test(applyLine), '旧表单节点（地址 / 物业 / 规模 / 材料 / 联系人 / 勾选）已从可见页移除');
assert(!applyLine.includes('{{txt[437]}}'), '顶部那条说明已删除');
assert(wxss.includes('.np-ca-input{') && /\.np-ca-input\{[^}]*height:46px/.test(wxss), '输入框高度 46px，字不再只显示半个');
assert(/\.np-ca-picker\{[^}]*height:46px/.test(wxss), '省市区下拉高度与输入框一致');
assert(applyLine.includes('提交后由平台审核'), '底部只保留提交节奏提示');

console.log('\n[3] 全国省市区数据与地图选点');
assert(N.PROVINCES.length === 31, '31 个省级行政区');
assert(N.citiesOf('内蒙古自治区').indexOf('包头市') >= 0 && N.citiesOf('内蒙古自治区').indexOf('呼和浩特市') >= 0, '内蒙古含包头 / 呼市');
assert(N.districtsOf('内蒙古自治区', '包头市').indexOf('昆都仑区') >= 0, '包头市含昆都仑区');
assert(N.districtsOf('北京市', '北京市').indexOf('东城区') >= 0, '直辖市合并为单一城市后区县可用');
const m = N.matchRegion('内蒙古自治区包头市昆都仑区友谊大街 12 号');
assert(m.province === '内蒙古自治区' && m.city === '包头市' && m.district === '昆都仑区', '地图地址可识别省市区');
assert(js.includes('const region = NATIONS.matchRegion(address);'), '地图回填调用地址识别');
assert(js.includes('applyName: name || this.data.applyName, applyAddr: address'), '地图回填小区名称与详细地址');
assert(js.includes('wx.showModal({ title: \'需要位置权限\''), '未授权定位时引导开启位置权限');

console.log('\n[4] 云端提交与三工作日提示');
assert(js.includes("type: 'COMMUNITY_APPLY', content: JSON.stringify(item)"), '申请写入云端 feedbacks 的专用类型');
assert(js.includes('willingOwner: this.data.applyWillingOwner === true'), '群主意向随申请一起提交');
assert(js.includes('phone: phone'), '联系电话随申请一起提交');
assert(js.includes("提交后平台将在三个工作日内完成审核，审核结果会通过消息通知告知，请留意查看。"), '提交成功提示文案符合用户要求（v1.8.51 去电话承诺）');
assert(js.includes("sheetAction: 'applyDone'"), '确认后返回上一页');
assert(js.includes('const ok = await this.ensureApplySession();'), '提交前确保真实云会话');
assert(js.includes('if (r && r.error) { this.toast(\'提交失败：\''), '云端写入失败不显示假成功');
assert(js.includes('已在清单中'), '已开通小区阻止重复申请');
assert(js.includes('/^1\\d{10}$/.test(phone)'), '11 位电话校验');

console.log('\n[5] 运行时：省市区联动 / 地图选点 / 云提交');
let cfg = null;
let chooseCb = null;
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
  chooseLocation: o => { chooseCb = o; o.success({ name: '测试新建小区', address: '内蒙古自治区呼和浩特市赛罕区新建路 8 号', latitude: 40.79, longitude: 111.70 }); },
  showModal: () => {}, openSetting: () => {}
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
  ctx.goBack = () => { ctx.backed = true; };
  ctx.openSheet = o => ctx.sheets.push(o);
  ctx.closeSheet = () => {};
  ctx.store = {};
  return ctx;
}
const ctx = makeCtx();
ctx.initCommunityApply();
ctx.onApplyProvincePick({ detail: { value: N.PROVINCES.indexOf('内蒙古自治区') } });
assert(ctx.data.applyProvince === '内蒙古自治区', '切省后省份正确');
assert(ctx.data.applyCityList.indexOf('包头市') >= 0, '切省后城市列表联动');
ctx.onApplyCityPick({ detail: { value: ctx.data.applyCityList.indexOf('包头市') } });
assert(ctx.data.applyCity === '包头市', '切市后城市正确');
assert(ctx.data.applyDistrictList.indexOf('昆都仑区') >= 0, '切市后区县列表联动');
ctx.onApplyDistrictPick({ detail: { value: ctx.data.applyDistrictList.indexOf('昆都仑区') } });
assert(ctx.data.applyDistrict === '昆都仑区', '切区后区县正确');
ctx.pickApplyLocation();
assert(!!chooseCb, '地图选点已调用微信 chooseLocation');
assert(ctx.data.applyName === '测试新建小区' && ctx.data.applyAddr.includes('赛罕区'), '地图选点回填名称与地址');
assert(ctx.data.applyProvince === '内蒙古自治区' && ctx.data.applyCity === '呼和浩特市' && ctx.data.applyDistrict === '赛罕区', '地图选点自动切换省市区');

const CLOUD = require(path.join(BASE, 'utils/cloud-data.js'));
let captured = null;
const oldCreate = CLOUD.feedbacks.create;
CLOUD.feedbacks.create = async payload => { captured = payload; return { data: { id: 'ca-test' } }; };
(async () => {
  const ctx2 = makeCtx();
  ctx2._cloudLoggedIn = true;
  ctx2.data.applyName = '测试新建小区';
  ctx2.data.applyPhone = '13800136621';
  ctx2.data.applyProvince = '内蒙古自治区';
  ctx2.data.applyCity = '呼和浩特市';
  ctx2.data.applyDistrict = '赛罕区';
  ctx2.data.applyWillingOwner = true;
  await ctx2.submitCommunityApply();
  assert(!!captured && captured.type === 'COMMUNITY_APPLY', '云表写入到 COMMUNITY_APPLY');
  const body = JSON.parse(captured.content);
  assert(body.name === '测试新建小区' && body.phone === '13800136621' && body.district === '赛罕区', '云表内容含三项关键字段');
  assert(body.willingOwner === true && body.status === 'PENDING', '云表记录群主意向与待审核状态');
  assert(ctx2.sheets.some(s => s.sheetTitle === '申请已提交' && s.sheetText.includes('三个工作日') && s.sheetText.includes('消息通知告知')), '提交后弹出三工作日 + 电话联系提示');
  assert(ctx2.store.communityApplyStatus === 'PENDING' && ctx2.store.communityApplies.length === 1, '本机同步记录待审核状态');
  CLOUD.feedbacks.create = oldCreate;

  console.log('\n[6] 版本同步');
  assert(/^1\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式正确（' + pkg.version + '）');
  assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
  assert(wxml.includes('v' + pkg.version), '设置页版本一致');
  assert(read('utils/txt.js').includes('当前版本 v' + pkg.version), '文案表版本一致');

  console.log('\nALL PASS — v1.8.26 申请开通小区重做校验通过（' + pass + ' 项）');
  process.exit(0);
})().catch(e => { console.error('FAIL: 异步运行时异常 ' + (e && e.stack || e)); process.exit(1); });
