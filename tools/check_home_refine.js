/* 首页头部去胶囊 + 禁收清单完善 专项校验 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('  OK   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const cnt = (s, w) => s.split(w).length - 1;
const i = wxml.indexOf('page active ph-home');
const home = wxml.slice(i, wxml.indexOf('</scroll-view>', i));

console.log('== 首页头部去胶囊 + 禁收清单专项校验 ==');

console.log('\n[1] 头部入口：节点 / 事件 / 顺序不变');
chk(home.indexOf('class="{{cls[2]}} home-loc"') >= 0, '小区入口节点仍在');
chk(home.indexOf('class="home-scan"') >= 0, '扫一扫入口节点仍在');
chk(home.indexOf('home-loc') < home.indexOf('home-scan'), '小区在左、扫一扫在右');
chk(home.indexOf('openCommunityHub') < 0, '小区中心点击事件已删除（v2.7.2）');
chk(home.indexOf('scanForRecharge') >= 0, '扫一扫点击事件保留');
chk(home.indexOf('home-brand') >= 0 && home.indexOf('home-brand') < home.indexOf('home-hd-row'), '品牌名顺序未变');
chk(home.indexOf('class="ux-ph-sub">全品类上门回收') >= 0, '头部副标题与商城同款三行');
chk(home.indexOf('nx-hdbar-hidden') >= 0 && cnt(home, 'class="nx-hdbar"') === 0, '小区/扫一扫横条已按用户要求删除');
chk(wxss.indexOf('.nx-hdbar-hidden{display:none}') >= 0, '横条隐藏样式存在');

console.log('\n[2] 外层胶囊视觉已去除');
[
  '.home-hd .home-hd-row{\n  height:38px;margin:2px 16px 0;padding:0;gap:0;',
  'background:transparent!important;border:0!important;border-radius:0!important;',
  'color:#fff!important;font-size:15px!important;font-weight:700!important',
  'background:#fff!important;box-shadow:0 0 0 3px rgba(255,255,255,.2)',
  'border-left:1px solid rgba(255,255,255,.45)!important',
  'filter:brightness(3)!important'
].forEach((s, k) => chk(wxss.indexOf(s) >= 0, '去胶囊规则 ' + (k + 1) + ' 生效'));
chk(wxss.indexOf('.home-hd-row{\n  height:42px;margin:0 14px;padding:0 5px;') >= 0, '旧胶囊样式块保留（历史脚本兼容）');
chk(cnt(wxss, 'background:rgba(243,241,238,.92)!important') === 1, '旧灰底仅存历史样式块，未被复用');

console.log('\n[3] 禁收清单完整且不再提示拆封化妆品');
[
  '以下商品严禁回收：',
  '枪支弹药、爆炸物及易燃易爆品',
  '剧毒、放射性物品及其容器；医疗废物',
  '危险废物：废机油、废油漆桶、农药包装、废铅酸电池、废灯管',
  '无合法来源的公共设施器材',
  '文物、涉密载体、赃物及涉案物品',
  '其余品类均可预约',
  '实际回报由管家上门验货后当面确认'
].forEach((s, k) => chk(home.indexOf(s) >= 0, '禁收条款 ' + (k + 1) + ' 存在'));
chk(cnt(home, 'class="nh-cat-rw') === 0 && cnt(home, 'nh-cat-rw') === 0, '品类角标已全部删除（用户要求不显示）');
chk(wxss.indexOf('.nh-cat-rw{display:none}') >= 0, '角标残留样式已隐藏');
chk(cnt(home, '化妆品') === 0, '首页不再出现化妆品提示');
chk(cnt(home, '已拆封') === 0, '首页不再出现已拆封提示');
chk(cnt(home, 'class="nh-limit-li"') === 5, '禁收条目 5 条（当前 ' + cnt(home, 'class="nh-limit-li"') + '）');
chk(wxss.indexOf('.nh-limit-li{') >= 0 && wxss.indexOf('.nh-limit-n{') >= 0 && wxss.indexOf('.nh-limit-f{') >= 0, '禁收清单样式齐全');

console.log('\n[4] 首页极简结构与标签安全');
chk(home.indexOf('nh-hero') >= 0 && home.indexOf('nh-grid') >= 0, '预约卡与品类网格仍在');
chk(cnt(home, 'class="nh-cat"') === 16, '品类仍为 16 类');
chk(home.indexOf('class="nh-hero"') < home.indexOf('class="nh-sec"') && home.indexOf('class="nh-sec"') < home.indexOf('nh-limit'), '顺序：预约卡 → 品类卡 → 限制回收（v2.9.1 CTA 前置）');
const VALUE_ORDER = ['纸壳纸箱','玻璃器皿','塑料橡胶','图书书本','衣物服饰','布艺床品','母婴玩具','园艺工具','其他杂货','家具家居','箱包鞋靴','运动户外','金属制品','家用电器','乐器文玩','手机数码'];
let lastPos = -1, orderOK = true;
VALUE_ORDER.forEach(name => { const p = home.indexOf('>' + name + '<'); if (p < lastPos) orderOK = false; lastPos = p; });
chk(orderOK && home.indexOf('>纸壳纸箱<') < home.indexOf('>手机数码<'), '16 品类按价值由低到高排序');
const o = cnt(wxml, '{{'), c = cnt(wxml, '}}');
chk(o === c, '插值括号配平 ' + o + '/' + c);
chk(cnt(wxml, '<view') === cnt(wxml, '</view>'), 'view 标签配平');

console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
