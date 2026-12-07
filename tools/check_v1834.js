/* v1.8.34 专项校验：全局输入框高度修复（文字只显示一半 → 明确 height/line-height）
 * 1) 修复区块存在且带版本标记
 * 2) 每个实际使用的输入框类都有明确 height 与 line-height
 * 3) 群聊 chat-input 输入框高度 38px / 行高 20px（用户点名问题）
 * 4) 表单类 .in / .np-field-i / .np-edit-input / .np-ca-input 等高度齐全
 * 5) textarea 类高度与行高齐全
 * 6) 白简风未破坏：no 深色输入框基础样式被误改、CRLF/LF 换行未被破坏
 * 7) 版本号四处一致（通用写法，不写死具体版本号）
 * 只做静态源码断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const wxss = read('app.wxss');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');

/* 1) 修复区块存在 */
assert(wxss.indexOf('v1.8.34 输入框高度基准') >= 0, 'app.wxss 含 v1.8.34 输入框高度修复区块');

/* 2) 每个实际输入框类都有明确 height 与 line-height */
const rules = [
  ['mp-input', '.mp-input{height:36px;line-height:36px}'],
  ['in 表单', '.in{height:44px;line-height:22px'],
  ['in.mp-input 组合', '.in.mp-input,.in.in-ro.mp-input{height:44px;line-height:22px}'],
  ['textarea 组合', '.in.mp-textarea.mp-input,.mp-textarea{height:74px;line-height:1.6'],
  ['群聊输入', '.chat-input .mp-input{height:38px;line-height:20px'],
  ['顶部搜索', '.hd-search .mp-input{height:34px;line-height:34px'],
  ['首页搜索', '.home-search-input{height:33px;line-height:33px'],
  ['价格输入', '.price-input .mp-input{height:30px;line-height:30px}'],
  ['步进器', '.stepper .mp-input{line-height:38px}'],
  ['搜索页', '.np-search-box input{height:36px;line-height:36px}'],
  ['资料编辑', '.np-edit-input{height:36px;line-height:36px}'],
  ['地址字段', '.np-field-i{height:44px;line-height:44px}'],
  ['注册手机', '.np-reg-phone-i{height:44px;line-height:44px}'],
  ['小区中心搜索', '.np-hub-search-input{height:34px;line-height:34px}'],
  ['充值额度', '.np-rc-input{height:34px;line-height:34px}'],
  ['申请表单', '.np-ca-input{height:46px;line-height:24px'],
  ['后台输入', '.admin-in.mp-input{height:41px;line-height:41px}'],
  ['兑换数值', '.ex-num.mp-input{height:40px;line-height:40px}']
];
rules.forEach(([name, needle]) => assert(wxss.indexOf(needle) >= 0, '高度规则存在: ' + name));

/* 3) 群聊输入框点名修复：必须有 height + line-height，且圆角随高度调整 */
assert(/\.chat-input \.mp-input\{[^}]*height:38px/.test(wxss), '群聊输入框高度 38px');
assert(/\.chat-input \.mp-input\{[^}]*line-height:20px/.test(wxss), '群聊输入框行高 20px');
assert(/\.chat-input \.mp-input\{[^}]*border-radius:19px/.test(wxss), '群聊输入框圆角 19px 与高度匹配');

/* 4) 覆盖 wxml 中实际使用的所有输入框 class（动态 cls 按 cls.js 解析） */
const CLS = require(path.join(root, 'utils/cls.js'));
const inputRe = /<(input|textarea)\b[^>]*>/g;
let m, total = 0, uncovered = [];
const coveredClasses = ['mp-input','in','np-reg-phone-i','np-hub-search-input','np-rc-input','np-ca-input','np-edit-input','np-field-i','admin-in','ex-num','home-search-input','np-fb-text','np-editor','np-appeal-reason','av-textarea','an-input','pp-input','np-f4-input','np-f4-area',''];
/* v1.8.104 旧店铺端（.sh-input 表单）已下线并统一到「我的货架」，样式随之下线，故不再纳入高度铁律覆盖表 */
/* v1.8.69 支付结算输入框：.pp-input 必须自带 height + line-height（与铁律同标准） */
assert(/\.pp-input\s*\{[^}]*height:\s*40px[^}]*line-height:\s*40px/.test(wxss), '支付结算输入框 pp-input 高度规则存在');
/* v1.8.99 四大入口表单输入框必须自带高度与行高 */
assert(/\.np-f4-input\s*\{[^}]*height:\s*38px[^}]*line-height:\s*38px/.test(wxss), '四入口输入框 np-f4-input 高度规则存在');
assert(/\.np-f4-area\s*\{[^}]*min-height:\s*74px[^}]*line-height:/.test(wxss), '四入口文本域 np-f4-area 行高规则存在');
while ((m = inputRe.exec(wxml))) {
  total++;
  const cm = m[0].match(/class="([^"]*)"/);
  let c = cm ? cm[1] : '';
  // {{cls[N]}} 整段替换为实际类名（含花括号一起去掉）
  c = c.replace(/\{\{cls\[(\d+)\]\}\}/g, (_, n) => CLS[+n] || '');
  // 拆出所有 token，只要有一个在覆盖清单内即视为已覆盖
  const tokens = c.split(/\s+/).filter(Boolean);
  const ok = tokens.length === 0 || tokens.some(t => coveredClasses.indexOf(t) >= 0);
  if (!ok) uncovered.push(c);
}
assert(total >= 45, '输入框总数 >= 45（实际 ' + total + '）');
assert(uncovered.length === 0, '所有输入框 class 均被高度规则覆盖（未覆盖: ' + uncovered.join(',') + '）');

/* 5) 换行符未被破坏：app.wxss 应全 LF，不能混入 CRLF */
assert((wxss.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF 换行（CRLF=0）');

/* 6) 白简风基础样式未被误改 */
assert(wxss.indexOf('.np-ca-input:focus{border-color:#E1251B}') >= 0, '申请表单聚焦样式保留');
assert(wxss.indexOf('.admin-in:-webkit-autofill') >= 0, '后台输入框 autofill 样式保留');

/* 7) 版本号四处一致（通用写法）：从 package.json 取值 */
const ver = pkg.version;
assert(/^\d+\.\d+\.\d+$/.test(ver), 'package.json 版本号格式正确: ' + ver);
assert(js.indexOf('版本 v' + ver + '\\n') >= 0 || js.indexOf('版本 v' + ver + '\n') >= 0, 'index.js 关于弹窗版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'index.wxml 关于行版本一致');
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本一致');

console.log('\n[v1.8.34] 输入框高度修复校验 ' + pass + ' 项全 PASS');
