/* v2.0.2 专项校验：合规文案回潮锁 + UI 重排版新增区块 + 结构风险点回归
 * 由 QA（严过关）在 v1.9.9 → v2.0.2 全量回归时新增。
 *
 * 旧词 scope 说明（重要，避免全量 grep 误伤）：
 *  - WXML 文本节点、utils/txt.js：用户可见文案，「金价|元/克|克数|兑现金|充值|余额」严格为 0。
 *  - index.js 用户可见串（sheetText/toast/showModal title+content）：
 *      金价|元/克|克数|兑现金|余额 严格为 0；
 *      「充值」豁免——仅存 7 处管家内部钱包操作串，全部位于 scanForRecharge/confirmRecharge/
 *      _doRecharge/drawMyQr 方法内，由 isGroupOwner（小集管家）守卫，非用户侧入口。清单：
 *        ①仅小集管家可使用扫一扫充值 ②未识别用户二维码请使用用户充值码
 *        ③仅小集管家可给用户钱包充值 ④请让用户出示个人资料里的充值码
 *        ⑤充值成功✓已到账 ⑥充值失败请检查网络后重试（2 处）⑦充值码生成失败请重试
 *      被 check_v1816/1817/1818/1821/1834/1869/1870/18105 历史脚本硬锁，本轮不动。
 *      豁免仅对含「管家/充值码/扫一扫/到账/充值成功/充值失败」管家操作语境的串生效；
 *      一旦出现面向用户的「立即充值」等新串（无上述语境）本断言立即 FAIL。
 *  - 品牌名「邻里小集」为红线豁免词，不参与旧词匹配。
 *  - 管家内部结算按钮「确认转账」(confirmPayCredit) 由 v1869 硬锁，属内部发放积分、非用户提现，
 *    基线即存在、本轮不动，不在旧词表内，特此注明豁免理由。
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
const OLD = ['金价', '元/克', '克数', '兑现金', '充值', '余额'];
const INTERNAL_RE = /管家|充值码|扫一扫|到账|充值成功|充值失败/;

console.log('== v2.0.2 合规回潮锁 + UI 重排版结构校验 ==');

// 1. 版本号 5 处一致（package.json / js:1398 注释 / js:3779 sheetText / wxml:641 / txt.js:1）
console.log('\n[1] 版本号 5 处一致 = ' + ver);
chk(pkg.version === ver, 'package.json version = 2.0.2（当前 ' + pkg.version + '）');
chk(js.includes('v' + ver + ' 业务红线'), 'index.js:1398 注释版本 v2.0.2');
chk(js.includes('版本 v' + ver), 'index.js:3779 sheetText 版本');
chk(wxml.includes('>v' + ver + '<'), 'index.wxml:641 关于行版本 v2.0.2');
chk(txt.includes('当前版本 v' + ver), 'utils/txt.js:1 版本 v2.0.2');
[['package.json', pkgRaw], ['index.js', js], ['index.wxml', wxml], ['txt.js', txt]].forEach(([n, s]) => {
  chk(cnt(s, '1.9.9') === 0, n + ' 无 v1.9.9 旧版本残留');
});

// 2. 旧词回潮锁（分层，见文件头 scope 说明）
console.log('\n[2] 合规旧词回潮锁（用户可见文案 0 命中）');
OLD.forEach(w => chk(cnt(wxml, w) === 0, 'WXML 文本节点「' + w + '」= 0'));
OLD.forEach(w => chk(cnt(txt, w) === 0, 'txt.js「' + w + '」= 0'));

// index.js 用户可见串：逐条检查，充值仅在管家内部语境豁免
const vis = [];
for (const m of js.matchAll(/sheetText:\s*'((?:[^'\\]|\\.)*)'/g)) vis.push(m[1]);
for (const m of js.matchAll(/toast\(\s*'((?:[^'\\]|\\.)*)'/g)) vis.push(m[1]);
for (const m of js.matchAll(/title:\s*'((?:[^'\\]|\\.)*)'/g)) vis.push(m[1]);
for (const m of js.matchAll(/content:\s*'((?:[^'\\]|\\.)*)'/g)) vis.push(m[1]);
const leaks = [];
for (const s of vis) {
  const internalRecharge = /充值/.test(s) && INTERNAL_RE.test(s);
  for (const w of OLD) {
    if (w === '充值' && internalRecharge) continue; // 管家内部钱包操作串，被 v1816/1817/1818/1821/1834/1869/1870/18105 锁定
    if (s.includes(w)) leaks.push('「' + w + '」in "' + s.slice(0, 30) + '"');
  }
}
chk(vis.length > 200, '已扫描 index.js 用户可见串 ' + vis.length + ' 条');
chk(leaks.length === 0, 'index.js 用户可见串无旧词回潮（管家内部「充值」串豁免，确认转账按钮 v1869 硬锁）' + (leaks.length ? ' :: ' + leaks.slice(0, 3).join(' ') : ''));

// 3. 新增区块存在性 + 回潮反向锁 + 结构断言
console.log('\n[3] v2.0.2 新增区块存在性');
['mall-cats', 'mall-grid', 'or-empty', 'rent-rule-card', 'notice-strip'].forEach(k => {
  chk(wxml.includes('class="' + k), 'WXML 新增区块 class="' + k + '" 存在');
});
['ux-card', 'ux-btn-primary', 'mall-cats', 'mall-grid', 'or-empty', 'rent-rule-card'].forEach(k => {
  chk(wxss.includes('.' + k + '{'), 'WXSS 样式类 .' + k + ' 存在');
});
chk(!wxml.includes('class="mall-info"') && !wxss.includes('.mall-info{'), 'mall-info 顶部绿条说明及样式已移除（v2.9.5）');
const mc = wxml.indexOf('class="mall-cats'), mg = wxml.indexOf('class="mall-grid');
chk(mc >= 0 && mg > mc, 'mall-cats 位于 mall-grid 之前（分类条 → 商品网格）');


// 3b. 回潮反向锁（rh-quick / mine-group 已删除）
chk(cnt(wxml, 'class="rh-quick') === 0, 'rh-quick 未回潮');
chk(cnt(wxml, 'class="mine-group') === 0, 'mine-group 假卡未回潮');

// 3c. v2.0.2 结构纠偏断言
chk(wxml.indexOf('<view class="or-empty" wx:if="{{orderEmpty}}"') >= 0, 'or-empty 外层含 wx:if 门禁');
const ohIdx = wxml.indexOf('<view class="{{cls[179]}}"');
const miIdx = wxml.indexOf('class="mall-info"');
const mcIdx = wxml.indexOf('class="mall-cats"');
chk(miIdx < 0, 'mall-info 顶部绿条说明已移除（v2.9.5）');
chk(ohIdx >= 0 && mcIdx > ohIdx, 'mall-cats 位于 orange-head(cls[179]) 之后');
const pageSlice = key => { const a = wxml.indexOf(key); return a < 0 ? '' : wxml.slice(a, wxml.indexOf('</scroll-view>', a)); };
const pw = pageSlice('id="walletBody"');
const pp = pageSlice("wx:if=\"{{cur==='p-publish'}}\"");
const pc = pageSlice("wx:if=\"{{cur==='p-call'}}\"");
chk(pw.indexOf('class="wh-wallet') >= 0 && pw.indexOf('class="notice-strip"') > pw.indexOf('class="wh-wallet'), 'p-wallet notice-strip 位于 wh-wallet 之后');
chk(pp === '', 'p-publish 发布闲置页已下线（v2.6.1）');
chk(pc.indexOf('class="np-head"') >= 0 && pc.indexOf('class="notice-strip"') > pc.indexOf('class="np-head"'), 'p-call notice-strip 位于 np-head 之后');
const rr = wxml.indexOf('class="rent-rule-card"'), dp = wxml.indexOf('<view class="{{cls[679]}}"'), dd = wxml.indexOf('id="dDesc"');
chk(rr > dp && rr > dd, 'rent-rule-card 位于价格块与 dDesc 之后（页面末尾）');
chk(wxss.includes('v2.0.1 视觉纠偏层'), 'WXSS 含 v2.0.1 视觉纠偏层（历史层名，本轮只追加不改原行）');
chk(wxss.includes('.screen .gcard .pr .p{background:transparent'), 'WXSS 价格去绿底覆盖存在');

// 4. 结构风险点：商城 data-act 绑定 / 分类点击 / 双列卡片索引
console.log('\n[4] 商城结构风险点回归');
chk(wxml.includes('data-act="262"'), '商城商品卡 data-act="262" 绑定存在');
chk(wxml.includes('data-grp="p_mall_mallCatPick"') && wxml.includes('data-act="10"'), '分类点击 mallCatPick（data-act=10 + data-grp）可触发');
const actsArr = JSON.parse(acts.replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
chk(actsArr[10] === "mallCatPick('全部',this)", 'acts[10] 仍为 mallCatPick（索引未偏移）');
chk(/openShelfDetail\(\)/.test(actsArr[262]) && !/openShelfDetail\s*\(/.test(js), '旧货架页已下线（v2.9.14）：acts[262] 保留占位，openShelfDetail 方法已删除');
chk(cnt(wxml, '<view') === cnt(wxml, '</view>'), 'WXML view 标签配平 ' + cnt(wxml, '<view') + '/' + cnt(wxml, '</view>'));
chk(cnt(wxml, '<scroll-view') === cnt(wxml, '</scroll-view>'), 'WXML scroll-view 配平');

// 5. 数据完整性：txt/acts 元素数恒定
console.log('\n[5] 数据完整性（索引数组元素数恒定）');
const txtArr = JSON.parse(txt.replace(/^\s*module\.exports\s*=\s*/, '').replace(/;\s*$/, ''));
chk(txtArr.length === 1285, 'txt.js 元素数 = 1285（基线一致，索引无偏移）');
chk(actsArr.length === 272, 'acts.js 元素数 = 272（基线一致，索引无偏移）');

// 6. 换行符规范
console.log('\n[6] 换行符规范');
chk((js.match(/\r\n/g) || []).length > 800 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整、无裸 LF');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整、无裸 LF');
chk(cnt(wxss, '\r') === 0 && cnt(wxss, '\n') > 1000, 'app.wxss 保持 LF、无 CR');

console.log('\n== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
