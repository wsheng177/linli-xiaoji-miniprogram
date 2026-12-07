/* v1.8.48 专项校验：包头 / 呼市高校校园数据 + 社区校园同步展示
 * 1) 32 所真实高校（包头 8 + 呼市 24）并入同一清单，社区 / 校园只做轻区分
 * 2) 小区中心、注册页、申请页共用 LIST/MAP，游客可申请社区或校园
 * 3) 认证页按类型换文案（校园：学生证 / 校园卡 / 在校证明）
 * 4) 游客门禁不变，社区申请页仍公开
 * 只做静态源码 + 数据断言，不连云端。 */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(cond, msg) {
  if (!cond) { console.error('FAIL ' + msg); process.exitCode = 1; throw new Error(msg); }
  pass++; console.log('OK   ' + msg);
}

const C = require('../utils/communities.js');
const GEO = require('../utils/geo.js');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
const txt = read('utils/txt.js');

console.log('\n[1] 校园数据完整性');
assert(C.BT_CAMPUS_LIST.length === 8, '包头高校 8 所');
assert(C.HH_CAMPUS_LIST.length === 24, '呼和浩特高校 24 所');
assert(C.CAMPUS_LIST.length === 32, '校园合计 32 条');
assert(C.COMMUNITY_ONLY_LIST.length >= 94, '原真实社区未丢失（数量只增不减）');
assert(C.LIST.length === C.COMMUNITY_ONLY_LIST.length + C.CAMPUS_LIST.length, '社区 + 校园统一清单数量一致');
const ids = C.LIST.map(c => c.id);
assert(new Set(ids).size === ids.length, '清单 id 不重复');
assert(C.LIST.every(c => c.venueType === 'community' || c.venueType === 'campus'), '每条都有 venueType');
assert(C.CAMPUS_LIST.every(c => c.venueType === 'campus' && c.typeText === '校园' && c.open), '校园标记与开放状态正确');
assert(C.CAMPUS_LIST.every(c => c.province === '内蒙古自治区' && (c.city === '包头市' || c.city === '呼和浩特市')), '校园归属城市正确');
assert(C.CAMPUS_LIST.every(c => c.lat > 40 && c.lat < 41 && c.lng > 109 && c.lng < 112), '校园坐标落在两市范围内');
assert(C.CAMPUS_LIST.every(c => c.district && c.img && c.members > 0 && c.online > 0), '校园区名 / 封面 / 人数派生完整');
assert(!!C.COVER.campus, '校园默认封面存在');
for (const name of ['内蒙古科技大学', '内蒙古科技大学包头医学院', '包头职业技术学院',
  '内蒙古农业大学职业技术学院', '内蒙古大学', '内蒙古师范大学', '内蒙古医科大学',
  '内蒙古警察学院（和林格尔校区）', '内蒙古鸿德文理学院']) {
  assert(C.LIST.some(c => c.label === name), '收录真实学校：' + name);
}
assert(!C.LIST.some(c => /示例|演示|测试/.test(c.label)), '无演示 / 示例校园');

console.log('\n[2] 真实定位兼容');
assert(js.indexOf("'土默特右旗': { lat: 40.592605") >= 0 || read('utils/geo.js').indexOf("'土默特右旗': { lat: 40.592605") >= 0, 'geo 已补土默特右旗中心');
const au = C.CAMPUS_LIST.filter(c => c.label === '内蒙古农业大学职业技术学院')[0];
assert(GEO.districtOf(au.area) === '土默特右旗', '农大职院识别到土默特右旗');
assert(GEO.distanceKm({ lat: 40.592605, lng: 110.578181 }, GEO.coordOf(au)) < 5, '农大职院坐标在旗中心附近');
assert(read('utils/geo.js').indexOf('DISTRICT_CENTER[d] || centerOfCity(c && c.city)') >= 0, '未知区名按城市回退，不再误归包头');

console.log('\n[3] 社区 / 校园同步展示');
assert(js.indexOf("const venueName = c => (c && c.venueType === 'campus') ? '校园' : '社区';") >= 0, '统一类型名称辅助函数');
assert(js.indexOf("venueFilter: 'all', venueFilters: [{ v: 'all', t: '全部' }") >= 0, '小区中心类型筛选状态');
assert(js.indexOf('onHubVenueFilter(e)') >= 0, '类型筛选事件存在');
assert(js.indexOf("if (vf !== 'all' && (c.venueType || 'community') !== vf) return false;") >= 0, '列表按社区 / 校园过滤');
assert(js.indexOf("c.typeText + ' ' + c.province") >= 0, '搜索覆盖类型文字');
/* v1.8.93 起筛选行 UI 已移除，JS 状态/函数保留（默认 all），功能不受影响 */
assert(js.indexOf('onHubVenueFilter(e)') >= 0 && js.indexOf("venueFilter: 'all'") >= 0, '类型筛选逻辑保留（默认全部）');
assert(wxml.indexOf("{{item.typeText || '社区'}}") >= 0, '列表卡片显示社区 / 校园标签');
assert(wxml.indexOf('附近社区 / 校园 · 10 公里内') >= 0 || js.indexOf("' · 10 公里内'") >= 0, '附近列表标题涵盖两类');
assert(wxss.indexOf('.np-hub-filter-item.on') >= 0 && wxss.indexOf('.np-hub-item-type') >= 0, '白简风筛选与标签样式');

console.log('\n[4] 游客申请社区 / 校园');
assert(js.indexOf("applyVenueType: 'community', applyName:") >= 0, '申请页默认社区类型');
assert(js.indexOf('onApplyVenueType(e)') >= 0, '申请类型切换事件存在');
assert(js.indexOf("const venueType = this.data.applyVenueType === 'campus' ? 'campus' : 'community';") >= 0, '提交时确定类型');
assert(js.indexOf('venueType: venueType,') >= 0, '云端内容带 venueType');
assert(js.indexOf("type: 'COMMUNITY_APPLY', content: JSON.stringify(item)") >= 0, '沿用现有云端 feedbacks 类型，无需改表');
assert(js.indexOf("请填写申请的' + vn + '名称") >= 0, '提示文案按类型变化');
assert(wxml.indexOf('申请开通社区 / 校园') >= 0, '申请页标题涵盖两类');
assert(wxml.indexOf('data-v="campus" catchtap="onApplyVenueType"') >= 0, '游客可点选校园');
assert(wxml.indexOf("applyVenueType==='campus' ? '输入校园名称") >= 0, '输入框占位按类型变化');
const gateLine = js.split('\r\n').find(l => l.indexOf('const GUEST_GATE =') === 0);
assert(!!gateLine && gateLine.indexOf("'p-community-apply':1") < 0, '申请页对游客开放');
assert(!!gateLine && gateLine.indexOf("'p-community-hub':1") < 0, '小区中心对游客开放');

console.log('\n[5] 认证 / 群聊文案兼容校园');
assert(js.indexOf('applyVerifyCopy(campus)') >= 0, '认证页按类型换文案方法存在');
assert(js.indexOf("465: '学生证', 466: '在校学生'") >= 0, '校园认证方式含学生证');
assert(js.indexOf("469: '校园卡', 470: '学校发放'") >= 0, '校园认证方式含校园卡');
assert(js.indexOf("471: '在校证明', 472: '学校开具'") >= 0, '校园认证方式含在校证明');
assert(js.indexOf('verifyTypeTextMap[verifyType]') >= 0 || wxml.indexOf('verifyTypeTextMap[verifyType]') >= 0, '已提交徽标按类型显示');
assert(wxml.indexOf('verifyTypeTextMap[verifyType]') >= 0, 'WXML 使用动态认证类型标签');
assert(js.indexOf('完成业主认证后即可进群聊') >= 0, '群聊游客文案（v1.8.61 精简）');
assert(js.indexOf("进入我的社群") >= 0, '群聊门禁菜单不再写死小区群');
assert(js.indexOf("isCampus(c) ? '校园群' : '闲置群'") >= 0, '非预置校园也能生成群名（按类型）');

console.log('\n[6] 版本');
assert(/^\d+\.\d+\.\d+$/.test(pkg.version), 'package.json 版本号格式合法');
assert(js.indexOf('版本 v' + pkg.version + '\\n') >= 0, 'aboutApp 版本一致');
assert(wxml.indexOf('>v' + pkg.version + '<') >= 0, '关于页版本一致');
assert(txt.indexOf('当前版本 v' + pkg.version) >= 0, '文案表版本一致');

console.log('\nALL PASS ' + pass + ' 项');
