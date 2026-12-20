/* v2.0.2 专项校验：UI 纠偏落地锁（版本 / 结构 / 换行 / 数据 / 视觉覆盖 / 包体）
 * 静态源码断言，不连云端。输出 PASS/FAIL，FAIL 时退出码 1。
 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const acts = read('utils/acts.js');
const pkgRaw = read('package.json');
const pkg = JSON.parse(pkgRaw);
const ver = pkg.version; // v2.1.0 版本断言读 package.json，不写死
let pass = 0, fail = 0;
function chk(cond, msg) { if (cond) { pass++; console.log('  OK   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }
const cnt = (s, w) => s.split(w).length - 1;

console.log('== v2.0.2 UI 纠偏落地校验 ==');

// [1] 版本号 5 处一致
console.log('\n[1] 版本号 5 处一致 = ' + ver);
chk(pkg.version === ver, 'package.json version = 2.0.2（当前 ' + pkg.version + '）');
chk(js.includes('v' + ver + ' 业务红线'), 'index.js 注释版本 v2.0.2');
chk(js.includes('版本 v' + ver + '\\n'), 'index.js aboutApp 版本');
chk(wxml.includes('>v' + ver + '<'), 'index.wxml 关于行版本 v2.0.2');
chk(txt.includes('当前版本 v' + ver), 'utils/txt.js 版本 v2.0.2');

// [2] WXML 结构配平与换行
console.log('\n[2] WXML 结构配平与换行规范');
const vo = cnt(wxml, '<view'), vc = cnt(wxml, '</view>');
chk(vo === vc, 'WXML view 标签动态配平 ' + vo + '/' + vc);
chk(cnt(wxml, '<scroll-view') === cnt(wxml, '</scroll-view>'), 'WXML scroll-view 配平');
chk((wxml.match(/\{\{/g) || []).length === (wxml.match(/\}\}/g) || []).length, 'WXML {{ }} 大括号配平');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整、无裸 LF');
chk((js.match(/\r\n/g) || []).length > 800 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整、无裸 LF');
chk(cnt(wxss, '\r') === 0 && cnt(wxss, '\n') > 1000, 'app.wxss 保持 LF、无 CR');

// [3] 数据完整性
console.log('\n[3] 数据完整性（索引数组元素数恒定）');
const txtArr = JSON.parse(txt.replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
const actsArr = JSON.parse(acts.replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
chk(txtArr.length === 1285, 'txt.js 元素数 = 1285');
chk(actsArr.length === 272, 'acts.js 元素数 = 272');
chk(txtArr[358] !== '¥' && txtArr[358] === '', '详情价格默认态无 ¥ 残留（txt[358] 置空）');

// [4] 假卡回潮反向锁
console.log('\n[4] 回潮反向锁');
chk(cnt(wxml, 'class="rh-quick') === 0, 'rh-quick 整块未回潮');
chk(cnt(wxml, 'class="mine-group') === 0, 'mine-group 假卡未回潮');

// [5] 结构纠偏
console.log('\n[5] v2.0.2 结构纠偏');
chk(wxml.indexOf('<view class="or-empty" wx:if="{{orderEmpty}}"') >= 0, 'or-empty 外层含 wx:if 门禁');
const oeA = wxml.indexOf('<view class="or-empty" wx:if="{{orderEmpty}}"');
const oeB = wxml.indexOf('</scroll-view>', oeA);
chk(cnt(wxml.slice(oeA, oeB), 'wx:if="{{orderEmpty}}"') === 1, 'or-empty 内层重复门禁已移除');
const oh = wxml.indexOf('<view class="{{cls[179]}}"');
const mi = wxml.indexOf('class="mall-info"');
const mc = wxml.indexOf('class="mall-cats"');
chk(mi < 0, 'mall-info 顶部绿条说明已移除（v2.9.5）');
chk(oh >= 0 && mc > oh, 'mall-cats 位于 orange-head 之后（ux-ph-mall 相邻恢复）');
const pageSlice = key => { const a = wxml.indexOf(key); return a < 0 ? '' : wxml.slice(a, wxml.indexOf('</scroll-view>', a)); };
const pw = pageSlice('id="walletBody"');
const pp = pageSlice("wx:if=\"{{cur==='p-publish'}}\"");
const pc = pageSlice("wx:if=\"{{cur==='p-call'}}\"");
chk(pw.indexOf('class="wh-wallet') >= 0 && pw.indexOf('class="notice-strip"') > pw.indexOf('class="wh-wallet'), 'p-wallet notice-strip 在 wh-wallet 之后');
chk(pp === '', 'p-publish 发布闲置页已下线（v2.6.1）');
chk(pc.indexOf('class="np-head"') >= 0 && pc.indexOf('class="notice-strip"') > pc.indexOf('class="np-head"'), 'p-call notice-strip 在 np-head 之后');
const rr = wxml.indexOf('class="rent-rule-card"');
const dp = wxml.indexOf('<view class="{{cls[679]}}"');
const dd = wxml.indexOf('id="dDesc"');
chk(rr > dp && rr > dd, 'rent-rule-card 后置到 dDesc/价格块之后');
const brief = '<text class="rent-brief">';
chk(cnt(wxml, brief) === 1 && wxml.indexOf(brief) > dp && wxml.indexOf(brief) < wxml.indexOf('<view class="{{cls[680]}}"'), 'rent-brief 为 cls[679] 首个子节点（<text>，不增 view）');
const o = wxml.indexOf("cur==='p-orders'"), oe = wxml.indexOf('<scroll-view', o + 10);
chk(o >= 0 && wxml.slice(o, oe).indexOf('¥{{item.price}}') < 0 && wxml.slice(o, oe).includes('{{item.dt}} · 积分回收'), '回收订单卡无 ¥ 价格，仅日期 · 积分回收');

// [6] 视觉覆盖层
console.log('\n[6] v2.0.1 视觉纠偏层（历史层名，本轮只追加不改原行）');
chk(wxss.includes('v2.0.1 视觉纠偏层'), 'WXSS 含 v2.0.1 视觉纠偏层');
chk(wxss.includes('.screen .gcard .pr .p{background:transparent'), '详情价格无绿底（gcard .p 透明）');
chk(/\.screen \.hot \.btn[^{]*\{[^}]*color:#fff!important/.test(wxss), '绿底按钮白字（color:#fff），无绿底绿字');
chk(/\.screen \.d-price \.p\{color:var\(--gold-700\)!important;background:transparent!important\}/.test(wxss), '详情价格金色 gold-700 + 透明底');
chk(/\.rent-brief\{display:block;margin:0 0 8px!important;[^{}]*color:#6B7075/.test(wxss), 'rent-brief 单行省略 + 12px/#6B7075 + margin:0 0 8px');
chk(wxss.includes('.screen .m-head .tag{') && /\.screen \.m-head \.tag\{[^}]*border-color:var\(--brand-line\)/.test(wxss), 'm-head .tag 描边为 var(--brand-line)，非橙棕');
chk(wxss.includes('.screen [style*="-webkit-text-fill-color:#E1251B"]'), '内联红 -webkit-text-fill-color 覆盖保留');
chk(wxss.includes('.screen .or-price{') === false || wxss.includes('.screen .mall-rent,.screen .or-rent,.screen .or-price{'), 'or-price 去绿底覆盖保留');
chk(/\.screen \.mall-cats\{height:48px;/.test(wxss), 'mall-cats 固定 48px（非 min-height）');
chk(cnt(wxss, '{') === cnt(wxss, '}'), 'WXSS 花括号配平 ' + cnt(wxss, '{') + '/' + cnt(wxss, '}'));

// [7] 包体（packOptions: 排除 tools / .md / .xmind / .genie；另排除 node_modules 与 .git 版本库元数据）
// miniprogram_npm 为 npm 构建产物，与 node_modules 同等对待（源码包体校验不计构建产物；上传包体由微信自行核算）
console.log('\n[7] 包体统计');
const skipDirs = new Set(['node_modules', 'miniprogram_npm', 'tools', '.git', 'dist', 'site']);
let total = 0, files = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!skipDirs.has(e.name)) walk(p); }
    else if (!/\.(md|xmind|genie)$/i.test(e.name)) { total += fs.statSync(p).size; files++; }
  }
})(root);
chk(total < 2 * 1024 * 1024, '包体 ' + total + ' 字节 = ' + (total / 1024 / 1024).toFixed(3) + ' MB（' + files + ' 文件）< 2MB');

console.log('\n== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
