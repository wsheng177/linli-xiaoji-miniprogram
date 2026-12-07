/* v1.8.100 专项校验：首页删呼叫横幅，「我的社区群」整体迁入「我的」页 */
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

console.log('\n[2] 首页横幅彻底移除');
chk(wxml.indexOf('id="callCard"') < 0, '首页呼叫横幅节点已删除');
chk(wxml.indexOf('{{txt[57]}}') < 0 && wxml.indexOf('{{txt[58]}}') < 0 && wxml.indexOf('{{txt[59]}}') < 0, '横幅三条文案不再出现在首页结构');
chk(wxml.indexOf('catchtap="openHomeCall"') < 0, '首页不再绑定横幅点击');
chk(js.indexOf('openHomeCall()') >= 0, '呼叫菜单方法保留（其他入口仍可用）');
chk(wxml.indexOf('data-act="258"') >= 0, '四宫格「呼叫上门」入口仍在');

console.log('\n[3] 社区群整体迁入我的页');
const mine = wxml.indexOf('id="mineBody"');
const nextPage = wxml.indexOf('<scroll-view', mine + 20);
const common = wxml.indexOf('{{txt[1263]}}', mine);
chk(mine >= 0 && nextPage > mine, '「我的」页容器存在');
const mineBlock = wxml.slice(mine, nextPage);
chk(mineBlock.indexOf('{{txt[60]}}') >= 0, '我的页显示「我的社区群」标题');
chk(mineBlock.indexOf('id="commScroll"') >= 0, '我的页显示社区群横向列表');
chk((mineBlock.match(/catchtap="openHomeGroup"/g) || []).length === 3, '我的页保留 3 张社区群卡');
chk(common > mine && mineBlock.indexOf('id="commScroll"') < mineBlock.indexOf('{{txt[1263]}}'), '社区群排在「常用」分区之前');
const blockStart = mineBlock.indexOf('<block wx:if="{{loggedIn}}">');
chk(blockStart >= 0 && blockStart < mineBlock.indexOf('id="commScroll"'), '社区群仅登录可见');
const homeEnd = wxml.indexOf('</scroll-view>', 0);
const homeBlock = wxml.slice(0, homeEnd);
chk(homeBlock.indexOf('{{txt[60]}}') < 0 && homeBlock.indexOf('id="commScroll"') < 0, '首页已无社区群区块');

console.log('\n[4] 文案与标签结构');
chk(txt[60] === '我的社区群' && txt[61] === '全部 ›', '社区群标题与「全部」文案仍在');
chk(txt[63] === '中冶·德贤华府闲置群' && txt[70] === '中国铁建·景晟学府闲置群' && txt[77] === '保利公园壹号闲置群', '三张群卡文案完整');
const stack = [];
let bad = 0;
for (const m of wxml.matchAll(/<((\/)?)(view|scroll-view|block|text|image|input|button|swiper|swiper-item)\b[^>]*?(\/?)>/g)) {
  const c = m[2], t = m[3], sc = m[4];
  if (['image', 'input'].includes(t) || sc === '/') continue;
  if (c) { if (stack[stack.length - 1] === t) stack.pop(); else bad++; }
  else stack.push(t);
}
chk(bad === 0 && stack.length === 0, 'WXML 标签栈平衡');
console.log('\nALL PASS v1.8.100 首页收尾 + 社区群迁移');
