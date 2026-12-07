/* v1.8.55 专项校验：场所介绍页 + 区分封面图 + 后台可编辑资料
 * 1) 版本通用断言
 * 2) 三类新封面文件存在，社区/本科/高职分类正确
 * 3) 介绍页 wxml/js 完整，列表项可点进介绍页
 * 4) 后台场所资料管理页 + act + 云端表封装存在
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
const comm = read('utils/communities.js');
const acts = require('../utils/acts.js');
const pkg = JSON.parse(read('package.json'));
const ver = pkg.version;

console.log('\n[1] 版本通用断言');
assert(/^1\.8\.\d+$/.test(ver), 'package.json 版本格式正确：' + ver);
assert(wxml.includes('>v' + ver + '<'), '设置页版本与包版本一致');

console.log('\n[2] 封面图分类');
['cover-community.jpg', 'cover-university.jpg', 'cover-college.jpg'].forEach(f => {
  assert(fs.existsSync(path.join(root, 'images', f)), '封面文件存在：' + f);
});
assert(comm.includes("community: '/images/cover-community.jpg'"), 'COVER.community 指向新社区图');
assert(comm.includes("university: '/images/cover-university.jpg'"), 'COVER.university 指向新大学图');
assert(comm.includes("college: '/images/cover-college.jpg'"), 'COVER.college 指向新高职图');
assert(comm.includes('/高职|专科|职业技术|职业学院/.test(k)'), 'coverOf 按办学层次区分本科/高职');
const C = require('../utils/communities.js');
assert(C.MAP['bt001'].img === '/images/cover-community.jpg', '社区样本用住宅封面');
assert(C.MAP['btu01'].img === '/images/cover-university.jpg', '本科样本用大学封面');
assert(C.MAP['btu04'].img === '/images/cover-college.jpg', '高职样本用学院封面');
const imgStat = {}; C.LIST.forEach(c => { imgStat[c.img] = (imgStat[c.img] || 0) + 1; });
/* v1.8.93：数量改为通用写法（社区总数从清单读），后续补录小区无需改本脚本 */
const communityCount = C.LIST.filter(c => c.venueType !== 'campus').length;
const explicitCommunityCovers = C.LIST.filter(c => c.venueType !== 'campus' && c.img && c.img.indexOf('/images/cover-') !== 0).length;
assert((imgStat['/images/cover-community.jpg'] || 0) + explicitCommunityCovers === communityCount, '全部 ' + communityCount + ' 个社区封面齐全（含真实照片覆盖）');
assert((imgStat['/images/cover-university.jpg'] || 0) + (imgStat['/images/cover-college.jpg'] || 0) === 32, '32 个校园全部走校园封面');

console.log('\n[3] 介绍页');
assert(wxml.includes("cur==='p-venue-intro'"), '介绍页 wxml 块存在');
assert(wxml.includes('vi-cover-img') && wxml.includes('vi-intro'), '介绍页含封面与简介渲染');
assert(wxml.includes('以上信息来自平台公开清单'), '介绍页含真实数据来源声明');
assert(js.includes('openVenueIntro(e)'), 'openVenueIntro 方法存在');
assert(js.includes('renderVenueIntro()'), 'renderVenueIntro 方法存在');
assert(wxml.includes('catchtap="openVenueIntro" data-id="{{item.id}}"'), '列表项可点进介绍页');
assert(wxml.includes('data-id="{{hubNearOpen.id || communityId}}"'), '定位卡点进介绍页时用最近小区 id（v1.8.82 修正）');
assert(js.includes("'_sharedGood', '_venueId'"), '_venueId 已加入导航透传');
assert(js.includes("if (id === 'p-venue-intro') this.renderVenueIntro()"), 'setPage 进入介绍页时渲染');

console.log('\n[4] 后台场所资料管理');
assert(wxml.includes("cur==='p-admin-venue'"), '后台场所管理页 wxml 存在');
assert(wxml.includes('data-act="252"'), '后台入口 act 252 存在');
assert(wxml.includes('场所资料管理'), '后台入口文案存在');
assert(acts[252] === "openPage('p-admin-venue')", 'act 252 映射到场所管理页');
assert(js.includes('initAdminVenue()') && js.includes('onAvSave()'), '后台编辑逻辑存在');
assert(js.includes("'p-admin-venue':1"), '后台场所页已加登录门禁');
assert(wxml.includes('onAvChooseImage') && wxml.includes('onAvIntroInput'), '后台可编辑图片与简介');

console.log('\n[5] 云端表封装');
const cd = read('utils/cloud-data.js');
assert(cd.includes("table: 'jdxj_venue_info'"), 'cloud-data 已登记 jdxj_venue_info 表');
assert(cd.includes('async function saveVenueInfo'), 'saveVenueInfo 写入封装存在');
assert(js.includes('CLOUD_DATA.saveVenueInfo'), '后台保存调用云端写入');
assert(js.includes('CLOUD_DATA.venueInfo.list'), '介绍页拉取云端资料');

console.log('\n===== v1.8.55 PASS ' + pass + ' 项 =====');
