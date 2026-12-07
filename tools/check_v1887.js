/* v1.8.87 注册引导弹窗专属美化：v1.8.88 起扩展到所有登录门禁，样式断言保持有效 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('OK   ' + m); } else { fail++; console.log('FAIL ' + m); } }

/* 1) 专属类由统一门禁标记 sheetAuth 控制（v1.8.88 覆盖所有 goLogin 弹窗） */
chk(wxml.includes('<view class="sheet {{sheetAuth?\'sheet-reg\':\'\'}}" catchtap="noop">'),
  'sheet 容器按 sheetAuth 条件挂专属类');
chk((wxml.split('sheet-reg').length - 1) === 1, 'sheet-reg 在 WXML 仅出现 1 次，未污染其他弹窗');
chk(wxml.includes('wx:if="{{sheetAuth}}" class="reg-gate"'),
  '精致内容按统一门禁标记显示');
chk(wxml.includes('wx:else style="font-size:12.5px;color:#6B7075;line-height:1.8;white-space:pre-line">{{sheetText}}</view>'),
  '其他 generic 弹窗沿用原灰字布局');

/* 2) 精致内容结构齐全 */
chk(wxml.includes('class="reg-gate-badge"') && wxml.includes('class="reg-gate-bean">豆<'),
  '金色徽标与「豆」字存在');
chk(wxml.includes('class="reg-gate-title">{{sheetTitle}}</view>'), '标题沿用 sheetTitle，文案未改');
chk(wxml.includes('class="reg-gate-sub">{{sheetText}}</view>'), '副标题沿用 sheetText，老校验不回退');
const perks = (wxml.split('class="reg-gate-perk"').length - 1);
chk(perks === 1 && wxml.includes('wx:for="{{sheetPerks}}" wx:key="*this" class="reg-gate-perk"'),
  '权益卡改为 sheetPerks 循环渲染（v1.8.88 按门禁类型给不同文案）');
chk(js.includes("'申请开通进度，消息及时通知你', '发布闲置，呼叫群主上门回收', '加入小区群，和邻居互换闲置'"),
  '注册门禁三条权益文案仍存在');
chk(js.includes('加入小区群，和邻居互换闲置'), '权益含小区群互换闲置');

/* 3) 按钮逻辑与文案完全未动 */
chk(wxml.includes('<view class="btn2" catchtap="sheetCancel">{{sheetCancelText}}</view>'),
  '取消按钮绑定未改（check_v1838 老断言）');
chk(wxml.includes('<view class="btn2 main" catchtap="sheetOk">{{sheetOkText}}</view>'), '主按钮绑定未改');
chk(js.includes("sheetOkText: '去注册 / 登录', sheetCancelText: '稍后再说', sheetAction: 'goLogin'"),
  '弹窗按钮文案与 goLogin 动作未改');
chk(js.includes("sheetText: '先注册账号，申请进度才能通知到你。'"), '门禁文案未改（check_v1861 老断言）');

/* 4) 样式：金色徽标 + 权益勾 + 按钮层级，且只作用于 sheet-reg */
chk(/\.sheet-reg\{[^}]*background:linear-gradient\(180deg,#FFFBF5/.test(wxss), '暖白渐变背景');
chk(/\.reg-gate-badge\{[^}]*border-radius:50%/.test(wxss) && /\.reg-gate-badge\{[^}]*linear-gradient\(145deg,#F7D77B,#C08A17\)/.test(wxss), '金色圆形徽标');
chk(/\.reg-gate-bean\{[^}]*color:#C08A17/.test(wxss), '「豆」字金色');
chk(/\.reg-gate-card\{[^}]*background:#FAF7F2/.test(wxss) && /\.reg-gate-card\{[^}]*border-radius:14px/.test(wxss), '暖白权益卡片');
chk(/\.reg-gate-tick\{[^}]*background:#1F4D3A/.test(wxss), '森林绿对勾');
chk(/\.sheet-reg \.sh-btns \.btn2:first-child\{[^}]*background:#FFFFFF/.test(wxss), '次按钮白底');
chk(/\.sheet-reg \.sh-btns \.btn2\.main\{[^}]*linear-gradient\(90deg,#FF6A00,#E1251B\)/.test(wxss), '主按钮品牌红渐变');
chk(/\.sheet-reg \.sh-t\{display:none\}/.test(wxss), '原通用标题在专属弹窗里隐藏');
chk((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
/* 字体声明只保留两处（check_v1838 老断言） */
chk(wxss.split('font-family:').length - 1 === 2, '未新增字体声明');

/* 5) 版本与换行 */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式合法');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串与 pkg 一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于页版本与 pkg 一致');
for (const f of ['pages/index/index.js', 'pages/index/index.wxml']) {
  const s = read(f);
  chk((s.match(/\r\n/g) || []).length === (s.match(/\n/g) || []).length, f + ' CRLF 保持');
}
chk((wxss.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');

console.log('===== v1.8.87 PASS ' + pass + ' / FAIL ' + fail + ' =====');
if (fail) process.exit(1);
