/*
 * 新建 / 新交付住宅小区清单（包头市 + 呼和浩特市）
 * 来源：包头市住房和城乡建设局「商品房预售许可证汇总公示」「建设工程竣工验收备案表汇总公示」
 *      2023 / 2024 / 2025 全年 + 2026 上半年；呼市部分依据房天下 / 百度百科 / 中指研究院 /
 *      内蒙古日报等公开楼盘资料（2015 年后新建 / 交付项目）整理于 2026-12-03。
 * v1.8.20 扩充：包头 2015-2022 年新建 / 交付小区。
 * v1.8.23 变更：新增呼和浩特 2015 年后新建小区 HH_LIST；演示小区（c001-c005）从用户可见
 *      LIST 中移除，仅在 MAP 中保留兼容条目供首页种子 / 群聊 / 后台种子引用，避免已有数据引用崩溃。
 * 说明：
 *  1. 官方公示不披露建筑层数，「高层」仅在公开资料明确写明层数/类型时标注，其余标为住宅/小高层。
 *  2. kind / year 为便于理解的描述，不作为交易或权属依据。
 *  3. 新增小区只需往 REAL_LIST / HH_LIST 里加一项，页面自动出现，无需改 WXML。
 */
const REAL_LIST = [
  /* —— 公开资料确认为高层的项目 —— */
  { id: 'bt001', label: '中冶·德贤华府', area: '九原区 · 新都市区', kind: '高层+小高层', year: '2024 交付', initial: '冶', open: true },
  { id: 'bt002', label: '中国铁建·景晟学府', area: '东河区 · 北梁', kind: '高层+小高层', year: '2025 交付', initial: '铁', open: true },
  { id: 'bt003', label: '保利公园壹号', area: '九原区 · 土默特大街', kind: '高层+洋房', year: '2025 交付', initial: '保', open: true },
  { id: 'bt004', label: '万科城', area: '九原区 · 新都市区', kind: '高层 24-27 层', year: '2024 交付', initial: '万', open: true },
  { id: 'bt005', label: '世茂云锦', area: '昆都仑区 · 昆北', kind: '高层 26-27 层', year: '2024 交付', initial: '世', open: true },
  { id: 'bt006', label: '燕赵锦苑', area: '稀土高新区 · 青工路', kind: '高层 20 层', year: '2024 交付', initial: '燕', open: true },
  { id: 'bt007', label: '梧桐府', area: '青山区', kind: '高层+小高层', year: '2023 交付', initial: '梧', open: true },
  { id: 'bt008', label: '方兴理想家', area: '青山区 · 繁荣道', kind: '高层+小高层', year: '2025 交付', initial: '方', open: true },

  /* —— 近三年新建 / 新交付住宅小区 —— */
  { id: 'bt009', label: '中冶·德贤公馆', area: '九原区 · 青山路', kind: '住宅', year: '2023 交付', initial: '冶', open: true },
  { id: 'bt010', label: '中海·望京府', area: '昆都仑区', kind: '住宅', year: '2023 交付', initial: '中', open: true },
  { id: 'bt011', label: '中海未来之境', area: '昆都仑区 · 昆北', kind: '住宅', year: '2025 入市', initial: '海', open: true },
  { id: 'bt012', label: '云麓华府', area: '昆都仑区 · 昆西', kind: '住宅', year: '2025 交付', initial: '云', open: true },
  { id: 'bt013', label: '龙悦学府', area: '昆都仑区 · 乌兰道', kind: '住宅', year: '2026 在建', initial: '龙', open: true },
  { id: 'bt014', label: '锦尚国际·锦枫华', area: '昆都仑区 · 昆北', kind: '塔板结合', year: '2025 交付', initial: '锦', open: true },
  { id: 'bt015', label: '青松雅苑', area: '昆都仑区 · 民族东路', kind: '住宅', year: '2025 预售', initial: '青', open: true },
  { id: 'bt016', label: '均和金宸府', area: '昆都仑区 · 钢铁大街', kind: '住宅', year: '2025 备案', initial: '均', open: true },
  { id: 'bt017', label: '方兴青云府', area: '青山区 · 建华路', kind: '住宅', year: '2025 新盘', initial: '兴', open: true },
  { id: 'bt018', label: '东方文苑', area: '青山区 · 文化路', kind: '小高层', year: '2025 交付', initial: '东', open: true },
  { id: 'bt019', label: '巷里', area: '青山区 · 幸福路', kind: '商住', year: '2025 交付', initial: '巷', open: true },
  { id: 'bt020', label: '保利天汇', area: '青山区', kind: '住宅', year: '2024 交付', initial: '保', open: true },
  { id: 'bt021', label: '金地风华', area: '青山区 · 建华路', kind: '住宅', year: '2024 交付', initial: '金', open: true },
  { id: 'bt022', label: '正翔国际', area: '青山区 · 金融商务区', kind: '住宅', year: '2023 交付', initial: '正', open: true },
  { id: 'bt023', label: '新锦林花园', area: '九原区 · 新都市区', kind: '住宅', year: '2025 交付', initial: '新', open: true },
  { id: 'bt024', label: '中实紫宸书院', area: '九原区 · 满都拉大街', kind: '住宅', year: '2025 竣工', initial: '书', open: true },
  { id: 'bt025', label: '万科星光天地', area: '九原区 · 贵和道', kind: '商住', year: '2026 备案', initial: '星', open: true },
  { id: 'bt026', label: '远洲·大都汇', area: '九原区 · 九原路', kind: '小高层', year: '2025 交付', initial: '远', open: true },
  { id: 'bt027', label: '都市庭苑', area: '九原区 · 沙河西街', kind: '住宅', year: '2023 交付', initial: '都', open: true },
  { id: 'bt028', label: '横竖南苑', area: '九原区 · 竖二街', kind: '住宅', year: '2025 竣工', initial: '横', open: true },
  { id: 'bt029', label: '景天花园', area: '九原区 · 花园路', kind: '住宅', year: '2024 预售', initial: '景', open: true },
  { id: 'bt030', label: '万科公园五号', area: '九原区', kind: '住宅', year: '2023 交付', initial: '园', open: true },
  { id: 'bt031', label: '家和新居', area: '东河区 · 南圪洞', kind: '9 层住宅', year: '2026 交付', initial: '家', open: true },
  { id: 'bt032', label: '东方天城', area: '东河区', kind: '住宅', year: '2024 交付', initial: '天', open: true },
  { id: 'bt033', label: '恒大翡翠华庭', area: '东河区 · 北梁', kind: '住宅', year: '2025 交付', initial: '翡', open: true },
  { id: 'bt034', label: '中润府', area: '东河区 · 东河村', kind: '住宅', year: '2024 预售', initial: '润', open: true },
  { id: 'bt035', label: '绿地西斯莱公馆', area: '东河区 · 北梁', kind: '住宅', year: '2024 预售', initial: '绿', open: true },
  { id: 'bt036', label: '水岸花都三期', area: '稀土高新区 · 滨河新区', kind: '住宅', year: '2025 新售', initial: '水', open: true },
  { id: 'bt037', label: '日月华庭', area: '稀土高新区 · 和顺道', kind: '住宅', year: '2025 预售', initial: '日', open: true },
  { id: 'bt038', label: '翰林苑', area: '稀土高新区 · 新光东路', kind: '小高层', year: '2025 交付', initial: '翰', open: true },
  { id: 'bt039', label: '滨江学府', area: '稀土高新区 · 同官村', kind: '住宅', year: '2026 备案', initial: '滨', open: true },
  { id: 'bt040', label: '黄河龙城·澜湖璞园', area: '稀土高新区 · 滨河新区', kind: '住宅', year: '2023 预售', initial: '湖', open: true },
  /* —— v1.8.20 扩充：2015-2016 年新建 / 交付（公开楼盘资料） —— */
  { id: 'bt041', label: '中贸府·牡丹园', area: '稀土高新区 · 沼潭东路', kind: '住宅', year: '2015 交付', initial: '贸', open: true },
  { id: 'bt042', label: '三江·尊园', area: '稀土高新区 · 黄河大街', kind: '高层+别墅', year: '2015 交付', initial: '江', open: true },
  { id: 'bt043', label: '丽晶名邸', area: '稀土高新区 · 富强南路', kind: '住宅', year: '2016 交付', initial: '丽', open: true },
  { id: 'bt044', label: '加州郡府·融邦', area: '稀土高新区 · 校园南路', kind: '高层 17-18 层', year: '2015 交付', initial: '加', open: true },
  { id: 'bt045', label: '东亚香堤丽舍', area: '昆都仑区 · 友谊大街', kind: '住宅', year: '2015 交付', initial: '亚', open: true },
  { id: 'bt046', label: '富力城', area: '九原区 · 建华南路', kind: '高层 24 层', year: '2015 开盘', initial: '富', open: true },
  { id: 'bt047', label: '松石国际城', area: '青山区 · 110 国道', kind: '高层+小高层', year: '2016 交付', initial: '松', open: true },
  { id: 'bt048', label: '闽辉禧瑞都·御府', area: '昆都仑区 · 友谊大街', kind: '住宅', year: '2016 交付', initial: '禧', open: true },
  { id: 'bt049', label: '九星尚居', area: '青山区 · 科学路', kind: '小高层', year: '2016 交付', initial: '九', open: true },
  { id: 'bt050', label: '昆河壹号', area: '昆都仑区 · 团结大街', kind: '住宅+公寓', year: '2015 交付', initial: '昆', open: true },
  { id: 'bt051', label: '万郡·大都城', area: '青山区 · 文化路', kind: '钢结构高层', year: '2015 交付', initial: '郡', open: true },
  { id: 'bt052', label: '保利罗兰香谷', area: '东河区 · 南海大道', kind: '高层 14 层', year: '2016 交付', initial: '兰', open: true },
  /* —— 2017-2018 年新建 / 交付 —— */
  { id: 'bt053', label: '中冶世家·华庭', area: '昆都仑区 · 昆河', kind: '住宅', year: '2017 交付', initial: '世', open: true },
  { id: 'bt054', label: '凯能·爱尚里', area: '青山区 · 富强中路', kind: '高层+多层', year: '2018 交付', initial: '凯', open: true },
  { id: 'bt055', label: '富力华庭', area: '昆都仑区 · 民族东路', kind: '高层+叠拼', year: '2017 入市', initial: '庭', open: true },
  { id: 'bt056', label: '绿地·国际花都', area: '九原区 · 新都市区', kind: '高层+叠拼', year: '2017 入市', initial: '绿', open: true },
  { id: 'bt057', label: '恒大帝景', area: '九原区 · 新市政府', kind: '小高层+高层', year: '2017 交付', initial: '帝', open: true },
  { id: 'bt058', label: '翡丽湾', area: '青山区 · 文化路', kind: '住宅', year: '2018 交付', initial: '翡', open: true },
  { id: 'bt059', label: '松石国际城·石榴园', area: '青山区 · 一机北门', kind: '高层+小高层', year: '2018 交付', initial: '榴', open: true },
  /* —— 2019-2022 年新建 / 交付 —— */
  { id: 'bt060', label: '万科中央公园', area: '青山区 · 青山路', kind: '高层+洋房', year: '2020 交付', initial: '央', open: true },
  { id: 'bt061', label: '万科华府里', area: '九原区 · 鲤鱼山北路', kind: '高层', year: '2021 交付', initial: '府', open: true },
  { id: 'bt062', label: '保利溪湖林语', area: '东河区 · 南海大道', kind: '别墅', year: '2021 交付', initial: '溪', open: true },
  { id: 'bt063', label: '富淳家园', area: '昆都仑区 · 团结大街', kind: '高层', year: '2022 交付', initial: '淳', open: true },

  /* —— 2015-2022 补充：安居客小区库标注建造年份的真实项目 —— */
  { id: 'bt064', label: '吾悦桃李郡', area: '昆都仑区 · 甲尔坝', kind: '住宅', year: '2021 建造', initial: '吾', open: true },
  { id: 'bt065', label: '吾悦华府', area: '昆都仑区 · 稀土大街', kind: '住宅', year: '2021 建造', initial: '悦', open: true },
  { id: 'bt066', label: '方兴府', area: '昆都仑区 · 校园路', kind: '住宅', year: '2021 建造', initial: '方', open: true },
  { id: 'bt067', label: '华悦府', area: '昆都仑区 · 青年路', kind: '住宅', year: '2021 建造', initial: '华', open: true },
  { id: 'bt068', label: '包头碧桂园', area: '九原区 · 巴音高勒公园', kind: '住宅', year: '2021 建造', initial: '碧', open: true },
  { id: 'bt069', label: '保利云上', area: '昆都仑区 · 兵工路', kind: '住宅', year: '2020 建造', initial: '云', open: true },
  { id: 'bt070', label: '方兴凤凰台', area: '昆都仑区 · 兵工路西段', kind: '住宅', year: '2020 建造', initial: '凤', open: true },
  { id: 'bt071', label: '禧瑞都·御苑', area: '昆都仑区 · 友谊大街', kind: '住宅', year: '2020 建造', initial: '瑞', open: true },
  { id: 'bt072', label: '馥室成双', area: '昆都仑区 · 白云鄂博路', kind: '商住', year: '2017 建造', initial: '馥', open: true },
  { id: 'bt073', label: '恒大名都', area: '昆都仑区 · 校园路', kind: '住宅', year: '2020 建造', initial: '名', open: true },
  { id: 'bt074', label: '恒大天玺', area: '昆都仑区 · 黄河大街', kind: '住宅', year: '2018 建造', initial: '玺', open: true },
  { id: 'bt075', label: '九合·米兰春天', area: '昆都仑区 · 团结大街', kind: '住宅', year: '2018 建造', initial: '米', open: true },
  { id: 'bt076', label: '钢院学府', area: '昆都仑区 · 学府道', kind: '商住', year: '2022 建造', initial: '钢', open: true },
  /* —— v1.8.24 补充：东河区富力院士廷（分期项目，建造年份不同，按公开资料分期收录） —— */
  { id: 'bt077', label: '富力院士廷一期', area: '东河区 · 西脑包青山路', kind: '高层 20 层', year: '2019 建造', initial: '院', open: true },
  { id: 'bt078', label: '富力院士廷二期', area: '东河区 · 西脑包青山路', kind: '高层 18-20 层', year: '2021 竣工', initial: '院', open: true }
];

/* —— v1.8.23 呼和浩特市：2015 年后新建 / 交付住宅小区（公开楼盘资料整理） ——
   来源：房天下小区库（建筑年代）、百度百科、中指研究院、内蒙古日报交付报道。
   kind / year 仅作展示描述，不作为交易或权属依据。 */
const HH_LIST = [
  /* 新城区 */
  { id: 'hh001', label: '中海·河山原著', area: '新城区 · 毫沁营板块', kind: '高层+小高层', year: '2022 交付', initial: '河', open: true },
  { id: 'hh002', label: '中海·阅江府', area: '新城区 · 毫沁营板块', kind: '高层', year: '2025 交付', initial: '阅', open: true },
  { id: 'hh003', label: '中交·上东国际', area: '新城区 · 火车东站', kind: '住宅+公寓', year: '2018 交付', initial: '交', open: true },
  { id: 'hh004', label: '松江左右城', area: '新城区 · 成吉思汗大街', kind: '高层', year: '2015 竣工', initial: '左', open: true },
  { id: 'hh005', label: '青城碧苑', area: '新城区 · 南店街', kind: '塔板结合', year: '2017 竣工', initial: '青', open: true },
  { id: 'hh006', label: '锦绣园', area: '新城区 · 机场高速北辅路', kind: '小高层+多层', year: '2015 建成', initial: '锦', open: true },
  /* 赛罕区 */
  { id: 'hh007', label: '呼和浩特富力城', area: '赛罕区 · 东二环滨河南路', kind: '高层+板楼', year: '2019 建成', initial: '富', open: true },
  { id: 'hh008', label: '中海·铂悦府', area: '赛罕区 · 展览馆东路', kind: '高层', year: '2022 建成', initial: '铂', open: true },
  { id: 'hh009', label: '恒大华府', area: '赛罕区 · 丰州路', kind: '高层', year: '2016 竣工', initial: '华', open: true },
  { id: 'hh010', label: '永泰城', area: '赛罕区 · 南二环兴安南路', kind: '住宅+公寓', year: '2018 竣工', initial: '永', open: true },
  { id: 'hh011', label: '鹏辉云月湾', area: '赛罕区 · 滨河板块', kind: '高层', year: '2024 交付', initial: '鹏', open: true },
  { id: 'hh012', label: '青年社区', area: '赛罕区 · 金海高架永兴路', kind: '小高层', year: '2025 配售', initial: '青', open: true },
  /* 回民区 */
  { id: 'hh013', label: '慧谷臻园', area: '回民区 · 成吉思汗西街', kind: '高层', year: '2021 竣工', initial: '慧', open: true },
  { id: 'hh014', label: '金地山河四季', area: '回民区 · 车站西街', kind: '住宅', year: '2023 在建', initial: '地', open: true },
  /* 玉泉区 */
  { id: 'hh015', label: '呼和浩特恒大绿洲', area: '玉泉区 · 滨河北路巴彦淖尔南路', kind: '高层', year: '2017 建成', initial: '绿', open: true },
  { id: 'hh016', label: '华美创客公园', area: '玉泉区 · 西二环南二环', kind: '商住', year: '2018 建成', initial: '美', open: true }
];

/* 原有演示小区：v1.8.23 起从用户可见 LIST 移除，仅在 MAP 中保留兼容条目，
   以免破坏首页种子 / 群聊 / 后台种子与老账号的 c001-c005 引用；用户不可见、不可选。 */
const DEMO_LIST = [
  { id: 'c001', label: '紫荆苑社区', area: '演示小区', kind: '社区', year: '演示数据', initial: '紫', open: true, demo: true },
  { id: 'c002', label: '融侨锦江社区', area: '演示小区', kind: '社区', year: '演示数据', initial: '融', open: true, demo: true },
  { id: 'c003', label: '江畔名邸社区', area: '演示小区', kind: '社区', year: '演示数据', initial: '江', open: true, demo: true },
  { id: 'c004', label: '和风家园社区', area: '演示小区', kind: '社区', year: '暂未开通', initial: '和', open: false, demo: true },
  { id: 'c005', label: '梧桐语小区', area: '演示小区', kind: '社区', year: '暂未开通', initial: '梧', open: false, demo: true }
];

/* v1.8.23：用户可见列表只含真实小区（包头 + 呼和浩特），演示小区已从列表移除 */
const LIST = REAL_LIST.concat(HH_LIST);
/* v1.8.11：包头小区归包头市；v1.8.23 呼市小区归呼和浩特市，供注册页省/市选择真过滤。 */
const REGION = { province: '内蒙古自治区', city: '包头市' };
REAL_LIST.forEach(c => { c.province = REGION.province; c.city = '包头市'; });
HH_LIST.forEach(c => { c.province = REGION.province; c.city = '呼和浩特市'; });
DEMO_LIST.forEach(c => { c.province = REGION.province; c.city = '包头市'; });
/* v1.8.21 真实定位：为每个小区派生真实经纬度（所在区真实中心坐标 + 区内稳定偏移），
   供 geo.js 用 Haversine 公式按用户真实 GPS 计算直线距离，取代原写死的演示 dist。 */
const GEO = require('./geo.js');
LIST.forEach(c => {
  const p = GEO.coordOf(c);
  c.lat = p.lat; c.lng = p.lng;
  c.district = GEO.districtOf(c.area) || '九原区';
});
/* v1.8.14 小区封面图：三张白简风插画按物业类型分配默认图。
   群主可在「群聊 → 管理 → 小区封面图」替换为本机图片，覆盖值存本机 store，不改这里。 */
const COVER = {
  highrise: '/images/community-highrise.jpg',
  garden: '/images/community-garden.jpg',
  block: '/images/community-block.jpg'
};
function coverOf(c) {
  if (c.demo) return COVER.block;
  const k = c.kind || '';
  if (/高层|塔板/.test(k)) return COVER.highrise;
  if (/商住|社区/.test(k)) return COVER.block;
  if (/洋房|小高层/.test(k)) return COVER.garden;
  const n = parseInt((c.id || '').replace(/\D/g, ''), 10) || 0;
  return n % 2 === 0 ? COVER.garden : COVER.highrise;
}
LIST.forEach(c => { c.img = coverOf(c); });
/* v1.8.15 小区注册人数：演示基准数（本机展示）+ 本机新注册增量（store.communityRegCounts）。
   演示小区沿用首页既有邻居数；真实小区按 id 稳定生成，保证每次打开数字一致。
   这是本机演示数据，不代表真实平台注册量。 */
const BASE_MEMBERS = { c001: 286, c002: 412, c003: 655, c004: 198, c005: 120 };
LIST.forEach(c => {
  const n = parseInt((c.id || '').replace(/\D/g, ''), 10) || 0;
  c.members = BASE_MEMBERS[c.id] || (60 + (n * 37) % 520);
  /* v1.8.16 在线人数：按注册人数稳定派生，仅本机演示展示 */
  c.online = Math.max(3, Math.round(c.members * (0.03 + (n % 5) * 0.01)));
  /* v1.8.21 距离改为真实计算：无 GPS 时用注册城市中心到小区真实坐标的球面距离作基准，
     有 GPS 后由 index.js 的 refreshHubLocation 用用户真实位置重算并覆盖。 */
  const km = GEO.distanceKm(GEO.centerOfCity(c.city), GEO.coordOf(c));
  c.dist = GEO.fmtDist(km);
});
/* v1.8.23：MAP 索引 = 真实小区 + 演示小区兼容条目（仅供首页/群聊/后台种子与老账号引用，
   演示小区不在 LIST 中，用户看不到、选不到）。 */
const MAP = {};
LIST.forEach(c => { MAP[c.id] = c; });
DEMO_LIST.forEach(c => {
  const d = Object.assign({}, c);
  d.lat = GEO.coordOf(d).lat; d.lng = GEO.coordOf(d).lng;
  d.district = GEO.districtOf(d.area) || '九原区';
  d.img = coverOf(d);
  d.members = BASE_MEMBERS[d.id] || 100;
  d.online = Math.max(3, Math.round(d.members * 0.04));
  d.dist = GEO.fmtDist(GEO.distanceKm(GEO.BAOTOU_CENTER, GEO.coordOf(d)));
  MAP[d.id] = d;
});

/* v1.8.23 ALL_LIST：可见小区 + 演示兼容条目，仅供封面/人数等按 id 建索引时使用，
   保证老账号默认小区 c001-c005 升级后封面与人数不空白；列表展示仍用 LIST。 */
const ALL_LIST = LIST.concat(DEMO_LIST.map(c => MAP[c.id]));
LIST.forEach(c => { if (!Object.prototype.hasOwnProperty.call(c, 'demo')) c.demo = false; });

module.exports = { LIST, ALL_LIST, MAP, COVER, REAL_LIST, HH_LIST, DEMO_LIST };
