/* v1.8.30 专项校验：地图选点接口后台开通，恢复 chooseLocation 声明并可真正打开微信地图
 * 锁死：1) requiredPrivateInfos 同时含 getLocation + chooseLocation
 *      2) scope.userLocation.desc 仍为 15 字原文（<=30，80058 铁律不回退）
 *      3) 地图选点代码/授权检查/失败分支完整保留
 *      4) 非运行文件不进包、版本号四处一致
 * 注意：版本断言用当前包通用写法，不写死具体版本号。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const appJson = JSON.parse(read('app.json'));
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const txt = read('utils/txt.js');
const project = JSON.parse(read('project.config.json'));

console.log('\n[1] 接口开通后声明恢复');
const priv = appJson.requiredPrivateInfos || [];
assert(priv.indexOf('chooseLocation') >= 0, 'requiredPrivateInfos 含 chooseLocation（后台已开通）');
assert(priv.indexOf('getLocation') >= 0, 'getLocation 声明保留（真实定位不受影响）');

console.log('\n[2] 80058 铁律：desc 保持 <= 30 字');
const desc = appJson.permission && appJson.permission['scope.userLocation'] &&
  appJson.permission['scope.userLocation'].desc;
assert(typeof desc === 'string' && desc.length > 0, 'scope.userLocation.desc 存在且非空');
assert(desc.length <= 30, 'desc 不超过 30 字符（当前 ' + desc.length + '）');
assert(desc === '用于显示你与附近小区的真实距离', 'desc 保持 v1.8.26 已验证可上传的 15 字原文，未因接口开通再加长');

console.log('\n[3] 地图选点能力完整保留');
assert(js.includes('pickApplyLocation()'), '地图选点入口方法保留');
assert(js.includes('wx.chooseLocation({'), '微信原生地图选点调用保留');
assert(js.includes('wx.getSetting({'), '调用前授权检查保留');
assert(js.includes("wx.showModal({ title: '地图选点暂不可用'"), '失败兜底提示保留');
assert(wxml.includes('catchtap="pickApplyLocation"'), '申请页地图选点按钮保留');

console.log('\n[4] 版本号四处一致（通用写法）');
assert(/^1\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式正确（' + pkg.version + '）');
assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
assert(wxml.includes('v' + pkg.version), '页面版本一致');
assert(txt.includes('当前版本 v' + pkg.version), '文案表版本一致');

console.log('\n[5] 代码包清洁');
assert(!fs.existsSync(path.join(root, '申请接口材料')), '申请材料目录不在代码包内');
const ig = (project.packOptions && project.packOptions.ignore || []).map(x => x.value);
assert(ig.indexOf('tools') >= 0 && ig.indexOf('.md') >= 0 && ig.indexOf('.xmind') >= 0 && ig.indexOf('.genie') >= 0,
  'packOptions.ignore 排除 tools/md/xmind/genie');

console.log('\n[v1.8.30] 全部 ' + pass + ' 项校验通过');
