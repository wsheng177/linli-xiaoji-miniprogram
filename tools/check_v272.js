/* v2.7.2 小区中心功能删除专项校验 */
const fs = require('fs');
const jsRaw = fs.readFileSync('pages/index/index.js', 'utf8');
const wxmlRaw = fs.readFileSync('pages/index/index.wxml', 'utf8');
const js = jsRaw.replace(/\r\n/g, '\n');
const wxml = wxmlRaw.replace(/\r\n/g, '\n');
const appJson = JSON.parse(fs.readFileSync('app.json', 'utf8'));
let pass = 0, fail = 0;
const chk = (ok, label) => { if (ok) pass++; else { fail++; console.log('FAIL ' + label); } };
const absent = (text, key, label) => chk(text.indexOf(key) < 0, label);

console.log('== v2.7.2 小区中心删除校验 ==');

[
  ['p-community-hub', '小区中心页已删除'],
  ["cur==='p-community-hub'", '小区中心视图已删除'],
  ['openCommunityHub', '小区中心入口事件已删除'],
  ['p-community-map', '小区地图页已删除'],
  ['openCommunityMap', '小区地图入口事件已删除'],
  ['p-venue-intro', '场所介绍页已删除'],
  ['openVenueIntro', '场所介绍入口事件已删除'],
  ['hubNearOpen', '最近开通小区状态已删除'],
  ['hubNoOpen', '附近无开通状态已删除'],
  ['hubListTitle', '附近小区列表标题已删除'],
  ['hubEmptyText', '附近小区空态文案已删除'],
  ['refreshHubLocation', '小区中心定位刷新方法已删除'],
  ['recalcDistances', '附近小区距离重算方法已删除'],
  ['mapMarkers', '地图标注数据已删除'],
  ['mapCenter', '地图中心数据已删除'],
  ['mapMarkers', '地图标记数据已删除']
].forEach(([key, label]) => { absent(wxml, key, 'WXML ' + label); absent(js, key, 'JS ' + label); });

[
  ['openCommunityHub', '首页点击不再进入小区中心'],
  ['openCommunityMap', '地图入口方法已删除'],
  ['refreshHubLocation', '小区中心定位方法已删除'],
  ['initCommunityMap', '地图初始化方法已删除'],
  ['onMapMarkerTap', '地图标记点击方法已删除'],
  ['renderVenueIntro', '介绍页渲染方法已删除'],
  ['hubGoLogin', '小区中心登录续接方法已删除'],
  ['hubRegister', '小区中心注册方法已删除'],
  ['hubSwitch', '小区中心切换方法已删除'],
  ['hubProvince', '小区中心省份字段已删除'],
  ['hubCity', '小区中心城市字段已删除'],
  ['venueFilter', '小区中心筛选字段已删除'],
  ['communityHubKw', '小区中心搜索字段已删除'],
  ['hubTitle', '小区中心标题字段已删除'],
  ['hubSwitchText', '小区中心切换提示字段已删除']
].forEach(([key, label]) => absent(js, key, 'JS ' + label));

absent(wxml, '注册人数', 'WXML 不再显示注册人数');
absent(wxml, '已有 {{communityRegCount}}', 'WXML 不再显示已注册人数');
absent(wxml, '已有 {{communityCountMap', 'WXML 不再显示小区注册人数');
absent(wxml, '附近小区', 'WXML 不再显示附近小区');
absent(wxml, '已开通小区地图', 'WXML 不再显示已开通小区地图');
absent(wxml, '小区中心', 'WXML 不再显示小区中心');

const locDesc = appJson.permission && appJson.permission['scope.userLocation'] &&
  appJson.permission['scope.userLocation'].desc;
chk(locDesc && locDesc.indexOf('附近小区') < 0, '定位用途文案不再写附近小区');

[
  ['p-register', '注册页保留'],
  ['regAddress', '详细地址字段保留'],
  ['zoneList', '区域管理数据保留'],
  ['p-host-join', '管家入驻入口保留'],
  ['grabOrders', '抢单池保留'],
  ['filterCommunities', '注册选小区过滤保留'],
  ['buildUserName', '注册用户名生成保留'],
  ['syncHomeLocLabel', '首页定位展示保留'],
  ['refreshNearbyHosts', '附近管家刷新保留']
].forEach(([key, label]) => chk(js.indexOf(key) >= 0, '保留 ' + label));
chk(wxml.indexOf("cur==='p-community'") >= 0, '保留注册选小区页');

try { new Function(js); chk(true, 'JS 语法'); } catch (e) { chk(false, 'JS 语法 ' + e.message); }
const crlf = (jsRaw.match(/\r\n/g) || []).length;
const nl = (jsRaw.match(/\n/g) || []).length;
chk(crlf === nl, 'index.js CRLF 行尾一致');
const wcrlf = (wxmlRaw.match(/\r\n/g) || []).length;
const wnl = (wxmlRaw.match(/\n/g) || []).length;
chk(wcrlf === wnl, 'index.wxml CRLF 行尾一致');
chk((wxml.match(/<view\b/g) || []).length === (wxml.match(/<\/view>/g) || []).length, 'view 标签配平');
chk((wxml.match(/<scroll-view\b/g) || []).length === (wxml.match(/<\/scroll-view>/g) || []).length, 'scroll-view 标签配平');
chk((wxml.match(/\{\{/g) || []).length === (wxml.match(/\}\}/g) || []).length, '插值括号配平');

console.log('== 结果 ' + pass + ' PASS / ' + fail + ' FAIL ==');
process.exit(fail ? 1 : 0);
