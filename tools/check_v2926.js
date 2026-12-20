/* v2.9.26 专项校验：设计诊断修复锁（下单 toast / 首页红字 / 订单标签 / 商城商品图）
 * 锁住 4 处逐屏看图定位的真实问题，防止 AI 或人工改回。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(ROOT, 'pages/index/index.js'), 'utf8');
const wxml = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'), 'utf8');
const wxss = fs.readFileSync(path.join(ROOT, 'app.wxss'), 'utf8');
const txt = fs.readFileSync(path.join(ROOT, 'utils/txt.js'), 'utf8');

let pass = 0, fail = 0;
function chk(ok, name) {
  if (ok) { pass++; console.log('  ok  ' + name); }
  else { fail++; console.log('  FAIL ' + name); }
}

console.log('== v2.9.26 设计诊断修复锁 ==');

/* [1] 下单页黑色 toast 已删除 + 演示兜底 */
console.log('\n[1] 下单页 toast');
chk(js.indexOf('好物信息未找到') < 0, '黑色 toast「好物信息未找到」已删除');
chk(js.indexOf("const d = (DEMO.products || []).filter(x => x.bizId === this._queueBiz)[0];") >= 0, '演示商品兜底存在');
chk(js.indexOf('let g = this._mallGoodsAll') >= 0, 'g 改为 let 以支持兜底赋值');

/* [2] 首页禁收红字改中性灰 */
console.log('\n[2] 首页禁收文案配色');
chk(/\.screen \.nh-limit-h\{[^}]*color:var\(--t2\)!important/.test(wxss), '禁收标题由红改 --t2');
chk(/\.screen \.nh-limit-n\{[^}]*color:var\(--t3\)!important/.test(wxss), '禁收序号由红改 --t3');
chk(wxml.indexOf('以下商品严禁回收：') >= 0, '禁收折叠入口文案保留（功能未删）');

/* [3] 订单标签去警示红 + 扁胶囊 */
console.log('\n[3] 订单标签配色');
chk(wxss.indexOf('v2.9.26 设计诊断修复') >= 0, '末尾专用覆盖块存在');
const badgeBlock = (wxss.match(/\.screen \.or-tabs \.or-badge,\.screen \.or-tabs-more \.or-badge\{[^}]*\}/) || [''])[0];
chk(badgeBlock.indexOf('background:var(--brand-tint)!important') >= 0, 'tab 徽章红底改品牌浅底');
chk(badgeBlock.indexOf('color:var(--brand-700)!important') >= 0, 'tab 徽章白字改品牌绿字');
chk(badgeBlock.indexOf('height:18px!important') >= 0, 'tab 徽章压扁到 18px');
chk(/\.screen \.or-card \.or-st\{[^}]*background:var\(--brand-tint\)!important/.test(wxss), '卡片状态去棕底改品牌浅底');

/* [4] 商城商品图完整展示 */
console.log('\n[4] 商城商品图');
chk(wxml.indexOf('<image class="mall-goods-img" wx:if="{{item.image}}" src="{{item.image}}" mode="aspectFit"/>') >= 0, '商城商品图 aspectFill 改 aspectFit');
chk(/\.screen \.mall-grid \.mall-goods-img\{[^}]*object-fit:contain[^}]*background:#fff/.test(wxss), '商品图容器 contain + 白底');

/* [5] 全局护栏 */
console.log('\n[5] 全局护栏');
chk(txt.indexOf('当前版本 v2.9.25') >= 0, '版本串保持 v2.9.25（版本锁未破）');
const wxmlBuf = fs.readFileSync(path.join(ROOT, 'pages/index/index.wxml'));
const crlf = (function () { let n = 0; for (let i = 0; i < wxmlBuf.length - 1; i++) if (wxmlBuf[i] === 13 && wxmlBuf[i + 1] === 10) n++; return n; })();
chk(crlf === 1193, 'WXML CRLF 行数锁 1193（当前 ' + crlf + '）');

console.log('\n===== v2.9.26 专项：' + pass + ' PASS / ' + fail + ' FAIL =====');
process.exit(fail ? 1 : 0);
