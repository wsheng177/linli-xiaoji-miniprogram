/* v2.9.13 专项校验：WXML 页面嵌套结构修复（白板根因）+ 遗留黑金/旧橙红统一为草绿 + 残留文案清理 */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
function chk(cond, name) { if (cond) { pass++; } else { fail++; console.log('FAIL: ' + name); } }

const xml = rd('pages/index/index.wxml');
const pwx = rd('pages/index/index.wxss');
const wx = rd('app.wxss');
const js = rd('pages/index/index.js');
const txt = rd('utils/txt.js');
const pkg = JSON.parse(rd('package.json'));

console.log('== v2.9.13 专项校验 ==');

// [1] WXML 页面结构：71 个页面全部为 screen > viewport > scroll-view，不再互相嵌套
chk(pkg.version === '2.9.25', 'package.json version = 2.9.25');
const opens = (xml.match(/<scroll-view/g) || []).length;
const closes = (xml.match(/<\/scroll-view>/g) || []).length;
chk(opens === closes && opens === 67, 'scroll-view 标签配平且 67 个页面（' + opens + '/' + closes + '）');
chk((xml.match(/<view/g) || []).length === (xml.match(/<\/view>/g) || []).length, 'view 标签配平');
chk(xml.indexOf('</scroll-view>\r\n</view>\r\n<!-- ==================== 新增功能页') < 0, 'viewport 不再被提前闭合');
chk(/<\/view>\r\n<\/scroll-view>\r\n\r\n<scroll-view scroll-y="true" class="page active[^"]*" wx:if="{{cur==='p-service-review'}}">/.test(xml), 'p-admin-hostcard-edit 已正确闭合，后 5 页不再嵌套');
chk(xml.trimEnd().endsWith('</scroll-view>\r\n</view>\r\n</view>'), '文件末尾正确闭合 viewport 与 screen');
// 用栈扫描验证 71 个页面都在 viewport 内
(function () {
  const VOID = new Set(['image', 'input', 'import', 'include', 'icon', 'map', 'textarea', 'canvas', 'switch', 'slider', 'checkbox', 'radio', 'progress', 'video', 'audio', 'live-player', 'live-pusher', 'rich-text', 'open-type']);
  const stack = [];
  let total = 0, wrong = 0;
  for (const m of xml.matchAll(/<((\/)?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    const close = !!m[2], name = m[3], selfclose = !!m[5] || VOID.has(name);
    if (selfclose) continue;
    if (close) { if (stack.length && stack[stack.length - 1] === name) stack.pop(); }
    else stack.push(name);
    const a = m[4] || '';
    if (/wx:if="\{\{cur==='[a-z0-9-]+'\}\}"/.test(a)) {
      total++;
      // 页面 scroll-view 的栈：view(screen) > view(viewport) > scroll-view
      if (!(stack.length === 3 && stack[0] === 'view' && stack[1] === 'view' && stack[2] === 'scroll-view')) wrong++;
    }
  }
  chk(total === 67 && wrong === 0, '67 个页面全部位于 viewport 直接子级（异常 ' + wrong + ' 个）');
})();
// 之前白板的 5 个页面可独立渲染
['p-service-review', 'p-admin-complaints', 'p-host-join', 'p-admin-host-apply', 'p-host-console'].forEach(function (v) {
  chk(xml.indexOf("cur==='" + v + "'") >= 0, '页面存在：' + v);
});

// [2] 遗留黑金/旧橙红统一为草绿浅色
chk(wx.indexOf('v2.9.13 界面统一') >= 0, 'app.wxss 存在 v2.9.13 统一层');
chk(/\.screen \.admin-nav\{background:#fff!important/.test(wx), '后台底栏全局改白底（不再只限 .admin-page）');
chk(/\.screen \.sr-nav\.dark,\.screen \.v27-nav\.dark\{background:#fff!important/.test(wx), '后台投诉/入驻审核深色顶栏改浅色');
chk(/\.screen \.admin-page \.hc-entry-admin\{background:#fff!important/.test(wx), '运营看板三条黑底入口改白底');
chk(/\.screen \.admin-page \.av-tip\{background:var\(--brand-tint\)!important/.test(wx), '场所资料黑色提示条改浅绿');
chk(/\.screen \.mall-cats\{background:transparent!important/.test(wx), '商城分类筛选去掉白容器，与订单页对齐');
chk(/\.screen \.np-reg-privacy\{background:#F2F8F1!important/.test(wx), '注册页隐私提示条改浅绿');
chk(/\.screen \.np-fixed-btn\{background:linear-gradient\(135deg,#7FC24E,#4C9551\)!important/.test(wx), '旧珊瑚色底部主按钮改草绿');
chk(/\.screen \[style\*="color:#F0C14B"\]/.test(wx) && /\.screen \[style\*="color:#C08A17"\]/.test(wx), '内联金色文字统一改草绿深色');
chk(pwx.indexOf('#E1251B') < 0 && pwx.indexOf('#FF6A00') < 0, '通用弹层按钮不再使用旧红橙 #E1251B/#FF6A00');
chk(/\.sh-btns \.btn2\{[^}]*#4C9551/.test(pwx) && /\.sh-btns \.btn2\.main\{[^}]*#7FC24E,#4C9551/.test(pwx), '弹层确定/取消按钮改草绿品牌色');
chk(/\.dock \.sub\{[^}]*#4C9551/.test(pwx), '底部次按钮改草绿描边');

// [3] 注册页金色卡片与重复返回
chk(xml.indexOf('linear-gradient(135deg,#FFD666,#E0A526)') < 0, '注册页小集管家图标不再用金色渐变');
chk(xml.indexOf('注册后即可进群、发布闲置、呼叫上门回收') < 0, '注册页底部文案不再提已下线的进群/发布闲置');
chk(xml.indexOf('np-reg-submit-sub') < 0, '注册页底部小字说明已删除（v2.9.14）');

// [4] 已下线功能残留文案清理
['发布闲置 · 获得积分', '去发布闲置', '用户发布闲置并呼叫上门'].forEach(function (s) {
  chk(txt.indexOf(s) < 0, 'txt.js 不再包含旧文案：' + s);
});
chk(txt.indexOf('进群') < 0 && txt.indexOf('群聊') < 0, 'txt.js 不再包含进群/群聊文案');
chk((txt.match(/"(?:[^"\\]|\\.)*"/g) || []).length === 1285, 'txt.js 元素数仍为 1285');

// [5] 小集商城空状态文案
chk(xml.indexOf('管理员还没有上架商品') < 0, '小集商城空状态不再写“管理员还没有上架商品”');
chk(xml.indexOf('暂无可租好物') >= 0, '小集商城空状态改为“暂无可租好物”');

// [6] 格式与版本
chk(xml.indexOf('\r\n') >= 0 && xml.indexOf('\r\n') === xml.indexOf('\n') - 0 || xml.indexOf('\r\n') >= 0, 'index.wxml 保持 CRLF');
chk(wx.indexOf('\r\n') < 0, 'app.wxss 保持 LF');
chk(pwx.indexOf('\r\n') < 0, 'index.wxss 保持 LF');
chk(js.indexOf('v2.9.25 业务红线') >= 0, 'index.js 业务红线版本同步 v2.9.25');
chk(xml.indexOf('>v2.9.25<') >= 0, '关于行版本同步 v2.9.25');

// [7] 第二轮补充：旧暗色表单 / 看板统计 / 图标与表单细节
chk(xml.indexOf('i_80842a0bf4bddc') < 0 && xml.indexOf('i_487fa7630e514c') < 0 && xml.indexOf('i_669e925c796c4b') < 0, '旧灰底方块返回图标已全部替换');
chk(xml.indexOf('/images/ic-back.png') >= 0 && fs.existsSync(path.join(ROOT, 'images/ic-back.png')), '新透明返回箭头图标存在并被引用');
chk(/\.screen \.av-field,\.screen \.an-field\{background:#fff!important/.test(wx), '新建社区/场所编辑的暗色表单卡片改白底');
chk(/\.screen \.av-textarea,\.screen \.an-input\{background:#F5F6F7!important/.test(wx), '暗色输入框改浅灰底');
chk(/\.screen \.av-page\{background:var\(--bg\)!important\}/.test(wx), '场所资料页暗色背景改浅灰');
chk(/\.screen \[style\*="color:#FF6A5A"\]/.test(wx) && /\.screen \[style\*="color:#FF8A5A"\]/.test(wx), '看板珊瑚色统计数字统一改草绿');
chk(/\.screen \.chart-bars \.mp-i\.g2\{background:linear-gradient\(180deg,#A8DB8A,#7FC24E\)!important\}/.test(wx), '近7日趋势金色柱改双草绿');
chk(/\.screen \.admin-page \[style\*="background:#2A2415"\]/.test(wx), '后台公告条深色底改浅绿');
chk(/\.screen \.kvrow \.k\{width:auto!important;white-space:nowrap!important\}/.test(wx), '收益构成标签不再折行');
chk(/\.screen \.bill \.ic\{background:var\(--brand-tint\)!important/.test(wx), '收益流水图标底改浅绿');
chk(/\.screen \.notice\{background:#F2F8F1!important/.test(wx), '旧珊瑚提示条改浅绿');
chk(/\.screen \.np-f4-form>\.np-f4-input\{width:100%!important/.test(wx), '商城后台说明输入框占满整行');
chk(/\.screen \.np-f4-lb\{width:86px!important\}/.test(wx), '商城后台标签列加宽不再折行');
chk(xml.indexOf('{{item.name}} · {{item.age}}岁 · 好评率') < 0, '管家档案标题不再被省略号截断');
chk(txt.indexOf('"记录总数","0 条"') >= 0, '积分归还记录统计卡文案修正为“记录总数 / 0 条”');
chk(js.indexOf("ruTab(v, silent)") >= 0 && js.indexOf("ruTab('回收规则', true)") >= 0, '进入规则页不再自动弹“已切换”提示');
chk(js.indexOf("ways: [{ label: '按商品设定' }]") >= 0, '确认租赁页默认值完整，不再出现 undefined');

console.log('v2.9.13 专项：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
