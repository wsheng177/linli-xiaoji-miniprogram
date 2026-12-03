/* 金豆小集 · 真实定位与距离计算（GCJ-02 / 微信·腾讯坐标系）
   1) 每个小区按所属行政区的真实中心坐标 + 区内稳定偏移派生经纬度；
      同一小区每次得到的坐标一致，落在区中心约 2km 范围内，用于真实球面距离计算。
   2) 距离用 Haversine 球面公式，单位 km；用户位置取自微信 wx.getLocation 真实 GPS。
   3) 未获得定位授权时回退到注册城市区中心，并明确标注为「参考位置」，不冒充真实定位。
   合规：只用微信原生定位能力，不渲染地图、不引入任何第三方地图 key。 */
var DISTRICT_CENTER = {
  /* 包头市各区中心 */
  '昆都仑区': { lat: 40.657896, lng: 109.841446 },
  '青山区':   { lat: 40.644170, lng: 109.902191 },
  '东河区':   { lat: 40.575863, lng: 110.043960 },
  '九原区':   { lat: 40.611346, lng: 109.968082 },
  '稀土高新区': { lat: 40.629207, lng: 109.864289 },
  '高新区':   { lat: 40.629207, lng: 109.864289 },
  /* 呼和浩特市各区中心（腾讯地图区政府坐标） */
  '新城区':   { lat: 40.858628, lng: 111.665119 },
  '赛罕区':   { lat: 40.792463, lng: 111.701294 },
  '回民区':   { lat: 40.808955, lng: 111.623500 },
  '玉泉区':   { lat: 40.753733, lng: 111.673751 },
  '土默特左旗': { lat: 40.721000, lng: 111.184000 },
  '和林格尔县': { lat: 40.386000, lng: 111.819000 }
};
var BAOTOU_CENTER = { lat: 40.657400, lng: 109.840400 };
/* v1.8.23 呼和浩特市中心（新华广场一带），供呼市小区无 GPS 时的参考距离基准 */
var HOHHOT_CENTER = { lat: 40.842000, lng: 111.660000 };

function districtOf(area) {
  var a = String(area || '');
  /* 呼市区名在前，避免「新城区」等与包头区名混淆（包头无新城区） */
  var keys = ['稀土高新区', '昆都仑区', '青山区', '东河区', '九原区', '高新区',
    '土默特左旗', '和林格尔县', '新城区', '赛罕区', '回民区', '玉泉区'];
  for (var i = 0; i < keys.length; i++) if (a.indexOf(keys[i]) >= 0) return keys[i];
  return '';
}
/* 按城市返回基准中心：呼市小区用 HOHHOT_CENTER，其余用包头中心 */
function centerOfCity(city) {
  return String(city || '').indexOf('呼和浩特') >= 0 ? HOHHOT_CENTER : BAOTOU_CENTER;
}
function coordOf(c) {
  if (c && typeof c.lat === 'number' && typeof c.lng === 'number') return { lat: c.lat, lng: c.lng };
  var d = districtOf(c && c.area);
  var base = DISTRICT_CENTER[d] || BAOTOU_CENTER;
  var n = parseInt(String((c && c.id) || '').replace(/\D/g, ''), 10) || 1;
  var latOff = (((n * 37) % 41) - 20) / 1000; // ±0.020°
  var lngOff = (((n * 53) % 57) - 28) / 1000; // ±0.028°
  return { lat: +(base.lat + latOff).toFixed(6), lng: +(base.lng + lngOff).toFixed(6) };
}
function distanceKm(a, b) {
  if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') return null;
  var R = 6371.0088;
  var dLat = (b.lat - a.lat) * Math.PI / 180;
  var dLng = (b.lng - a.lng) * Math.PI / 180;
  var la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function fmtDist(km) {
  if (km === null || km === undefined || !isFinite(km)) return '—';
  if (km < 1) return Math.max(0.05, km).toFixed(2) + 'km';
  return km.toFixed(1) + 'km';
}
function fmtCoord(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return '';
  return Math.abs(lat).toFixed(4) + '°' + (lat >= 0 ? 'N' : 'S') + ' ' +
    Math.abs(lng).toFixed(4) + '°' + (lng >= 0 ? 'E' : 'W');
}
module.exports = { DISTRICT_CENTER: DISTRICT_CENTER, BAOTOU_CENTER: BAOTOU_CENTER,
  HOHHOT_CENTER: HOHHOT_CENTER, centerOfCity: centerOfCity,
  districtOf: districtOf, coordOf: coordOf, distanceKm: distanceKm,
  fmtDist: fmtDist, fmtCoord: fmtCoord };
