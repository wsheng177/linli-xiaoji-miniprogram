/* v1.8.92 专项校验：
   1) bt077 真实大门封面 gate-bt077.jpg 落地并生效
   2) 管理员后台封面（venueIntroSet.image）同步到小区中心列表
   3) 已开通小区地图页（原生 map + markers + 城市切换 + 点击进介绍）完整可用 */
const fs = require('fs');
const path = require('path');
const R = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
let pass = 0, fail = 0;
const chk = (ok, name) => { if (ok) { pass++; } else { fail++; console.log('FAIL', name); } };

const comm = read('utils/communities.js');
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const wxss = read('app.wxss');
const pkg = JSON.parse(read('package.json'));
const img = path.join(R, 'images/gate-bt077.jpg');

/* ---- 1) 真实大门封面 ---- */
chk(/^1\.8\.\d+$/.test(pkg.version), '版本号格式正确：' + pkg.version);
chk(/id: 'bt077'[\s\S]{0,220}img: '\/images\/gate-bt077\.jpg'/.test(comm), 'bt077 显式绑定真实大门封面');
chk(fs.existsSync(img), 'gate-bt077.jpg 图片文件存在');
if (fs.existsSync(img)) {
  const b = fs.readFileSync(img);
  chk(b[0] === 0xFF && b[1] === 0xD8, '大门图为合法 JPEG');
  chk(b.length > 20000 && b.length < 400000, '大门图体积合理（20KB~400KB）');
}
chk(comm.includes("if (c.img) return c.img;"), 'coverOf 尊重显式封面，真实照片不被默认插画覆盖');
chk(comm.includes("lat: 40.606632, lng: 109.999835"), 'bt077 真实坐标未被破坏');

/* ---- 2) 云端封面同步 ---- */
chk(js.includes("((remote[c.id] || {}).image) || custom[c.id] || c.img"), 'communityImageMap 合并云端封面且优先级正确');
chk(js.includes("const remote = (this.data && this.data.venueIntroSet) || {};"), '云端封面取自 venueIntroSet');
chk(/this\.buildCommunityImageMap\(\);\r?\n\s+const id = this\._venueId/.test(js), 'loadVenueIntroSet 成功后刷新列表封面');
chk(js.includes("if (id === 'p-community-hub' && !this._venueIntroFetched) this.loadVenueIntroSet();"), '进小区中心按需拉云端封面');
chk(js.includes("this._venueIntroFetched = true;"), '云端封面拉取置标记防重复');
chk(/this\._venueIntroFetched = false;\r?\n\s+this\.setData\(\{ venueIntroSet:/.test(js), '后台改图后允许重新拉取');
chk(/this\.buildCommunityImageMap\(\);\r?\n\s+this\.toast\('已保存 ✓ 全站介绍页同步生效'\)/.test(js), '管理员保存后立即同步列表封面');

/* ---- 3) 地图页 ---- */
chk(js.includes("openCommunityMap() { this.navTo('p-community-map'); }"), '地图入口方法存在');
chk(js.includes("if (id === 'p-community-map') this.initCommunityMap();"), '进入地图页初始化标注');
chk(js.includes("const list = COMMUNITY_LIST.filter(c => c.open && c.city === city);"), '地图只标注已开通小区');
chk(js.includes("iconPath: '/images/i_addr_pin.png'"), 'marker 使用本地图标');
chk(js.includes("GEO.coordOf(c)"), 'marker 使用真实经纬度');
chk(js.includes("display: 'BYCLICK'"), 'callout 点击显示，避免标注重叠');
chk(js.includes("onMapMarkerTap(e)"), '点击标记处理存在');
chk(js.includes("this.navTo('p-venue-intro', { _venueId: v.id });"), '标记卡片可进小区介绍页');
chk(js.includes("onMapCityChange(e)"), '城市切换存在');
chk(js.includes("mapCityList: cities, mapCityLabel: city"), '地图城市列表数据绑定');
chk(wxml.includes("wx:if=\"{{cur==='p-community-map'}}\""), '地图页 WXML 存在');
chk(wxml.includes('<map class="np-map"'), '地图页使用原生 map 组件');
chk(wxml.includes('markers="{{mapMarkers}}"'), 'map 绑定 markers');
chk(wxml.includes('bindmarkertap="onMapMarkerTap"'), 'map 绑定点击标记事件');
chk(wxml.includes('np-hub-map-entry'), '小区中心地图入口存在');
chk(wxml.includes('catchtap="openCommunityMap"'), '入口点击绑定正确');
chk(wxml.includes('wx:if="{{mapSelVenue}}"'), '标记选中卡片存在');
chk(wxml.includes('catchtap="mapVenueIntro"'), '卡片查看介绍按钮存在');
chk(wxss.includes('v1.8.92 已开通小区地图'), '地图样式注释存在');
chk(wxss.includes('.np-map{width:100%;height:420px'), '地图容器高度明确');
chk(wxss.includes('.np-hub-map-entry{'), '地图入口样式存在');

/* ---- 4) 换行符与结构完整性 ---- */
chk((js.match(/\n/g) || []).length === (js.match(/\r\n/g) || []).length, 'index.js 保持 CRLF');
chk((wxml.match(/\n/g) || []).length === (wxml.match(/\r\n/g) || []).length, 'index.wxml 保持 CRLF');
chk((wxss.match(/\r\n/g) || []).length === 0, 'app.wxss 保持 LF');
chk((comm.match(/\r\n/g) || []).length === 0, 'communities.js 保持 LF');

/* WXML 标签配平（地图页段） */
const mapStart = wxml.indexOf("<scroll-view scroll-y=\"true\" class=\"page active\" wx:if=\"{{cur==='p-community-map'}}\">");
const mapEnd = wxml.indexOf('</scroll-view>', mapStart) + '</scroll-view>'.length;
const seg = wxml.slice(mapStart, mapEnd);
const opens = (seg.match(/<view\b/g) || []).length;
const closes = (seg.match(/<\/view>/g) || []).length;
chk(opens === closes, '地图页 view 标签配平（' + opens + '/' + closes + '）');

console.log('v1.8.92 check:', pass, 'pass,', fail, 'fail');
if (fail) process.exit(1);
