/*
 * v1.8.28 专项校验：修复试用版「上传失败」
 *  1) app.json 不声明未开通的 chooseLocation（微信会在上传/审核环节拦截）
 *  2) 非运行文件（申请材料 / tools / md / xmind）不进代码包
 *  3) 地图选点走降级提示：接口未开通时弹「地图选点暂不可用」，不影响手填提交
 *  4) 版本统一（按当前包版本通用断言）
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
const pkg = JSON.parse(read('package.json'));
const project = JSON.parse(read('project.config.json'));
const js = read('pages/index/index.js');

console.log('\n[1] 接口开通后声明恢复（v1.8.30）');
const priv = appJson.requiredPrivateInfos || [];
assert(priv.indexOf('chooseLocation') >= 0, 'app.json 已恢复 chooseLocation 声明（后台已开通）');
assert(priv.indexOf('getLocation') >= 0, 'getLocation 声明保留');
assert(!fs.existsSync(path.join(BASE, '申请接口材料')), '申请材料已移出代码包目录');

console.log('\n[2] packOptions 忽略规则覆盖非运行文件');
const ignores = (project.packOptions && project.packOptions.ignore || []).map(x => (x.type || '') + ':' + (x.value || ''));
assert(ignores.indexOf('folder:tools') >= 0, '忽略 tools 校验脚本目录');
assert(ignores.indexOf('suffix:.md') >= 0 && ignores.indexOf('suffix:.xmind') >= 0, '忽略 md / xmind 文档');
assert(ignores.indexOf('suffix:.genie') >= 0, '忽略应用卡标记文件');

console.log('\n[3] 地图选点降级提示仍在，手填流程不受影响');
assert(js.includes("wx.showModal({ title: '地图选点暂不可用'"), '接口不可用时弹可操作提示');
assert(js.includes('可直接手动填写小区名称和所在省市区'), '提示中给出手动填写兜底');
assert(read('pages/index/index.wxml').includes('catchtap="pickApplyLocation"'), '地图选点入口保留供后台开通后使用');

console.log('\n[4] 版本统一');
assert(/^1\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式正确（' + pkg.version + '）');
assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
assert(read('pages/index/index.wxml').includes('v' + pkg.version), '设置页版本一致');
assert(read('utils/txt.js').includes('当前版本 v' + pkg.version), '文案表版本一致');

console.log('\nALL PASS — v1.8.28 上传失败修复校验通过（' + pass + ' 项）');
process.exit(0);
