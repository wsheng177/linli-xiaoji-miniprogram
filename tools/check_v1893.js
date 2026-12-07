/* v1.8.93 专项校验：① 小区中心筛选行 UI 已删除（JS 逻辑保留）；② 东方壹号院 bt079 补录（真实坐标+2022竣工） */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function chk(c, m) { if (!c) { console.error('FAIL ' + m); process.exitCode = 1; throw new Error(m); } pass++; console.log('OK   ' + m); }
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const communities = read('utils/communities.js');
const C = require(path.join(root, 'utils/communities.js'));
const GEO = require(path.join(root, 'utils/geo.js'));

console.log('--- [1] 版本与换行 ---');
chk(/^1\.8\.9[3-9]$|^1\.8\.[1-9]\d+$/.test(pkg.version), '版本号 >= v1.8.93');
chk(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本一致');
chk(wxml.includes('>v' + pkg.version + '<'), '关于弹层版本一致');
chk((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 保持');
chk((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js CRLF 保持');
chk((communities.match(/\r\n/g) || []).length === 0, 'communities.js 保持 LF');

console.log('--- [2] 筛选行 UI 已删除、逻辑保留 ---');
chk(!wxml.includes('np-hub-filter'), 'WXML 已无 np-hub-filter 筛选行');
chk(!wxml.includes('catchtap="onHubVenueFilter"'), 'WXML 已无筛选绑定');
chk(wxml.indexOf('np-hub-search') < wxml.indexOf('np-hub-sec'), '搜索栏紧接列表标题');
chk(js.includes("venueFilter: 'all', venueFilters:"), 'JS 筛选状态保留（默认 all）');
chk(js.includes('onHubVenueFilter(e)'), 'JS 筛选事件函数保留');
chk(js.includes("const vf = this.data.venueFilter || 'all';"), '列表过滤逻辑保留');

console.log('--- [3] 东方壹号院 bt079 补录 ---');
const east = C.MAP['bt079'];
chk(!!east, 'bt079 已入清单');
chk(east && east.label === '东方壹号院', '名称为东方壹号院');
chk(east && east.area === '东河区 · 青山路', '区域为东河区·青山路');
chk(east && east.kind === '多层+小高层', '建筑类型多层+小高层');
chk(east && east.year === '2022 竣工', '竣工年份 2022（2015 年后）');
chk(east && east.venueType === 'community' && east.typeText === '社区', '归类为社区');
chk(east && east.open === true, '标记为已开通');
chk(east && east.lat === 40.608172 && east.lng === 109.988863, '真实坐标 40.608172,109.988863');
const line = communities.split('\n').filter(l => l.indexOf("id: 'bt079'") >= 0)[0];
chk(!!line && /lat:\s*\d+\.\d+,\s*lng:\s*\d+\.\d+/.test(line), '源文件显式坐标（非派生）');
const q = GEO.coordOf(east);
chk(q.lat === east.lat && q.lng === east.lng, 'coordOf 直接采用真实坐标');

console.log('--- [4] 地理合理性 ---');
const me = { lat: 40.6077, lng: 110.0003 };
const km = GEO.distanceKm(me, q);
chk(km < 3, '东方壹号院距用户 ' + km.toFixed(2) + 'km（近距，坐标未漂移）');
const near = C.LIST.map(c => ({ id: c.id, km: GEO.distanceKm(me, GEO.coordOf(c)) })).sort((a, b) => a.km - b.km)[0].id;
chk(near === 'bt077', '补录后最近小区仍为 bt077（未打乱首页定位）');
chk(C.LIST.length >= 127, '场所总数 >=127（后续只增不减）');
chk(new Set(C.LIST.map(c => c.id)).size === C.LIST.length, '无重复 id');

console.log('\n===== v1.8.93 PASS ' + pass + ' 项 =====');
