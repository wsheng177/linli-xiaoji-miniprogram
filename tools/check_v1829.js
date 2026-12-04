/* v1.8.29 专项校验：修复上传失败 80058（scope.userLocation.desc 超 30 字符）
 * 根因：v1.8.27 把 desc 加长到 32 字，微信 CI 报 80058「desc of scope.userLocation exceeds 30」，
 *       v1.8.28 撤销 chooseLocation 声明时漏改 desc，导致继续失败。
 * 本脚本锁死：desc 非空、<=30 字、不含地图选点长文案；版本号一致；chooseLocation 仍未声明。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++;
}

const appJson = JSON.parse(read('app.json'));
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const txt = read('utils/txt.js');

console.log('\n[1] 80058 根因：位置用途说明必须 <= 30 字符');
const desc = appJson.permission && appJson.permission['scope.userLocation'] &&
  appJson.permission['scope.userLocation'].desc;
assert(typeof desc === 'string' && desc.length > 0, 'scope.userLocation.desc 存在且非空');
assert(desc.length <= 30, 'desc 不超过 30 字符（当前 ' + desc.length + '）');
assert(desc.indexOf('选择小区位置') < 0, 'desc 不含导致超限的「选择小区位置」长文案');
assert(desc === '用于显示你与附近小区的真实距离', 'desc 回到 v1.8.26 已验证可上传的原文');

console.log('\n[2] 未开通接口声明仍保持撤销');
assert(!(appJson.requiredPrivateInfos || []).includes('chooseLocation'), '后台未开通时不声明 chooseLocation');
assert((appJson.requiredPrivateInfos || []).includes('getLocation'), 'getLocation 声明保留');

console.log('\n[3] 地图选点代码与失败提示保留，功能不回退');
assert(js.includes('pickApplyLocation()'), '地图选点入口保留');
assert(js.includes('wx.chooseLocation({'), '微信地图选点调用保留');
assert(js.includes('地图选点暂不可用'), '接口未开通时的友好提示保留');
assert(js.includes('wx.getSetting({'), '授权前置检查保留');

console.log('\n[4] 版本号一致 v1.8.29');
assert(pkg.version === '1.8.29', 'package.json 版本 1.8.29');
assert(js.includes('版本 v1.8.29'), '关于页版本 v1.8.29');
assert(wxml.includes('v1.8.29'), '页面版本 v1.8.29');
assert(txt.includes('当前版本 v1.8.29'), '文案表版本 v1.8.29');
assert(!js.includes('v1.8.28') && !wxml.includes('v1.8.28') && !txt.includes('当前版本 v1.8.28'), '无 v1.8.28 残留');

console.log('\n[5] 代码包清洁：非运行文件不进入上传包');
assert(!fs.existsSync(path.join(root, '申请接口材料')), '申请材料目录不在代码包内');
assert(!fs.existsSync(path.join(root, 'CHANGELOG.md')) === false, 'CHANGELOG 存在但由 packOptions.ignore 排除');
const pc = JSON.parse(read('project.config.json'));
const ig = (pc.packOptions && pc.packOptions.ignore || []).map(x => x.value);
assert(ig.indexOf('tools') >= 0 && ig.indexOf('.md') >= 0 && ig.indexOf('.xmind') >= 0 && ig.indexOf('.genie') >= 0,
  'packOptions.ignore 排除 tools/md/xmind/genie');

console.log('\n[v1.8.29] 全部 ' + pass + ' 项校验通过');
