/* v1.8.31 专项校验：金价动态化（不再是写死 768）
 * 1) GOLD 改为 let 可变，保留 768 兜底
 * 2) 云数据层暴露 goldPrice 公开只读表访问
 * 3) loadGoldPrice() 存在：云端读取 → 更新 GOLD/txt[3]/缓存，失败用缓存兜底
 * 4) 启动时调用 loadGoldPrice
 * 5) store 有 gold 缓存结构
 * 6) 版本号四处一致（通用写法，不写死）
 * 注意：本脚本只做静态源码断言，不连真实云端；云端表数据由 automation 每日写入。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const js = read('pages/index/index.js');
const cd = read('utils/cloud-data.js');
const store = read('utils/store.js');
const pkg = JSON.parse(read('package.json'));
const wxml = read('pages/index/index.wxml');
const txt = read('utils/txt.js');

console.log('\n[1] GOLD 改为可变的动态基准');
assert(/let GOLD = Number\(D\.GOLD\) \|\| 768/.test(js), 'GOLD 用 let 声明且保留 768 兜底');
assert(!/const GOLD = Number\(D\.GOLD\)/.test(js), '不再是写死的 const GOLD');

console.log('\n[2] 云数据层暴露金价表（公开只读）');
assert(cd.includes("table: 'jdxj_gold_price'"), 'cloud-data 定义 jdxj_gold_price 访问');
assert(/goldPrice/.test(cd) && /module\.exports[\s\S]*goldPrice/.test(cd), 'goldPrice 已从 cloud-data 导出');

console.log('\n[3] 动态金价加载逻辑完整');
assert(js.includes('loadGoldPrice()'), '存在 loadGoldPrice 方法');
assert(js.includes('CLOUD.goldPrice.list()'), '从云端金价表读取');
assert(js.includes('GOLD = price'), '读到云端价后更新全站折算基准 GOLD');
assert(js.includes('txt[3] = price.toFixed(2)'), '刷新首页金色横条价格');
assert(js.includes('txt[6] = date ?'), '口径带交易日，展示为每日更新');
assert(js.includes('this.store.gold ='), '写入本机缓存');
assert(js.includes("txt[i].indexOf('768.00') >= 0"), '静态文案写死的 768.00 同步替换为当日价');
assert(js.includes('}).catch(() => false)'), '云端失败有兜底，不抛错阻断页面');
assert(js.includes('this.loadGoldPrice();'), 'onLoad 启动时调用金价加载');

console.log('\n[4] 本机缓存结构');
assert(store.includes('gold: { price: 768'), 'store 有 gold 缓存字段');

console.log('\n[5] 版本号四处一致（通用写法）');
assert(/^1\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式正确（' + pkg.version + '）');
assert(js.includes('版本 v' + pkg.version), '关于弹层版本一致');
assert(wxml.includes('v' + pkg.version), '设置页版本一致');
assert(txt.includes('当前版本 v' + pkg.version), '文案表版本一致');

console.log('\n[v1.8.31] 全部 ' + pass + ' 项校验通过');
