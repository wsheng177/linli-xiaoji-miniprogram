/*
 * 包头市新建 / 新交付住宅小区清单
 * 来源：包头市住房和城乡建设局「商品房预售许可证汇总公示」「建设工程竣工验收备案表汇总公示」
 *      2023 / 2024 / 2025 全年 + 2026 上半年，整理于 2026-12-03。
 * 说明：
 *  1. 官方公示不披露建筑层数，「高层」仅在公开资料明确写明层数/类型时标注，其余标为住宅/小高层。
 *  2. kind / year 为便于理解的描述，不作为交易或权属依据。
 *  3. 原有 5 个演示小区（c001-c005）保留在末尾，demo:true 用于区分。
 *  4. 新增小区只需往 REAL_LIST 里加一项，页面自动出现，无需改 WXML。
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
  { id: 'bt040', label: '黄河龙城·澜湖璞园', area: '稀土高新区 · 滨河新区', kind: '住宅', year: '2023 预售', initial: '湖', open: true }
];

/* 原有演示小区：保留以免破坏已有订单/群聊/后台种子数据引用 */
const DEMO_LIST = [
  { id: 'c001', label: '紫荆苑社区', area: '演示小区', kind: '社区', year: '演示数据', initial: '紫', open: true, demo: true },
  { id: 'c002', label: '融侨锦江社区', area: '演示小区', kind: '社区', year: '演示数据', initial: '融', open: true, demo: true },
  { id: 'c003', label: '江畔名邸社区', area: '演示小区', kind: '社区', year: '演示数据', initial: '江', open: true, demo: true },
  { id: 'c004', label: '和风家园社区', area: '演示小区', kind: '社区', year: '暂未开通', initial: '和', open: false, demo: true },
  { id: 'c005', label: '梧桐语小区', area: '演示小区', kind: '社区', year: '暂未开通', initial: '梧', open: false, demo: true }
];

const LIST = REAL_LIST.concat(DEMO_LIST);
/* v1.8.11：全部小区统一归属内蒙古自治区 · 包头市，供注册页省/市选择真过滤。
   原有 5 个演示小区也归入包头，避免老账号默认小区在新筛选下消失。 */
const REGION = { province: '内蒙古自治区', city: '包头市' };
LIST.forEach(c => { c.province = REGION.province; c.city = REGION.city; });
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
  /* v1.8.19 距当前定位的演示距离：按 id 稳定生成，单位 km；仅本机演示展示 */
  const BASE_DIST = { c001: 0.3, c002: 0.8, c003: 1.5, c004: 2.4, c005: 3.1 };
  const km = BASE_DIST[c.id] || (0.4 + ((n * 17) % 86) / 10);
  c.dist = km.toFixed(1) + 'km';
});
const MAP = {};
LIST.forEach(c => { MAP[c.id] = c; });

module.exports = { LIST, MAP, COVER, REAL_LIST, DEMO_LIST };
