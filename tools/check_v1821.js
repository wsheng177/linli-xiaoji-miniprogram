/* v1.8.21 专项校验：云服务真实化 / 真实定位 / 扫码充值闭环 */
'use strict';
const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('  ok - ' + msg);
}
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }
function exists(rel) { return fs.existsSync(path.join(BASE, rel)); }

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const appJson = JSON.parse(read('app.json'));
const appJs = read('app.js');
const cloudJs = read('utils/cloud.js');
const cloudData = read('utils/cloud-data.js');
const geo = read('utils/geo.js');
const pkg = JSON.parse(read('package.json'));
const cm = require(path.join(BASE, 'utils/communities.js'));

console.log('\n[1] 版本与文档一致性');
/* 版本允许 v1.8.21 及后续修订版（如 v1.8.22），但各用户可见处必须一致 */
const verRe = new RegExp('^v' + pkg.version.replace(/\./g, '\\.') + '$');
const aboutVer = (js.match(/版本 (v1\.8\.\d+)/) || [])[1] || '';
const txtVer = (txt.match(/当前版本 (v1\.8\.\d+)/) || [])[1] || '';
const setVer = (wxml.match(/np-row-r">(v1\.8\.\d+)<\/text>/) || [])[1] || '';
assert(verRe.test(aboutVer), '关于弹层版本为 v1.8.21+ （当前 ' + aboutVer + '）');
assert(verRe.test(txtVer) && txtVer === aboutVer, '文案表版本与关于弹层一致（' + txtVer + '）');
assert(verRe.test(setVer) && setVer === aboutVer, '设置页版本与关于弹层一致（' + setVer + '）');
assert('v' + pkg.version === aboutVer, 'package.json 版本与用户可见处一致');
assert(!js.includes('v1.8.20') && !wxml.includes('v1.8.20') && !txt.includes('v1.8.20'), '用户可见处无旧版本号');

console.log('\n[2] 真实定位与距离');
assert(exists('utils/geo.js') && geo.includes('distanceKm'), 'geo.js 提供球面距离计算');
assert(geo.includes('wx.getLocation') === false || js.includes("type: 'gcj02'"), '真实定位使用 gcj02 坐标系');
assert(js.includes('wx.getLocation({') && js.includes("type: 'gcj02'"), '页面调用微信原生定位');
assert(js.includes('locReal') && js.includes('locCoordText'), '定位来源与坐标可见');
assert(js.includes('recalcDistances(lat, lng)') && js.includes('list.sort((a, b) => (a.distKm'), '定位后按真实距离重排（v1.8.38 起排序在 filterCommunities 内完成）');
assert(appJson.permission && appJson.permission['scope.userLocation'], 'app.json 声明位置权限');
assert((appJson.requiredPrivateInfos || []).includes('getLocation'), 'app.json 声明 getLocation 隐私接口');
assert(cm.LIST.length >= 126 && cm.LIST.every(c => typeof c.lat === 'number' && typeof c.lng === 'number'), '社区 + 校园均有经纬度（数量只增不减）');
assert(cm.LIST.every(c => /^\d+\.\d{1,2}km$/.test(c.dist)), '每个小区距离格式有效');

console.log('\n[3] 云服务地基');
assert(pkg.dependencies['@tencent-ai/workbuddy-cloud-sdk'] === 'dev', 'SDK 使用 dev 通道');
assert(cloudJs.includes("require('@tencent-ai/workbuddy-cloud-sdk/miniprogram')"), '使用小程序官方 SDK 子路径');
assert(cloudJs.includes('createMiniProgramWorkBuddyCloud'), '使用官方工厂初始化');
assert(cloudJs.includes('endpoint: PUBLIC_CONFIG.endpoint') && cloudJs.includes('publishableKey: PUBLIC_CONFIG.publishableKey'), 'endpoint 与 publishableKey 同时传入');
assert(cloudJs.includes('workBuddyOAuthClientId: PUBLIC_CONFIG.workBuddyOAuthClientId'), '小程序 OAuth clientId 已传入');
assert(cloudJs.includes('createDiagnosticWx'), '云请求诊断已接入');
assert(appJs.includes('ensureSession()') && appJs.includes('resetSession()'), 'App 层会话缓存已接入');
assert(exists('utils/workbuddy-data-access.js') && cloudData.includes('createTableAccess'), '官方数据访问层已就位');
['jdxj_users', 'jdxj_recycles', 'jdxj_orders', 'jdxj_wallet_flow', 'jdxj_products',
  'jdxj_chat_msgs', 'jdxj_feedbacks', 'jdxj_addresses', 'jdxj_recharges'].forEach(t => {
  assert(cloudData.includes(t), '云表已封装：' + t);
});

console.log('\n[4] 真实登录与云端读写');
assert(js.includes('loginWithWechat()') && js.includes('wx.login({'), '微信登录走 wx.login');
assert(js.includes('signInWithWechat(code, appid)'), '微信登录走云端换会话');
assert(js.includes('sendOtp({ phone })') && js.includes('verifyOtp({'), '手机号登录走云端 OTP');
assert(js.includes('restoreCloudSession()') && js.includes('loadCloudPrivateData()'), '启动恢复云会话与私有数据');
assert(js.includes("if (A0 === 'wechat') this.loginWithWechat();"), '登录入口已接真实微信登录');
assert(js.includes('cloudWrite(CLOUD.recycles') && (js.includes('CLOUD.feedbacks.create') || js.includes('cloudWrite(CLOUD.feedbacks')), '发布与反馈写云端');
assert(js.includes('cloudWrite(CLOUD.orders') && js.includes('cloudWrite(CLOUD.walletFlow'), '下单与兑换写云端');
assert(js.includes('cloudWrite(CLOUD.chatMsgs'), '群聊消息写云端');
assert(js.includes("CLOUD_CLIENT.auth.signOut()"), '退出登录调用云端 signOut');
assert(js.includes('deleteCloudUserData()'), '注销删除云端业务数据');
assert(!js.includes('演示码，仅本机可见'), '无本机演示验证码');

console.log('\n[5] 扫码充值真实闭环');
assert(exists('utils/qrcode.js') && js.includes("require('../../utils/qrcode.js')"), '二维码库已内联为本地模块（不依赖 npm 构建）');
assert(!pkg.dependencies || !pkg.dependencies['qrcode-generator'], 'package.json 不再声明 qrcode npm 依赖');
assert(js.includes('toggleMyQr()') && js.includes('drawMyQr()'), '个人资料提供我的充值码');
assert(wxml.includes('id="myQrCanvas"'), '页面有可渲染的二维码画布');
assert(wxss.includes('.np-qr-canvas'), '二维码画布样式已补齐');
assert(js.includes('jdxj://recharge?phone='), '充值码包含用户手机号');
assert(js.includes("CLOUD_CLIENT.database.rpc('jdxj_credit_recharge'"), '充值走云端事务入账');
assert(!wxml.includes('本机演示，不接真实钱包'), '扫码充值不再标注演示');
assert(!js.includes('（本机演示）'), '充值提示不再是本机演示');
assert(js.includes('cloudRecharges') && wxml.includes("{{cloudSynced?'云端已同步':'本机缓存'}}"), '钱包显示云端同步状态');

console.log('\n[6] 用户可见文案无演示残留');
assert(!js.includes('演示版不提供密码重置') && !js.includes('本小程序为演示版'), '登录与忘记密码文案已真实化');
assert(!wxml.includes('演示数据保存在本机'), '钱包流水不再标注演示数据');
assert(!js.includes('演示环境不加载大图') && !js.includes('本机录音未生成文件'), '材料预览与语音提示已真实化');
assert(!wxml.includes('演示数据保存在你的手机'), '隐私政策不再宣称仅本机保存');
assert(wxml.includes('云端并按账号隔离'), '隐私政策说明云端存储范围');

console.log('\n[7] 页面结构与隐私清单');
const pages = wxml.match(/cur==='p-[\w-]+'/g) || [];
assert(pages.length >= 50 && new Set(pages).size === pages.length, '页面结构正常（' + pages.length + ' 页，无重复）');
const privacyFile = '.wbapp_RlLgx1WN9y4FyHZy7KF0I1.privacy.json';
assert(exists(privacyFile), '隐私能力清单存在');
const privacy = JSON.parse(read(privacyFile));
const keys = privacy.map(x => Object.keys(x)[0]);
['Location', 'Album', 'Record', 'Clipboard', 'PhoneNumber', 'Address', 'EXOrderInfo', 'EXUserPublishContent'].forEach(k => {
  assert(keys.indexOf(k) >= 0, '隐私能力已声明：' + k);
});
assert(new Set(keys).size === keys.length, '隐私能力无重复');

console.log('\n[v1.8.21 专项校验] ' + pass + ' 项全部通过 ✅');
process.exit(0);
