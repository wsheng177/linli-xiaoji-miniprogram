/* v1.8.38 专项校验：无效前端代码与字体声明清理
 * 1) 代码包内没有任何字体文件，font-family 只保留全局 page 与原生组件兜底两处
 * 2) 15 张确认无引用的图片已移出代码包（原件在工作区备份）
 * 3) 三个确认无调用的死方法已删除，sheetCancel 弹窗取消逻辑被真正接上
 * 4) 样式括号平衡、无双分号残留
 * 5) 版本号四处一致（通用写法）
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
function walk(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    if (['.git', 'node_modules'].indexOf(f) >= 0) continue;
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const wxss = read('app.wxss');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const pkg = read('package.json');
const txt = read('utils/txt.js');

/* --- 1) 字体：无字体文件，系统字体栈，声明去重 --- */
const allFiles = walk(root);
const fontFiles = allFiles.filter(f => /\.(ttf|woff2?|otf|eot|ttc)$/i.test(f));
assert(fontFiles.length === 0, '代码包内无任何字体文件，不涉及字体文件商用授权');
const fontDecls = wxss.split('font-family:').length - 1;
assert(fontDecls === 2, 'font-family 仅保留两处，实际 ' + fontDecls);
assert(wxss.indexOf('button,input,textarea{font-family:') >= 0, '原生组件保留字体兜底，视觉不回退');
assert(/^page\{[^}]*font-family:/m.test(wxss), '全局 page 保留字体声明');
assert(wxss.indexOf('PingFang SC') >= 0 && wxss.indexOf('Microsoft YaHei') >= 0, '只使用系统字体栈');
assert(!/font-family:\s*['"]?(Source Han|Noto|Harmony|Alibaba|MiSans|方正|汉仪)/i.test(wxss),
  '没有引入需要单独授权的第三方字体名');

/* --- 2) 无引用图片已清理 --- */
const removed = ['i_059049e9a4ee23.png','i_2dca3f282033f3.png','i_401264840e39d4.png','i_770c307bc41a06.png',
  'i_8b3cf0f02f1b5d.png','i_a131586b21ee82.png','i_aac670e297eb03.png','i_b2053ff8974520.png',
  'i_bc0a222bfcf371.png','i_bd4a00b3880826.png','i_c2524468fb055c.png','i_e9a554a7f08360.png',
  'i_ee20f4657ecee9.png','i_fb336deba2a669.png','i_fd457784200f49.png'];
removed.forEach(f => assert(!fs.existsSync(path.join(root, 'images', f)), '已清理无引用图片 ' + f));
assert(fs.existsSync('E:/智能体/2026-12-01-22-09-38/unused-images-v1837'), '15 张图片原件已备份到工作区');

/* --- 3) 死方法清理 + 弹窗取消逻辑接上 --- */
['applyHubCity(', 'sortCommunityByDist(', 'shareProduct('].forEach(m => {
  assert(js.indexOf('  ' + m) < 0, '已删除无调用方法 ' + m.slice(0, -1));
});
assert(js.indexOf('  sheetCancel() {') >= 0 && js.indexOf("_sheetCancelAction === 'ownerNo'") >= 0,
  '保留并接上群主意向「否」的处理逻辑');
assert(wxml.indexOf('<view class="btn2" catchtap="sheetCancel">{{sheetCancelText}}</view>') >= 0,
  '弹窗取消按钮改为调用 sheetCancel（原为 closeSheet，导致业务逻辑失效）');
assert(wxml.indexOf('catchtap="noop"') >= 0, '阻止冒泡的空方法仍在用，未误删');
['onHide()', 'onShow()', 'onUnload()'].forEach(m => {
  assert(js.indexOf('  ' + m) >= 0, '生命周期方法保留 ' + m.slice(0, -2));
});

/* --- 4) 样式完整性 --- */
assert((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号开合平衡');
assert((wxss.match(/;;/g) || []).length === 0, '删除字体声明后没有双分号残留');

/* --- 5) 版本号四处一致（通用写法） --- */
const ver = (pkg.match(/"version": "(\d+\.\d+\.\d+)"/) || [])[1];
assert(!!ver, 'package.json 有版本号');
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本一致');
assert(js.indexOf('版本 v' + ver) >= 0, 'aboutApp 版本一致');

console.log('OK 全部 ' + pass + ' 项通过');
