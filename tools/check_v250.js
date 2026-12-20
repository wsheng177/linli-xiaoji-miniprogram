/* v2.5.0 专项校验：首页精简 + 扫一扫移位 + 详细地址 + 区域派单 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const wxml = read('pages/index/index.wxml');
const js = read('pages/index/index.js');
const wxss = read('app.wxss');
const cloud = read('utils/cloud-data.js');
const doc = read('云端开发说明.md');
let pass = 0, fail = 0;
function chk(c, m) { if (c) { pass++; console.log('  OK   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
const cnt = (s, w) => s.split(w).length - 1;
const home = wxml.slice(wxml.indexOf('page active ph-home'), wxml.indexOf('</scroll-view>', wxml.indexOf('page active ph-home')));
const mine = wxml.slice(wxml.indexOf("cur==='p-mine'"), wxml.indexOf("cur==='p-call", wxml.indexOf("cur==='p-mine'")));

console.log('== v2.5.0 专项校验 ==');
console.log('\n[1] 首页精简');
chk(home.indexOf('nx-hdbar-hidden') >= 0 && cnt(home, 'class="nx-hdbar"') === 0, '首页小区/扫一扫横条不再显示');
chk(wxss.indexOf('.nx-hdbar-hidden{display:none}') >= 0, '横条隐藏样式存在');
chk(home.indexOf('ux-ph-sub') >= 0 && home.indexOf('全品类上门回收') >= 0, '头部三行文字保留');
chk(home.indexOf('nh-hero') >= 0 && cnt(home, 'class="nh-cat"') === 16, '预约卡与 16 品类保留');

console.log('\n[2] 扫一扫移入我的页');
chk(mine.indexOf('scanForRecharge') >= 0, '我的页有扫一扫入口');
chk(mine.indexOf('给业主发积分') >= 0, '文案说明用于发积分');
chk(js.indexOf("if (!this.data.isGroupOwner) { this.toast('仅小集管家可使用扫一扫充值')") >= 0, '扫一扫仍限制管家身份');

console.log('\n[3] 注册详细地址 + 5 个地址');
chk(wxml.indexOf('详细地址 *') >= 0 && wxml.indexOf('onRegAddressInput') >= 0, '注册页有详细地址必填');
chk(js.indexOf("if (addr.length < 5) { this.toast('请填写详细地址") >= 0, '注册校验详细地址');
chk(js.indexOf('phone: phone, address: addr, tags:') >= 0, '详细地址写入用户资料');
chk(js.indexOf('最多保存 5 个上门地址') >= 0, '地址数量上限 5');
chk(wxml.indexOf('pickCallAddress') >= 0, '预约时可选取已存地址');

console.log('\n[4] 区域管理与订单路由');
chk(wxml.indexOf("cur==='p-zone-admin'") >= 0, '区域管理后台页存在');
chk(wxml.indexOf('bindtap="onZoneMapTap"') >= 0 && wxml.indexOf('polygons=') >= 0, '地图取点与多边形区域');
chk(js.indexOf('goZoneAdmin()') >= 0 && js.indexOf('saveZone()') >= 0 && js.indexOf('routeCallToZone(') >= 0, '区域管理核心方法齐全');
chk(js.indexOf("id === 'p-zone-admin' || id === 'p-admin'") >= 0, '后台仅管理员可进');
chk(['zoneList', 'zoneSave', 'zoneRemove', 'zoneBindHost', 'zoneRouteCall'].every(k => cloud.indexOf('async function ' + k) >= 0), '5 个云端 RPC 桩存在');
chk(['zoneList', 'zoneSave', 'zoneRemove', 'zoneBindHost', 'zoneRouteCall'].every(k => cloud.indexOf(k + ',') >= 0 || cloud.indexOf(k + '\n') >= 0), 'RPC 已导出');
chk(doc.indexOf('jdxj_zone_route_call') >= 0 && doc.indexOf('射线法') >= 0, '云端契约文档第七节完整');
chk(js.indexOf('assign_host_id') >= 0, '预约单写入指派管家');

console.log('\n[5] 结构安全');
const o = cnt(wxml, '{{'), c = cnt(wxml, '}}');
chk(o === c, '插值配平 ' + o + '/' + c);
chk(cnt(wxml, '<view') === cnt(wxml, '</view>'), 'view 标签配平');
chk(cnt(wxml, '<scroll-view') === cnt(wxml, '</scroll-view>'), 'scroll-view 配平');

console.log('\n结果：' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);
