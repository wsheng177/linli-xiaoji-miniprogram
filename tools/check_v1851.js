/* v1.8.51 专项校验：帮助客服 → 帮助与反馈，清除假客服功能，意见反馈做成真功能
 * 1) 页面改名「帮助与反馈」，删除在线客服与客服电话假入口（全站无 400-800-1234）
 * 2) 意见反馈：类型 = 意见建议/系统问题/投诉/其他，反馈给 = 群主/管理员
 * 3) 反馈真写云端 jdxj_feedbacks，游客也静默登录，进度在消息通知可查
 * 4) FAQ 重写（动态金价、不写死地址），假客服承诺清零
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

const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const txt = read('utils/txt.js');
const pkg = JSON.parse(read('package.json'));

console.log('\n[1] 版本与页面改名');
assert(/^1\.8\.\d+$/.test(pkg.version), 'package.json 版本格式正确：' + pkg.version);
assert(wxml.includes('<view class="np-title">帮助与反馈</view>'), '帮助页标题改为帮助与反馈');
assert(wxml.includes('data-p="p-service"><text class="np-row-l">帮助与反馈</text>'), '设置入口改名帮助与反馈');
assert(txt.includes('"帮助与反馈"'), '静态文案数组同步为帮助与反馈');

console.log('\n[2] 假客服功能清零');
assert(!wxml.includes('在线客服 · 社区群'), '删除在线客服假入口');
assert(!wxml.includes('catchtap="copyServicePhone"'), '删除客服电话复制入口');
assert(!js.includes('copyServicePhone()'), '删除假客服电话方法');
assert(!js.includes('400-800-1234') && !wxml.includes('400-800-1234') && !txt.includes('400-800-1234'), '全站无假客服电话 400-800-1234');
assert(!/makePhoneCall\(\{ phoneNumber: '13800136621'/.test(js), '呼叫类操作不再拨写死的假号码');
assert(!js.includes("sheetAction: 'forgot'"), '忘记密码不再复制客服电话');
assert(!wxml.includes('客服电话') && !js.includes('客服电话'), '客服电话文案清零');
assert(!wxml.includes('帮助与客服') && !js.includes('帮助与客服'), '旧帮助与客服文案清零');
assert(!js.includes('客服将在三个工作日内联系'), '反馈通知无假客服联系承诺');
assert(js.includes('暂无联系电话，可在意见反馈中说明'), '无电话时引导走意见反馈');

console.log('\n[3] 意见反馈真功能');
assert(js.includes("fbTypes: ['意见建议', '系统问题', '投诉', '其他']"), '反馈类型覆盖意见建议/系统问题/投诉');
assert(js.includes("fbTargets: ['群主', '管理员']"), '反馈对象支持群主与管理员');
assert(js.includes('pickFbTarget(e)'), '反馈对象选择器绑定方法存在');
assert(wxml.includes('catchtap="submitFeedback"'), 'WXML 有提交按钮绑定（旧版缺失）');
assert(wxml.includes('np-fb-submit'), '提交按钮样式类存在');
assert(wxss.includes('.np-fb-submit{'), '提交按钮样式定义存在');
assert(js.includes('async submitFeedback()'), '提交反馈为异步真提交');
assert(js.includes('const ok = await this.ensureApplySession();') && js.indexOf('ensureApplySession()', js.indexOf('submitFeedback')) > 0, '游客提交也先建真实云会话');
assert(js.includes('const r = await CLOUD.feedbacks.create(payload);'), '反馈真写云端 jdxj_feedbacks');
assert(js.includes("if (r && r.error) { this.toast('提交失败：请稍后重试'); return; }"), '云端失败不假成功');
assert(js.includes("content: '【反馈给' + target + '】' + t"), '反馈对象写入云端 content 便于分流');
assert(wxml.includes("反馈给{{item.target || '管理员'}}"), '我的反馈列表显示反馈对象');
assert(wxml.includes("{{item.statusText || '已提交 · 平台已收到'}}"), '反馈列表显示真状态而非写死话术');
assert(js.includes('this.refreshNotices();'), '提交后刷新消息通知联动进度');

console.log('\n[4] 帮助 FAQ 重写');
assert(js.includes('打开首页金价卡可看当日上金所 Au99.99 实时牌价'), 'FAQ 金价改为动态说明');
assert(js.includes('社区与校园共用同一套回收、商城、群聊流程'), 'FAQ 覆盖社区/校园说明');
assert(js.includes('在帮助与反馈页点「意见反馈」'), 'FAQ 引导真实反馈入口');
assert(!js.includes('德贤华府 3 号架空层服务点'), 'FAQ 不写死具体服务点地址');
assert(!js.includes('1 克 ≈ 768 元'), 'FAQ 不写死金价数值');
assert(!js.includes('如何联系客服？'), 'FAQ 删除联系客服假条目');

console.log('\n[5] 其他入口清理');
assert(js.includes("{ t: '意见反馈', v: '意见建议 / 系统问题 / 投诉', code: 'feedback' }"), '群聊菜单改为意见反馈入口');
assert(js.includes("code === 'feedback'") && js.includes("this.navTo('p-feedback')"), '群聊菜单跳反馈页');
assert(js.includes('消息通知告知') && !js.includes('客服会电话联系确认'), '申请页提示改为消息通知而非电话（v1.8.61 精简）');
assert(wxml.includes('使用中遇到问题或有意见建议'), '隐私政策联系方式改为意见反馈');

console.log('\n[6] 页面结构完整性');
for (const p of ['p-service', 'p-feedback']) assert(wxml.includes("cur==='" + p + "'"), p + ' 页面存在');
assert(!wxml.includes('catchtap="goGroupChat"><text class="np-row-l">在线客服'), '帮助页不再重复群聊入口');

console.log('\n[7] 版本一致性');
assert(js.includes('版本 v' + pkg.version), '关于页版本与包版本一致');
assert(wxml.includes('>v' + pkg.version + '<'), '设置页版本与包版本一致');

console.log('\n===== v1.8.51 PASS ' + pass + ' 项 =====');
