/* v1.8.37 专项校验：微信订阅消息（服务通知）接入
 * 1) 模板配置留空时全链路静默跳过，不阻断业务
 * 2) 授权只在用户点击同步栈里调用 wx.requestSubscribeMessage
 * 3) 授权额度按 template_id 累加，随 settings 整包上云
 * 4) 业务事件入队去重，供外部定时任务读取
 * 5) 服务端脚本只读代码包外配置，调 token + subscribe/send
 * 6) 设置页有微信通知开关；版本号四处一致（通用写法）
 * 只做静态源码断言，不连云端、不发真实消息。 */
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
const store = read('utils/store.js');
const cfg = read('utils/push-config.js');
const sub = read('utils/subscribe.js');
const sender = read('tools/push-notify.js');

/* --- 1) 模板配置与静默降级 --- */
['RECYCLE_CREDIT', 'COMMUNITY_AUDIT', 'ORDER_STATUS'].forEach(k => {
  assert(cfg.indexOf(k + ": ''") >= 0 || cfg.indexOf(k + ': \'') >= 0, '模板配置含场景 ' + k);
});
assert(cfg.indexOf('FIELDS') >= 0 && cfg.indexOf('thing1') >= 0, '模板字段映射可配置');
assert(cfg.indexOf('一次性订阅') >= 0, '配置注明只能用一次性订阅');
assert(sub.indexOf("if (!ids.length) { if (onDone) onDone({}, 0); return false; }") >= 0,
  '模板 ID 未配置时授权静默跳过');
assert(sub.indexOf('configured(scenes)') >= 0, '提供模板是否已配置的探测方法');

/* --- 2) 授权同步栈 --- */
assert(js.indexOf("require('../../utils/subscribe.js')") >= 0, '首页已引入订阅模块');
assert(sub.indexOf('wx.requestSubscribeMessage({') >= 0, '调用微信订阅授权接口');
assert(sub.indexOf('tmplIds: ids') >= 0, '按场景传模板 ID 列表');
assert(sub.indexOf('res[id] === \'accept\'') >= 0, '只统计用户明确同意的授权');
assert(!/\bawait\s+[A-Za-z]/.test(sub), '授权模块内部无 await，保证同步栈');
const reqCount = (js.match(/SUB\.request\(/g) || []).length;
assert(reqCount === 4, '四个业务节点同步拉授权，实际 ' + reqCount);
const applyIdx = js.indexOf('async submitCommunityApply()');
const reqIdx = js.indexOf('SUB.request(', applyIdx);
const headSeg = js.slice(applyIdx, reqIdx);
assert(reqIdx > applyIdx && !/await\s+[A-Za-z_(]/.test(headSeg), '小区申请授权发生在任何 await 之前');
assert(js.indexOf('微信通知必须在用户点击的同步栈里拉授权弹窗') >= 0, '设置开关同样在点击同步栈授权');

/* --- 3) 额度与事件入队 --- */
assert(sub.indexOf('subCredits') >= 0 && sub.indexOf('credits[id] = (Number(credits[id]) || 0) + 1') >= 0,
  '授权额度按模板 id 累加');
assert(sub.indexOf('pushQueue') >= 0 && sub.indexOf("status: 'PENDING'") >= 0, '业务事件写入待推队列');
assert(sub.indexOf('bizKey') >= 0 && sub.indexOf("x.bizKey === bizKey && x.scene === scene") >= 0,
  '同一业务同一场景去重');
assert((js.match(/SUB\.queue\(/g) || []).length === 3, '三个业务节点登记待推事件');
['wxNotify', 'subCredits', 'pushQueue', 'pushSent', 'wxOpenid'].forEach(k => {
  assert(store.indexOf(k) >= 0, 'store 默认字段含 ' + k);
});
assert(js.indexOf('{ wxOpenid: wxid }') >= 0, '云会话 openid 落到 settings 供发送使用');

/* --- 4) 服务端发送脚本 --- */
assert(sender.indexOf('cgi-bin/token') >= 0 && sender.indexOf('message/subscribe/send') >= 0,
  '服务端脚本走 token + 订阅消息发送接口');
assert(sender.indexOf("'E:/金豆小集小程序/wx-push-config.json'") >= 0,
  '密钥配置放代码包外');
assert(sender.indexOf('miniprogram_state') >= 0 && sender.indexOf("'trial'") >= 0,
  '体验版用 trial 状态');
assert(sender.indexOf("status === 'PENDING'") >= 0, '只处理待推任务');
assert(sender.indexOf('43101') >= 0 && sender.indexOf('NO_QUOTA') >= 0,
  '额度耗尽单独标记，不无限重试');
assert(sender.indexOf("clean(v, max)") >= 0, '模板字段做长度与 emoji 清洗');
assert(fs.existsSync(path.join(root, 'tools/wx-push-config.example.json')), '提供配置示例文件');

/* --- 5) 设置页开关与返回兼容 --- */
const stStart = wxml.indexOf("cur==='p-settings'");
const stEnd = wxml.indexOf("cur==='p-feedback'", stStart);
const stSeg = wxml.slice(stStart, stEnd > 0 ? stEnd : stStart + 5000);
assert(stSeg.indexOf('data-k="wxNotify"') >= 0, '设置页有微信通知开关');
assert(stSeg.indexOf('settings.wxNotify') >= 0, '开关状态从 settings 回显');
assert(js.indexOf('refreshNotifySettings()') >= 0, '授权回调回填开关状态');
assert(js.indexOf("this.toast('微信通知正在配置中，暂未开放')") >= 0, '模板未配置时明确提示');

/* --- 6) 版本号四处一致（通用写法） --- */
const ver = (pkg.match(/"version": "(\d+\.\d+\.\d+)"/) || [])[1];
assert(!!ver, 'package.json 有版本号');
assert(txt.indexOf('当前版本 v' + ver) >= 0, 'txt.js 当前版本一致');
assert(wxml.indexOf('>v' + ver + '<') >= 0, 'wxml 关于行版本一致');
assert(js.indexOf('版本 v' + ver) >= 0, 'aboutApp 版本一致');

/* --- 7) 语法与结构完整性 --- */
const stOpen = (stSeg.match(/<view\b/g) || []).length;
const stClose = (stSeg.match(/<\/view>/g) || []).length;
assert(stOpen === stClose, '设置页 view 标签开合平衡');

console.log('OK 全部 ' + pass + ' 项通过');
