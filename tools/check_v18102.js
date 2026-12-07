/* v1.8.102 专项校验：首页四入口小字改为真实功能描述；四宫格图标重新生成 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const txt = require(path.join(root, 'utils/txt.js'));
let pass = 0;
function chk(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

console.log('\n[1] 版本与文件基线');
chk(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式合法（当前 ' + pkg.version + '）');
chk(js.indexOf('版本 v' + pkg.version + '\\n') >= 0, '关于弹窗版本串一致');
chk(wxml.indexOf('>v' + pkg.version + '<') >= 0, '关于页版本串一致');
chk(txt.indexOf('当前版本 v' + pkg.version) >= 0, '文案版本串一致');
chk((wxml.match(/\r\n/g) || []).length > 800 && (wxml.match(/(?<!\r)\n/g) || []).length === 0, 'index.wxml CRLF 完整');
chk((js.match(/\r\n/g) || []).length > 6000 && (js.match(/(?<!\r)\n/g) || []).length === 0, 'index.js CRLF 完整');

console.log('\n[2] 四入口小字与真实能力一致');
chk(txt[17] === '呼叫上门' && txt[18] === '填写需求 · ' && txt[19] === '群主接单 · ' && txt[20] === '上门验货', '呼叫上门：填写需求/群主接单/上门验货');
chk(txt[21] === '小集商城' && txt[22] === '官方礼品 · ' && txt[23] === '金豆兑换 · ' && txt[24] === '数量有限', '小集商城：官方礼品/金豆兑换/数量有限');
chk(txt[25] === '我的货架' && txt[26] === '闲置上架 · ' && txt[27] === '金豆出售 · ' && txt[28] === '邻居可见', '我的货架：闲置上架/金豆出售/邻居可见');
chk(txt[29] === '我的收藏' && txt[30] === '货架和商城 · ' && txt[31] === '一键收藏 · ' && txt[32] === '好物在售', '我的收藏：货架和商城/一键收藏/好物在售');
const fourDesc = [18, 19, 20, 22, 23, 24, 26, 27, 28, 30, 31, 32].map(i => txt[i]).join('');
chk(fourDesc.indexOf('没开通') < 0 && fourDesc.indexOf('申请开通') < 0, '旧「没开通？申请开通」假描述已清除');
chk(fourDesc.indexOf('快递到家') < 0 && fourDesc.indexOf('余额 ¥680') < 0, '旧静态余额/快递描述已清除');
chk(fourDesc.indexOf('黄金') < 0 && fourDesc.indexOf('克数折算') < 0, '四入口不再误导为黄金交易');

console.log('\n[3] 四宫格图标已替换为新图');
const a = wxml.indexOf('id="bigGrid"');
const b = wxml.indexOf('class="{{cls[68]}}"', a);
chk(a >= 0 && b > a, '四宫格区块定位成功');
const grid = wxml.slice(a, b);
const icons = ['i_call_v18102.png', 'i_mall_v18102.png', 'i_shelf_v18102.png', 'i_fav_v18102.png'];
icons.forEach((name, i) => {
  chk(grid.indexOf('/images/' + name) >= 0, '第 ' + (i + 1) + ' 个入口使用新图标 ' + name);
  const img = path.join(root, 'images', name);
  chk(fs.existsSync(img), '图标文件存在 ' + name);
  const buf = fs.readFileSync(img);
  chk(buf.slice(1, 4).toString() === 'PNG' && buf.readUInt32BE(16) === 60 && buf.readUInt32BE(20) === 60, name + ' 为 60x60 PNG');
});
chk(!/i_401264840e39d4-dark|i_a131586b21ee82-dark|i_bc0a222bfcf371-dark|i_fb336deba2a669-dark/.test(grid), '四宫格不再引用旧图标');
chk(wxml.indexOf('/images/i_a131586b21ee82-dark.png') >= 0, '底部群聊仍沿用旧图标（未被误删）');
chk(js.indexOf('/images/i_bc0a222bfcf371-dark.png') >= 0, '货架默认占位图仍沿用旧图标（未被误删）');

console.log('\n[4] 结构完整性');
const stack = [];
let bad = 0;
for (const m of wxml.matchAll(/<((\/)?)(view|scroll-view|block|text|image|input|button|swiper|swiper-item)\b[^>]*?(\/?)>/g)) {
  const c = m[2], t = m[3], sc = m[4];
  if (['image', 'input'].includes(t) || sc === '/') continue;
  if (c) { if (stack[stack.length - 1] === t) stack.pop(); else bad++; }
  else stack.push(t);
}
chk(bad === 0 && stack.length === 0, 'WXML 标签栈平衡');
console.log('\nALL PASS v1.8.102 四入口文案 + 图标更新');
