/* v1.8.82 专项校验：定位卡显示最近小区，点击介绍页必须打开同一小区（不再打开当前注册小区） */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let pass = 0;
function assert(c, m) { if (!c) { console.error('FAIL ' + m); process.exitCode = 1; throw new Error(m); } pass++; console.log('OK   ' + m); }
const pkg = JSON.parse(read('package.json'));
const js = read('pages/index/index.js');
const wxml = read('pages/index/index.wxml');
const C = require(path.join(root, 'utils/communities.js'));
const GEO = require(path.join(root, 'utils/geo.js'));

assert(/^1\.8\.\d+$/.test(pkg.version), '版本格式正确：' + pkg.version);
assert(js.includes('版本 v' + pkg.version + '\\n'), 'index.js 版本一致');
assert(wxml.includes('>v' + pkg.version + '<'), '关于弹层版本一致');
assert((wxml.match(/\r\n/g) || []).length === (wxml.match(/\n/g) || []).length, 'index.wxml CRLF 保持');
assert((js.match(/\r\n/g) || []).length === (js.match(/\n/g) || []).length, 'index.js CRLF 保持');

/* 核心修正：定位卡 data-id 指向 hubNearOpen */
assert(wxml.includes('class="np-hub-cur" catchtap="openVenueIntro" data-id="{{hubNearOpen.id || communityId}}"'),
  '定位卡点击传入最近小区 id（无最近小区时回退 communityId）');
assert(!wxml.includes('class="np-hub-cur" catchtap="openVenueIntro" data-id="{{communityId}}"'),
  '旧的「定位卡传 communityId」绑定已移除');
assert(wxml.includes('src="{{hubNearOpen.id ? communityImageMap[hubNearOpen.id] : communityImage}}"'),
  '定位卡封面同步显示最近小区图片');
/* 显示与点击一致性：名字用 hubNearOpen.label，id 用 hubNearOpen.id，同源 */
assert(wxml.includes("{{hubNearOpen ? hubNearOpen.label + ' · 离你最近小区' : communityLabel + ' · 当前定位'}}"),
  '定位卡名称仍来自 hubNearOpen');
const curStart = wxml.indexOf('class="np-hub-cur"');
const curEnd = wxml.indexOf('np-hub-cur-refresh', curStart);
const curBlock = wxml.slice(curStart, curEnd);
assert(curBlock.includes('hubNearOpen.label') && curBlock.includes('hubNearOpen.id ||'), '名称与点击 id 同源（同一张定位卡内）');
/* openVenueIntro 从 dataset.id 取 ID，renderVenueIntro 用 _venueId 渲染 */
assert(js.includes('openVenueIntro(e)') && js.includes('e.currentTarget.dataset.id'), 'openVenueIntro 从 data-id 取值');
assert(js.includes("this.navTo('p-venue-intro', { _venueId: id })"), '介绍页按传入 id 导航');
assert(js.includes("const id = this._venueId || (this.store && this.store.communityId)"), 'renderVenueIntro 优先用 _venueId');
/* 用户所在 GPS 下最近小区确实是院士廷一期，且 id 有效 */
const me = { lat: 40.6077, lng: 110.0003 };
const near = C.LIST.map(c => ({ c, km: GEO.distanceKm(me, GEO.coordOf(c)) })).sort((a, b) => a.km - b.km)[0];
assert(near.c.id === 'bt077' && near.km < 0.3, '院士廷 GPS 最近小区 bt077（' + near.km.toFixed(3) + 'km）');
assert(C.MAP[near.c.id] && C.MAP[near.c.id].label === '富力院士廷一期', '最近小区对象含有效 id 与名称');
console.log('\n===== v1.8.82 PASS ' + pass + ' 项 =====');
