/* v1.8.65 注册流程修复 + 切换/去注册门禁 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const js = fs.readFileSync(R + 'pages/index/index.js', 'utf8');
const wxss = fs.readFileSync(R + 'app.wxss', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));

/* 注册页有真实提交按钮，绑定 finishRegister */
assert(wxml.includes('catchtap="finishRegister"'), '注册页应有完成注册提交按钮');
assert(wxml.includes('class="np-reg-submit-btn"'), '提交按钮样式类应存在');
assert(wxss.includes('.np-reg-submit-btn{'), '提交按钮 CSS 应存在');
/* 旧的「完善资料」标题与无出口的「跳过」已替换 */
assert(!wxml.includes('{{txt[391]}}'), '旧标题完善资料应已替换');
assert(!wxml.includes('data-act="51" data-n="743"'), '跳过绑定应已替换为返回');
assert(wxml.includes('注册加入{{venueLabel}}'), '新标题应按社区/校园自适应');
/* 切换按钮仅已注册用户可见 */
assert(wxml.includes('wx:if="{{regDone && communityId===item.id}}"'), '切换按钮应有 regDone 门禁');
assert(!wxml.includes('wx:if="{{communityId===item.id}}" class="np-hub-btn on"'), '旧切换条件应已移除');
/* 去注册不弹登录：hubRegister 无 requireLogin/p-login 拦截 */
const hubReg = js.slice(js.indexOf('  hubRegister('), js.indexOf('  hubSwitch('));
assert(!hubReg.includes('requireLogin') && !hubReg.includes('p-login'), '游客去注册不应被登录拦截');
assert(hubReg.includes("this.navTo('p-register')"), '去注册应直达注册页');
/* p-register 不在游客门禁名单 */
assert(!/GUEST_GATE = \{[^}]*'p-register'/.test(js), 'p-register 不应加入游客门禁');
/* finishRegister 仍存在且注册成功置 loggedIn */
assert(js.includes('  finishRegister() {'), 'finishRegister 方法存在');
assert(js.includes('this.setData({ profile: u, role: role, regDone: true'), '注册成功应置 regDone');

/* CRLF 完整性 */
const crlf = (wxml.match(/\r\n/g) || []).length;
assert(crlf > 0 && crlf === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 完整');

/* 版本 */
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本号与 package.json 不一致');

console.log('ALL PASS — v1.8.65 注册流程修复校验通过，版本 ' + pkg.version);
