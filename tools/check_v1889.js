/* v1.8.89 门禁弹窗底部两个胶囊按钮：文字真居中 + 两个按钮等高 + 整体上移 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wxss = read('app.wxss');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('OK   ' + m); } else { fail++; console.log('FAIL ' + m); } }

/* 1) 按钮文字用 flex 真居中，不再靠 padding + 大 line-height 硬撑 */
chk(wxss.includes('v1.8.89 门禁弹窗按钮真居中'), '样式注释已同步 v1.8.89');
const btnRule = (wxss.match(/\.sheet-reg \.sh-btns \.btn2\{[^}]*\}/) || [''])[0];
chk(btnRule.includes('height:46px'), '按钮高度固定 46px');
chk(btnRule.includes('line-height:1'), '行高归一，不再撑开内容盒');
chk(btnRule.includes('padding:0!important'), '清掉 index.wxss 的 padding:11px 0');
chk(btnRule.includes('display:flex') && btnRule.includes('align-items:center') && btnRule.includes('justify-content:center'),
  'text 节点水平垂直双居中');
chk(btnRule.includes('box-sizing:border-box'), '两个按钮都按 border-box 计算，等高');
chk(!btnRule.includes('line-height:44px'), '旧的大行高已移除');

/* 2) 两个胶囊按钮整体离屏幕底边更远，手指更好按 */
chk(wxss.includes('.sheet-reg{background:linear-gradient(180deg,#FFFBF5 0%,#FFFFFF 56%)!important;padding:26px 20px 44px!important}'),
  '弹窗底部内边距 24px → 44px，按钮整体上移');
chk(wxss.includes('.sheet-reg .sh-btns{padding-top:12px!important;gap:10px}'),
  '按钮组上间距 18px → 12px，避免弹窗过高');
chk(/\.sheet-reg \.sh-btns \.btn2:first-child\{[^}]*border:1px solid #E3E6E9/.test(wxss), '次按钮仍有 1px 描边');
chk(/\.sheet-reg \.sh-btns \.btn2\.main\{[^}]*border:none/.test(wxss), '主按钮无边框（border-box 下与次按钮严格等高）');

/* 3) 结构与逻辑未动 */
chk((wxml.split('<view class="btn2" catchtap="sheetCancel">').length - 1) === 1, '取消按钮绑定未改');
chk((wxml.split('<view class="btn2 main" catchtap="sheetOk">').length - 1) === 1, '主按钮绑定未改');
chk(wxml.includes('{{sheetAuth?\'sheet-reg\':\'\'}}'), '门禁样式仍只作用于登录弹窗');
chk((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
chk(wxss.split('font-family:').length - 1 === 2, '字体声明仍为两处');

/* 4) 版本与换行 */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式合法');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于页版本一致');
for (const f of ['pages/index/index.js', 'pages/index/index.wxml']) {
  const s = read(f);
  chk((s.match(/\r\n/g) || []).length === (s.match(/\n/g) || []).length, f + ' CRLF 保持');
}
chk((wxss.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');

console.log('===== v1.8.89 PASS ' + pass + ' / FAIL ' + fail + ' =====');
if (fail) process.exit(1);
