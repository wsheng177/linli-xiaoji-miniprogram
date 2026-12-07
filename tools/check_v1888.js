/* v1.8.88 所有登录/注册门禁弹窗统一美化：请先登录 / 请先注册账号 / 群聊门禁，杜绝「只有一个弹窗被改」 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('OK   ' + m); } else { fail++; console.log('FAIL ' + m); } }

/* 1) openSheet 统一派生门禁标记，不再靠标题判断 */
chk(js.includes("const auth = o.sheetAuth === true || o.sheetAction === 'goLogin';"),
  'openSheet 同时识别显式 sheetAuth 与 goLogin 动作');
chk(js.includes('sheetAuth: auth,') && js.includes('sheetPerks: auth ? (reg'),
  'sheetAuth / sheetPerks 进入页面 data');
chk(js.includes("const reg = o.sheetTitle === '请先注册账号';"), '注册门禁单独使用注册权益文案');
chk(js.includes("'一键登录，自动带回小区与身份信息', '发布闲置，呼叫群主上门回收', '加入小区群，和邻居互换闲置'"),
  '登录门禁三条权益文案存在');

/* 2) 四处登录门禁全部接入（游客群聊 / 进群校验 / 开通申请 / 通用 requireLogin） */
const gates = [
  ["const gd = { sheetType: 'generic', sheetAuth: true, sheetTitle: '群聊仅对业主开放',", '游客点底部群聊入口'],
  ["if (!quiet) this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先登录',", '进群校验（非静默）'],
  ["this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先注册账号',", '申请开通社区 / 校园'],
  ["this.openSheet({ sheetType: 'generic', sheetAuth: true, sheetTitle: '请先登录',", '通用 requireLogin 门禁']
];
gates.forEach(([s, name]) => chk(js.includes(s), name + ' 已挂 sheetAuth'));
chk((js.split('sheetAuth: true').length - 1) === 4, '恰好四处登录门禁，未漏未多');
chk((js.split("sheetAction: 'goLogin'").length - 1) >= 4, '四处门禁均保留 goLogin 动作');

/* 3) WXML 只有一套门禁弹窗结构，其它弹窗仍走老灰字 */
chk(wxml.includes('<view class="sheet {{sheetAuth?\'sheet-reg\':\'\'}}" catchtap="noop">'),
  '容器按 sheetAuth 挂精致样式');
chk(!wxml.includes("sheetTitle==='请先注册账号'?'sheet-reg'"), '旧的单弹窗标题判断已移除');
chk(wxml.includes('wx:if="{{sheetAuth}}" class="reg-gate"'), '门禁内容按 sheetAuth 显示');
chk(wxml.includes('wx:for="{{sheetPerks}}" wx:key="*this" class="reg-gate-perk"'), '权益卡循环渲染');
chk(wxml.includes('wx:else style="font-size:12.5px;color:#6B7075;line-height:1.8;white-space:pre-line">{{sheetText}}</view>'),
  '非门禁弹窗保持原灰字文案');
chk((wxml.split('class="reg-gate"').length - 1) === 1, '精致弹窗结构全站只有一份');

/* 4) 按钮行为与文案不变（保护老校验） */
chk(wxml.includes('<view class="btn2" catchtap="sheetCancel">{{sheetCancelText}}</view>'), '取消按钮绑定未改');
chk(wxml.includes('<view class="btn2 main" catchtap="sheetOk">{{sheetOkText}}</view>'), '主按钮绑定未改');
chk(js.includes("if (this._sheetAction === 'goLogin') {\r\n      this._sheetAction = ''; this.openLoginPage(); return;\r\n    }"),
  'goLogin 仍跳转登录页');
chk(js.includes("sheetText: '登录后才能使用，支持微信一键登录。'"), '截图里的「请先登录」文案保留');

/* 5) 样式仍只作用于门禁弹窗 */
chk(wxss.includes('门禁弹窗按钮真居中') || wxss.includes('登录/注册门禁弹窗统一美化'), '样式注释标记门禁弹窗版本');
chk(/\.sheet-reg\{[^}]*background:linear-gradient\(180deg,#FFFBF5/.test(wxss), '暖白渐变背景');
chk(/\.sheet-reg \.sh-btns \.btn2\.main\{[^}]*linear-gradient\(90deg,#FF6A00,#E1251B\)/.test(wxss), '主按钮品牌红渐变');
chk((wxss.match(/\{/g) || []).length === (wxss.match(/\}/g) || []).length, 'WXSS 大括号平衡');
chk(wxss.split('font-family:').length - 1 === 2, '字体声明仍为两处');

/* 6) 版本与换行 */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式合法');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本串一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于页版本一致');
for (const f of ['pages/index/index.js', 'pages/index/index.wxml']) {
  const s = read(f);
  chk((s.match(/\r\n/g) || []).length === (s.match(/\n/g) || []).length, f + ' CRLF 保持');
}
chk((wxss.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');

console.log('===== v1.8.88 PASS ' + pass + ' / FAIL ' + fail + ' =====');
if (fail) process.exit(1);
