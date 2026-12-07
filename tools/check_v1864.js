/* v1.8.64 小区中心整卡可点进介绍页 专项校验（不进小程序包） */
const assert = require('assert');
const fs = require('fs');
const R = 'E:/金豆小集小程序/金豆小集-小程序代码包/';
const wxml = fs.readFileSync(R + 'pages/index/index.wxml', 'utf8');
const js = fs.readFileSync(R + 'pages/index/index.js', 'utf8');
const wxss = fs.readFileSync(R + 'app.wxss', 'utf8');
const pkg = JSON.parse(fs.readFileSync(R + 'package.json', 'utf8'));

/* 列表项容器整卡可点 */
assert(wxml.includes('class="np-hub-item" wx:for="{{communityList}}" wx:key="id" catchtap="openVenueIntro" data-id="{{item.id}}"'), '列表项容器应整卡绑定 openVenueIntro');
/* 定位卡整卡可点 */
assert(wxml.includes('class="np-hub-cur" catchtap="openVenueIntro" data-id="{{hubNearOpen.id || communityId}}"'), '定位卡容器整卡可点，且传入最近小区 id（v1.8.82）');
/* 名称行不再单独绑定（防重复绑定） */
assert(!wxml.includes('class="np-hub-item-name" catchtap="openVenueIntro"'), '名称行不应保留单独绑定');
assert(!wxml.includes('class="np-hub-cur-name" catchtap="openVenueIntro"'), '定位卡名称行不应保留单独绑定');
/* 右侧按钮与刷新按钮原功能不变 */
assert(wxml.includes('catchtap="hubSwitch" data-id="{{item.id}}"'), '切换按钮保留');
assert(wxml.includes('catchtap="hubRegister" data-id="{{item.id}}"'), '去注册按钮保留');
assert(wxml.includes('catchtap="refreshHubLocation"'), '刷新按钮保留');
/* 处理函数存在且用 currentTarget 取 id */
assert(js.includes('openVenueIntro(e)'), 'openVenueIntro 方法存在');

/* CRLF 完整性 */
const crlf = (wxml.match(/\r\n/g) || []).length;
assert(crlf > 0 && crlf === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 完整');

/* 版本 */
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), '版本号格式异常');
assert(wxml.includes('>v' + pkg.version + '<'), '关于页版本号与 package.json 不一致');

console.log('ALL PASS — v1.8.64 整卡可点校验通过，版本 ' + pkg.version);
