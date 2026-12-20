/* v2.9.1 专项校验：rpx 适配 + 首页层级 + 页头统一 + 管家后台浅色 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0, fail = 0;
function chk(ok, name) { if (ok) { pass++; } else { fail++; console.log('FAIL:', name); } }

const wx = rd('app.wxss');
const xml = rd('pages/index/index.wxml');
const js = rd('pages/index/index.js');
const txt = rd('utils/txt.js');
const cnt = (s, sub) => s.split(sub).length - 1;

// [1] v2.9.1 覆盖层存在
chk(wx.indexOf('v2.9.1 界面重构二期') >= 0, 'v2.9.1 覆盖层注释存在');
chk(cnt(wx, 'rpx') >= 100, 'rpx 适配已落地（>=100 处）');
chk(cnt(wx, '{') === cnt(wx, '}'), 'WXSS 花括号配平');

// [2] 首页信息层级：预约 Hero 前置 + 禁收清单折叠
const homeStart = xml.indexOf("cur==='p-home'");
const hero = xml.indexOf('<view class="nh-hero"', homeStart);
const grid = xml.indexOf('<view class="nh-sec"', homeStart);
chk(hero > homeStart && grid > hero, '首页预约 Hero 已前置到品类宫格之前');
chk(xml.indexOf('safeLimitOpen?\'open\':\'\'') >= 0, '禁收清单折叠态绑定');
chk(cnt(xml, 'catchtap="toggleSafeLimit"') === 1, '禁收清单折叠入口可点击');
chk(cnt(xml, 'wx:if="{{safeLimitOpen}}"') >= 5, '禁收明细受折叠态控制');
chk(js.indexOf('safeLimitOpen: false') >= 0, 'JS 初始化 safeLimitOpen=false');
chk(js.indexOf('toggleSafeLimit()') >= 0, 'JS 提供 toggleSafeLimit 方法');

// [3] 四个页头大图统一
chk(/\/\* ---------- 2\. 四个页头大图统一风格 ---------- \*\//.test(wx), '页头统一段落存在');
chk(wx.indexOf('.screen .ux-home-hd,.screen .ux-pagehead,.screen .ux-ph-orders,.screen .ux-mine-head.m-head{height:calc(186rpx + var(--cap,44px))!important}') >= 0, '四页头高度统一为 cap+186rpx');
chk(wx.indexOf('.screen .ux-hd-photo-mask,.screen .ux-ph-mask,.screen .ux-mine-mask{background:linear-gradient(90deg,rgba(244,248,242,.98)') >= 0, '四页头遮罩统一');
chk(wx.indexOf('.screen .ux-pagehead::after{height:24rpx!important') >= 0, '页头底部渐变过渡统一');

// [4] 管家后台浅色
chk(/\/\* ---------- 3\. 管家\/运营后台黑金换浅色 ---------- \*\//.test(wx), '后台浅色段落存在');
chk(wx.indexOf('.screen .admin-page{background:var(--bg)!important') >= 0, '后台页面底色改浅');
chk(wx.indexOf('.screen .admin-page .admin-head{background:#fff!important') >= 0, '后台头部改浅');
chk(wx.indexOf('.screen .admin-page .admin-nav{background:#fff!important') >= 0, '后台底部导航改浅');
chk(wx.indexOf('.screen .admin-page .admin-in,.screen .admin-page .an-input,.screen .admin-page .av-textarea{background:#F2F6F1!important') >= 0, '后台输入框改浅');
chk(cnt(wx, 'screen .admin-page [style*="background:#') >= 6, '后台内联深色背景补覆盖');

// [5] 不破坏既有格式锁
const cr = (wx.match(/\r/g) || []).length, lf = (wx.match(/\n/g) || []).length;
chk(cr === 0 && lf > 2300, 'app.wxss 保持 LF 且未被删空');
const xcr = (xml.match(/\r\n/g) || []).length, xlf = (xml.match(/\n/g) || []).length;
chk(xcr === xlf && xcr > 1100, 'index.wxml 保持 CRLF');
const jcr = (js.match(/\r\n/g) || []).length, jlf = (js.match(/\n/g) || []).length;
chk(jcr === jlf && jcr > 6500, 'index.js 保持 CRLF');
const txtArr = require(path.join(root, 'utils/txt.js'));
chk(Array.isArray(txtArr) && txtArr.length === 1285, 'txt.js 元素数 1285（索引无偏移）');
chk(cnt(xml, '<view') === cnt(xml, '</view>'), 'WXML view 标签配平');
chk(cnt(xml, '{{') === cnt(xml, '}}'), 'WXML 插值括号配平');

console.log('v2.9.1 专项：' + pass + ' PASS / ' + fail + ' FAIL');
if (fail) process.exit(1);
