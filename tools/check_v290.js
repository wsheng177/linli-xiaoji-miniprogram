/* v2.9.0 专项校验：界面重构一期（主色统一草绿 + 设计 token 收口 + 钱包语义修复） */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
function chk(ok, name) { if (ok) { pass++; } else { fail++; console.log('FAIL:', name); } }

const wx = rd('app.wxss');
const xml = rd('pages/index/index.wxml');
const txt = rd('utils/txt.js');
const cnt = (s, sub) => s.split(sub).length - 1;

// [1] 主红橙已清除（仅保留 check_v201 锁定的 2 处 attr selector）
chk(cnt(wx, '#E1251B') === 2, 'app.wxss 主红仅剩 2 处 attr selector 保留');
chk(cnt(wx, '#FF6A00') === 0 && cnt(wx, '#FF7A1A') === 0 && cnt(wx, '#F5421C') === 0, '红橙渐变节点已清零');
chk(cnt(xml, '#E1251B') === 0, 'WXML 内联主红已清零');

// [2] 草绿/珊瑚红已落地
chk(cnt(wx, '#4C9551') >= 150, '草绿主色已大量落地（>=150 处）');
chk(cnt(wx, '#7FC24E') >= 30, '嫩绿渐变节点已落地（>=30 处）');
chk(cnt(wx, '#F2604A') >= 15, '珊瑚红警示色已落地（>=15 处）');
chk(cnt(xml, '#4C9551') >= 50, 'WXML 内联草绿已落地（>=50 处）');

// [3] 红色阴影已清零
chk(cnt(wx, 'rgba(226,37,27') === 0 && cnt(wx, 'rgba(225,37,27') === 0, '红色阴影已改绿阴影');

// [4] v2.9.0 统一 token 层
chk(wx.indexOf('v2.9.0 统一设计 token') >= 0, 'v2.9.0 token 层注释存在');
chk(/--brand:#4C9551/.test(wx) && /--brand-tint:#E5F4E3/.test(wx), '品牌绿/豆绿 token 定义');
chk(/--danger:#F2604A/.test(wx), '珊瑚红 danger token');
chk(/--sh-card:0 4px 16px rgba\(76,149,81/.test(wx), '统一绿色卡片阴影 token');

// [5] 钱包语义修复
chk(txt.indexOf('累计回收') >= 0 && txt.indexOf('上门回收件数') >= 0, '钱包第二列文案已改累计回收');
chk(txt.indexOf('仅限商城消费') < 0 && txt.indexOf('"租赁记录","0.00","元"') < 0, '旧现金钱包文案已移除（钱包区间）');
chk(xml.indexOf('w-num cash">{{myRecycles.length}}') >= 0, '钱包第二列数值绑定真实回收件数');
chk(txt.indexOf('仅用于租赁') >= 0, '第一列副文案已改仅用于租赁');

// [6] 组件统一
chk(/\.screen \.np-empty-ico\{background:var\(--brand-tint\)!important/.test(wx), '空态图标改豆绿系');
chk(/\.screen \.np-f4-primary,\.screen \.np-f4-area-btn\{/.test(wx), '主 CTA 归一草绿胶囊');

// [7] 校验断言保留（check_v201 锁定项未被破坏）
chk(wx.indexOf('[style*="-webkit-text-fill-color:#E1251B"]') >= 0, 'check_v201 attr selector 保留');

// [8] 行尾与长度锁
const cr = (wx.match(/\r\n/g) || []).length, lf = (wx.match(/\n/g) || []).length;
chk(cr === 0 && lf > 2300, 'app.wxss 保持 LF 且未被删空');
const xcr = (xml.match(/\r\n/g) || []).length, xlf = (xml.match(/\n/g) || []).length;
chk(xcr === xlf && xcr > 1100, 'index.wxml 保持 CRLF');
const txtArr = require(path.join(root, 'utils/txt.js'));
chk(Array.isArray(txtArr) && txtArr.length === 1285, 'txt.js 元素数 1285（索引无偏移）');

console.log('v2.9.0 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
