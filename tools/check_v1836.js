/* v1.8.36 专项校验：消息通知页从假功能改成真实业务数据驱动
 * 1) 通知列表用 wx:for 渲染 noticeList，不再写死 6 条 txt 文案
 * 2) 每条通知有稳定 id，红点按 readNotices 未读状态条件显示
 * 3) 点击通知 openNotice 走已读+跳转对应业务页
 * 4) buildNotices 从真实回收单/订单/本机流水/反馈/认证生成，不掺静态演示种子
 * 5) markAllRead/markRead 写真实通知 id，红点联动
 * 6) 首页播报栏播报真实未读通知，无未读时回落 HOME_NOTICES
 * 7) 进入通知页/首页/onShow 时刷新通知；filterNotices 用真实计数
 * 8) 版本号四处一致（通用写法，不写死具体版本号）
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

const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const pkg = read('package.json');
const txt = read('utils/txt.js');

/* --- 1) 通知列表 wx:for 动态渲染 --- */
assert(wxml.indexOf('wx:for="{{noticeList}}"') >= 0, '通知列表用 wx:for 渲染 noticeList');
assert(wxml.indexOf('wx:key="id"') >= 0, '通知项以 id 为 key');
assert(wxml.indexOf('data-id="{{item.id}}"') >= 0, '通知项点击携带真实 id');
assert(wxml.indexOf('{{item.title}}') >= 0 && wxml.indexOf('{{item.desc}}') >= 0 && wxml.indexOf('{{item.time}}') >= 0,
  '通知标题/描述/时间均从数据绑定');
/* 写死的 6 条假文案不应再出现在通知页 */
const ntStart = wxml.indexOf("cur==='p-notifications'");
const ntEnd = wxml.indexOf("cur==='p-admin-login'", ntStart);
const ntSeg = wxml.slice(ntStart, ntEnd > 0 ? ntEnd : ntStart + 9000);
assert(ntSeg.indexOf('{{txt[994]}}') < 0 && ntSeg.indexOf('{{txt[1011]}}') < 0, '通知页不再写死 txt[994..1011] 假文案');
assert((ntSeg.match(/data-act="1(7[6-9]|8[01])"/g) || []).length === 0, '通知页不再有写死的 markRead act 176-181');

/* --- 2) 红点按未读状态联动 --- */
assert(ntSeg.indexOf('readNotices.indexOf(item.id)<0') >= 0, '红点按 readNotices 未读状态条件显示');
assert(ntSeg.indexOf('noticeFilter===\'ALL\'||noticeFilter===item.cat') >= 0, '分类筛选保留且真筛选（check_v183 兼容）');

/* --- 3) 点击通知已读+跳转 --- */
assert(js.indexOf('openNotice(e)') >= 0, 'JS 有 openNotice 事件处理方法');
assert(js.indexOf('e.currentTarget.dataset.id') >= 0, 'openNotice 从 dataset 取通知 id');
assert(/map = \{ AUDIT: 'p-verify-house', RECYCLE: 'p-my-recycle', MALL: 'p-orders', PLATFORM: 'p-feedback' \}/.test(js),
  '四类通知分别跳对应业务页');

/* --- 4) buildNotices 真实数据源 --- */
assert(js.indexOf('buildNotices()') >= 0, 'JS 有 buildNotices 真实通知生成方法');
assert(js.indexOf("push('N-AUTH', 'AUDIT'") >= 0, '认证通知来自真实认证状态');
assert(js.indexOf("push('N-REC-' + r.id") >= 0, '回收单通知来自真实回收单');
assert(js.indexOf("push('N-FLOW-' + (credit.id||credit.dt)") >= 0, '到账通知来自真实流水');
assert(js.indexOf("push('N-ORD-' + o.id") >= 0, '商城订单通知来自真实订单');
assert(js.indexOf("push('N-FB-' + (f.id||f.time)") >= 0, '反馈通知来自真实反馈');
assert(js.indexOf("const flows = (st.walletFlow || []).slice()") >= 0, '到账通知只用本机真实流水，不掺静态演示种子');
assert(js.indexOf('D.WALLET_FLOW || []).concat') < 0, '未把静态演示流水混入通知源');
assert(js.indexOf('.t || \'已提交\'') >= 0, '订单/回收单状态取 STATUS_MAP.t 而非整个对象');

/* --- 5) 已读联动 --- */
assert(js.indexOf('markAllRead() {') >= 0, 'JS 有 markAllRead 真实全读方法');
assert(js.indexOf('list.forEach(n => { if (r.indexOf(n.id) < 0) r.push(n.id); });') >= 0, '全部已读写入每条真实通知 id');
assert(js.indexOf('case \'markAllRead\':') >= 0 && js.indexOf('this.markAllRead(); return;') >= 0, 'act markAllRead 走真实方法');
assert(js.indexOf('this.store.readNotices = [0,1,2,3,4,5]') < 0, '不再写死 [0,1,2,3,4,5] 假已读');

/* --- 6) 首页播报栏真实通知 --- */
assert(js.indexOf('refreshNoticeTicker(list, read)') >= 0, '播报栏刷新方法存在');
assert(js.indexOf('const src = msg.length ? msg : HOME_NOTICES;') >= 0, '播报栏优先播报真实未读，回落 HOME_NOTICES');
assert(/const HOME_NOTICES = \[[^\]]+\]/.test(js), 'HOME_NOTICES 兜底文案保留（check_v1833 兼容）');
assert(js.indexOf('noticeTicker: HOME_NOTICES[0], noticeIdx: 0') >= 0, 'noticeTicker 初值保留（check_v1833 兼容）');

/* --- 7) 刷新时机与真实计数 --- */
assert(js.indexOf("if (id === 'p-notifications' || id === 'p-home') this.refreshNotices();") >= 0, '进入通知页/首页刷新通知');
assert(js.indexOf("if (_cur === 'p-home' || _cur === 'p-notifications') this.refreshNotices();") >= 0, 'onShow 刷新通知（v1.8.84 起按页按需）');
assert(js.indexOf("const n = f === 'ALL' ? list.length : list.filter(x => x.cat === f).length;") >= 0, '分类计数用真实 noticeList');
assert(js.indexOf('{ ALL: 6, RECYCLE: 2, AUDIT: 1, MALL: 2, PLATFORM: 1 }') < 0, '不再写死分类计数');

/* --- 8) 版本号四处一致（通用写法） --- */
const ver = (pkg.match(/"version": "(\d+\.\d+\.\d+)"/) || [])[1];
assert(!!ver, 'package.json 有版本号');
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本一致');
assert(js.indexOf('版本 v' + ver) >= 0, 'aboutApp 版本一致');

/* --- 9) 首页播报栏未读角标 --- */
assert(wxml.indexOf('class="hn-badge"') >= 0 && wxml.indexOf('noticeUnread>0') >= 0, '首页播报栏有未读数字角标');
assert(read('app.wxss').indexOf('.hn-badge{') >= 0, '未读角标样式存在（红底白字）');

/* --- 10) 结构完整性 --- */
assert((ntSeg.match(/<view\b/g) || []).length === (ntSeg.match(/<\/view>/g) || []).length, '通知页 view 标签开合平衡');
assert(ntSeg.indexOf('noticeEmpty') >= 0, '空态提示保留');

console.log('OK 全部 ' + pass + ' 项通过');
