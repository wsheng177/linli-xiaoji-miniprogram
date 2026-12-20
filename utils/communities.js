/*
 * 新建 / 新交付住宅小区 + 高校校园清单（包头市 + 呼和浩特市）
 * 小区来源：包头市住房和城乡建设局「商品房预售许可证汇总公示」「建设工程竣工验收备案表汇总公示」
 *      2023 / 2024 / 2025 全年 + 2026 上半年；呼市部分依据房天下 / 百度百科 / 中指研究院 /
 *      内蒙古日报等公开楼盘资料（2015 年后新建 / 交付项目）整理于 2026-12-03。
 * 校园来源：内蒙古自治区教育厅《内蒙古自治区高校名单》（2024-09-01）、包头市人民政府
 *      「驻包八所高校」报道、各高校官网招生章程与阳光高考院校库，整理于 2026-12-04。
 * v1.8.20 扩充：包头 2015-2022 年新建 / 交付小区。
 * v1.8.94 批量补录：包头 +23、呼市 +22 条 2015 年后竣工小区，坐标全部取腾讯地图真实 POI。
 * v1.8.25 变更：旧示例小区及其兼容索引已删除，种子 / 群聊 / 后台示例与默认小区
 *      统一改用本清单中的真实小区；不再保留任何旧示例数据。
 * v1.8.48 变更：新增包头 / 呼市真实高校校园，社区与校园共用同一 LIST / MAP 与注册、筛选、
 *      群聊、申请流程；用 venueType='community'|'campus' 做轻区分展示，不做数据隔离。
 * 说明：
 *  1. 官方公示不披露建筑层数，「高层」仅在公开资料明确写明层数/类型时标注，其余标为住宅/小高层。
 *  2. kind / year 为便于理解的描述，不作为交易或权属依据。校园的 kind 为办学层次，year 为公办/民办。
 *  3. 新增小区只需往 REAL_LIST / HH_LIST 里加一项，新增校园往 BT_CAMPUS_LIST / HH_CAMPUS_LIST
 *     里加一项，页面自动出现，无需改 WXML。
 */
const REAL_LIST = [
  /* —— 公开资料确认为高层的项目 —— */
  { id: 'bt001', label: '中冶·德贤华府', area: '九原区 · 新都市区', kind: '高层+小高层', year: '2024 交付', initial: '冶', open: true, lat: 40.635966, lng: 109.968545 },
  { id: 'bt002', label: '中国铁建·景晟学府', area: '东河区 · 北梁', kind: '高层+小高层', year: '2025 交付', initial: '铁', open: true, lat: 40.598916, lng: 109.995858 },
  { id: 'bt003', label: '保利公园壹号', area: '九原区 · 土默特大街', kind: '高层+洋房', year: '2025 交付', initial: '保', open: true, lat: 40.60893, lng: 109.955483 },
  { id: 'bt004', label: '万科城', area: '九原区 · 新都市区', kind: '高层 24-27 层', year: '2024 交付', initial: '万', open: true, lat: 40.631851, lng: 109.966536 },
  { id: 'bt005', label: '世茂云锦', area: '昆都仑区 · 昆北', kind: '高层 26-27 层', year: '2024 交付', initial: '世', open: true, lat: 40.698965, lng: 109.841174 },
  { id: 'bt006', label: '燕赵锦苑', area: '稀土高新区 · 青工路', kind: '高层 20 层', year: '2024 交付', initial: '燕', open: true, lat: 40.639861, lng: 109.870954 },
  { id: 'bt007', label: '梧桐府', area: '青山区', kind: '高层+小高层', year: '2023 交付', initial: '梧', open: true, lat: 40.677812, lng: 109.87554 },
  { id: 'bt008', label: '方兴理想家', area: '青山区 · 繁荣道', kind: '高层+小高层', year: '2025 交付', initial: '方', open: true, lat: 40.672457, lng: 109.863011 },

  /* —— 近三年新建 / 新交付住宅小区 —— */
  { id: 'bt009', label: '中冶·德贤公馆', area: '九原区 · 青山路', kind: '住宅', year: '2023 交付', initial: '冶', open: true, lat: 40.630633, lng: 109.963009 },
  { id: 'bt010', label: '中海·望京府', area: '昆都仑区', kind: '住宅', year: '2023 交付', initial: '中', open: true, lat: 40.681428, lng: 109.835076 },
  { id: 'bt011', label: '中海未来之境', area: '昆都仑区 · 昆北', kind: '住宅', year: '2025 入市', initial: '海', open: true, lat: 40.692542, lng: 109.84979 },
  { id: 'bt012', label: '云麓华府', area: '昆都仑区 · 昆西', kind: '住宅', year: '2025 交付', initial: '云', open: true, lat: 40.614998, lng: 109.803848 },
  { id: 'bt013', label: '龙悦学府', area: '昆都仑区 · 乌兰道', kind: '住宅', year: '2026 在建', initial: '龙', open: true, lat: 40.658618, lng: 109.848325 },
  { id: 'bt014', label: '锦尚国际·锦枫华', area: '昆都仑区 · 昆北', kind: '塔板结合', year: '2025 交付', initial: '锦', open: true, lat: 40.686782, lng: 109.853269 },
  { id: 'bt015', label: '青松雅苑', area: '昆都仑区 · 民族东路', kind: '住宅', year: '2025 预售', initial: '青', open: true, lat: 40.669516, lng: 109.846093 },
  { id: 'bt016', label: '均和金宸府', area: '昆都仑区 · 钢铁大街', kind: '住宅', year: '2025 备案', initial: '均', open: true, lat: 40.658074, lng: 109.825613 },
  { id: 'bt017', label: '方兴青云府', area: '青山区 · 建华路', kind: '住宅', year: '2025 新盘', initial: '兴', open: true, lat: 40.649312, lng: 109.955952 },
  { id: 'bt018', label: '东方文苑', area: '青山区 · 文化路', kind: '小高层', year: '2025 交付', initial: '东', open: true, lat: 40.662191, lng: 109.883961 },
  { id: 'bt019', label: '巷里', area: '青山区 · 幸福路', kind: '商住', year: '2025 交付', initial: '巷', open: true, lat: 40.670675, lng: 109.883723 },
  { id: 'bt020', label: '保利天汇', area: '青山区', kind: '住宅', year: '2024 交付', initial: '保', open: true, lat: 40.648456, lng: 109.90368 },
  { id: 'bt021', label: '金地风华', area: '青山区 · 建华路', kind: '住宅', year: '2024 交付', initial: '金', open: true, lat: 40.633895, lng: 109.941029 },
  { id: 'bt022', label: '正翔国际', area: '青山区 · 金融商务区', kind: '住宅', year: '2023 交付', initial: '正', open: true, lat: 40.658582, lng: 109.861935 },
  { id: 'bt023', label: '新锦林花园', area: '九原区 · 新都市区', kind: '住宅', year: '2025 交付', initial: '新', open: true, lat: 40.6806, lng: 109.865089 },
  { id: 'bt024', label: '中实紫宸书院', area: '九原区 · 满都拉大街', kind: '住宅', year: '2025 竣工', initial: '书', open: true, lat: 40.641002, lng: 109.961486 },
  { id: 'bt025', label: '万科星光天地', area: '九原区 · 贵和道', kind: '商住', year: '2026 备案', initial: '星', open: true, lat: 40.621482, lng: 109.936986 },
  { id: 'bt026', label: '远洲·大都汇', area: '九原区 · 九原路', kind: '小高层', year: '2025 交付', initial: '远', open: true, lat: 40.618162, lng: 109.961888 },
  { id: 'bt027', label: '都市庭苑', area: '九原区 · 沙河西街', kind: '住宅', year: '2023 交付', initial: '都', open: true, lat: 40.617002, lng: 109.933333 },
  { id: 'bt028', label: '横竖南苑', area: '九原区 · 竖二街', kind: '住宅', year: '2025 竣工', initial: '横', open: true, lat: 40.600712, lng: 109.958183 },
  { id: 'bt029', label: '景天花园', area: '九原区 · 花园路', kind: '住宅', year: '2024 预售', initial: '景', open: true, lat: 40.597204, lng: 109.974795 },
  { id: 'bt030', label: '万科公园五号', area: '九原区', kind: '住宅', year: '2023 交付', initial: '园', open: true, lat: 40.644331, lng: 109.93915 },
  { id: 'bt031', label: '家和新居', area: '东河区 · 南圪洞', kind: '9 层住宅', year: '2026 交付', initial: '家', open: true, lat: 40.590307, lng: 110.036316 },
  { id: 'bt032', label: '东方天城', area: '东河区', kind: '住宅', year: '2024 交付', initial: '天', open: true, lat: 40.575158, lng: 110.058202 },
  { id: 'bt033', label: '恒大翡翠华庭', area: '东河区 · 北梁', kind: '住宅', year: '2025 交付', initial: '翡', open: true, lat: 40.584359, lng: 109.999871 },
  { id: 'bt034', label: '中润府', area: '东河区 · 东河村', kind: '住宅', year: '2024 预售', initial: '润', open: true, lat: 40.586702, lng: 110.061323 },
  { id: 'bt035', label: '绿地西斯莱公馆', area: '东河区 · 北梁', kind: '住宅', year: '2024 预售', initial: '绿', open: true, lat: 40.606483, lng: 110.025679 },
  { id: 'bt036', label: '水岸花都三期', area: '稀土高新区 · 滨河新区', kind: '住宅', year: '2025 新售', initial: '水', open: true, lat: 40.580786, lng: 109.923477 },
  { id: 'bt037', label: '日月华庭', area: '稀土高新区 · 和顺道', kind: '住宅', year: '2025 预售', initial: '日', open: true, lat: 40.642551, lng: 109.849706 },
  { id: 'bt038', label: '翰林苑', area: '稀土高新区 · 新光东路', kind: '小高层', year: '2025 交付', initial: '翰', open: true, lat: 40.639751, lng: 109.840673 },
  { id: 'bt039', label: '滨江学府', area: '稀土高新区 · 同官村', kind: '住宅', year: '2026 备案', initial: '滨', open: true, lat: 40.556343, lng: 109.991102 },
  { id: 'bt040', label: '黄河龙城·澜湖璞园', area: '稀土高新区 · 滨河新区', kind: '住宅', year: '2023 预售', initial: '湖', open: true, lat: 40.540609, lng: 109.856815 },
  /* —— v1.8.20 扩充：2015-2016 年新建 / 交付（公开楼盘资料） —— */
  { id: 'bt041', label: '中贸府·牡丹园', area: '稀土高新区 · 沼潭东路', kind: '住宅', year: '2015 交付', initial: '贸', open: true, lat: 40.621368, lng: 109.8454 },
  { id: 'bt042', label: '三江·尊园', area: '稀土高新区 · 黄河大街', kind: '高层+别墅', year: '2015 交付', initial: '江', open: true, lat: 40.624783, lng: 109.846373 },
  { id: 'bt043', label: '丽晶名邸', area: '稀土高新区 · 富强南路', kind: '住宅', year: '2016 交付', initial: '丽', open: true, lat: 40.608038, lng: 109.852497 },
  { id: 'bt044', label: '加州郡府·融邦', area: '稀土高新区 · 校园南路', kind: '高层 17-18 层', year: '2015 交付', initial: '加', open: true, lat: 40.614879, lng: 109.856019 },
  { id: 'bt045', label: '东亚香堤丽舍', area: '昆都仑区 · 友谊大街', kind: '住宅', year: '2015 交付', initial: '亚', open: true, lat: 40.651652, lng: 109.794809 },
  { id: 'bt046', label: '富力城', area: '九原区 · 建华南路', kind: '高层 24 层', year: '2015 开盘', initial: '富', open: true, lat: 40.618762, lng: 109.929086 },
  { id: 'bt047', label: '松石国际城', area: '青山区 · 110 国道', kind: '高层+小高层', year: '2016 交付', initial: '松', open: true, lat: 40.672124, lng: 109.928407 },
  { id: 'bt048', label: '闽辉禧瑞都·御府', area: '昆都仑区 · 友谊大街', kind: '住宅', year: '2016 交付', initial: '禧', open: true, lat: 40.639215, lng: 109.801649 },
  { id: 'bt049', label: '九星尚居', area: '青山区 · 科学路', kind: '小高层', year: '2016 交付', initial: '九', open: true, lat: 40.666968, lng: 109.868733 },
  { id: 'bt050', label: '昆河壹号', area: '昆都仑区 · 团结大街', kind: '住宅+公寓', year: '2015 交付', initial: '昆', open: true, lat: 40.671076, lng: 109.796323 },
  { id: 'bt051', label: '万郡·大都城', area: '青山区 · 文化路', kind: '钢结构高层', year: '2015 交付', initial: '郡', open: true, lat: 40.644759, lng: 109.920243 },
  { id: 'bt052', label: '保利罗兰香谷', area: '东河区 · 南海大道', kind: '高层 14 层', year: '2016 交付', initial: '兰', open: true, lat: 40.542602, lng: 109.990868 },
  /* —— 2017-2018 年新建 / 交付 —— */
  { id: 'bt053', label: '中冶世家·华庭', area: '昆都仑区 · 昆河', kind: '住宅', year: '2017 交付', initial: '世', open: true, lat: 40.619747, lng: 109.815979 },
  { id: 'bt054', label: '凯能·爱尚里', area: '青山区 · 富强中路', kind: '高层+多层', year: '2018 交付', initial: '凯', open: true, lat: 40.650116, lng: 109.857086 },
  { id: 'bt055', label: '富力华庭', area: '昆都仑区 · 民族东路', kind: '高层+叠拼', year: '2017 入市', initial: '庭', open: true, lat: 40.690905, lng: 109.849687 },
  { id: 'bt056', label: '绿地·国际花都', area: '九原区 · 新都市区', kind: '高层+叠拼', year: '2017 入市', initial: '绿', open: true, lat: 40.604505, lng: 109.951169 },
  { id: 'bt057', label: '恒大帝景', area: '九原区 · 新市政府', kind: '小高层+高层', year: '2017 交付', initial: '帝', open: true, lat: 40.615782, lng: 109.971467 },
  { id: 'bt058', label: '翡丽湾', area: '青山区 · 文化路', kind: '住宅', year: '2018 交付', initial: '翡', open: true, lat: 40.64978, lng: 109.921534 },
  { id: 'bt059', label: '松石国际城·石榴园', area: '青山区 · 一机北门', kind: '高层+小高层', year: '2018 交付', initial: '榴', open: true, lat: 40.673634, lng: 109.931736 },
  /* —— 2019-2022 年新建 / 交付 —— */
  { id: 'bt060', label: '万科中央公园', area: '青山区 · 青山路', kind: '高层+洋房', year: '2020 交付', initial: '央', open: true, lat: 40.646776, lng: 109.948869 },
  { id: 'bt061', label: '万科华府里', area: '九原区 · 鲤鱼山北路', kind: '高层', year: '2021 交付', initial: '府', open: true, lat: 40.648453, lng: 109.947158 },
  { id: 'bt062', label: '保利溪湖林语', area: '东河区 · 南海大道', kind: '别墅', year: '2021 交付', initial: '溪', open: true, lat: 40.545749, lng: 110.005245 },
  { id: 'bt063', label: '富淳家园', area: '昆都仑区 · 团结大街', kind: '高层', year: '2022 交付', initial: '淳', open: true, lat: 40.672736, lng: 109.799454 },

  /* —— 2015-2022 补充：安居客小区库标注建造年份的真实项目 —— */
  { id: 'bt064', label: '吾悦桃李郡', area: '昆都仑区 · 甲尔坝', kind: '住宅', year: '2021 建造', initial: '吾', open: true, lat: 40.694224, lng: 109.855338 },
  { id: 'bt065', label: '吾悦华府', area: '昆都仑区 · 稀土大街', kind: '住宅', year: '2021 建造', initial: '悦', open: true, lat: 40.616961, lng: 109.820621 },
  { id: 'bt066', label: '方兴府', area: '昆都仑区 · 校园路', kind: '住宅', year: '2021 建造', initial: '方', open: true, lat: 40.621714, lng: 109.841668 },
  { id: 'bt067', label: '华悦府', area: '昆都仑区 · 青年路', kind: '住宅', year: '2021 建造', initial: '华', open: true, lat: 40.662397, lng: 109.842017 },
  { id: 'bt068', label: '包头碧桂园', area: '九原区 · 巴音高勒公园', kind: '住宅', year: '2021 建造', initial: '碧', open: true, lat: 40.721656, lng: 109.838704 },
  { id: 'bt069', label: '保利云上', area: '昆都仑区 · 兵工路', kind: '住宅', year: '2020 建造', initial: '云', open: true, lat: 40.692771, lng: 109.861023 },
  { id: 'bt070', label: '方兴凤凰台', area: '昆都仑区 · 兵工路西段', kind: '住宅', year: '2020 建造', initial: '凤', open: true, lat: 40.694772, lng: 109.827633 },
  { id: 'bt071', label: '禧瑞都·御苑', area: '昆都仑区 · 友谊大街', kind: '住宅', year: '2020 建造', initial: '瑞', open: true, lat: 40.641044, lng: 109.803137 },
  { id: 'bt072', label: '馥室成双', area: '昆都仑区 · 白云鄂博路', kind: '商住', year: '2017 建造', initial: '馥', open: true, lat: 40.633413, lng: 109.805776 },
  { id: 'bt073', label: '恒大名都', area: '昆都仑区 · 校园路', kind: '住宅', year: '2020 建造', initial: '名', open: true, lat: 40.625775, lng: 109.811888 },
  { id: 'bt074', label: '恒大天玺', area: '昆都仑区 · 黄河大街', kind: '住宅', year: '2018 建造', initial: '玺', open: true, lat: 40.628244, lng: 109.811418 },
  { id: 'bt075', label: '九合·米兰春天', area: '昆都仑区 · 团结大街', kind: '住宅', year: '2018 建造', initial: '米', open: true, lat: 40.678079, lng: 109.797333 },
  { id: 'bt076', label: '钢院学府', area: '昆都仑区 · 学府道', kind: '商住', year: '2022 建造', initial: '钢', open: true, lat: 40.6631, lng: 109.825269 },
  /* —— v1.8.24 补充：东河区富力院士廷（分期项目，建造年份不同，按公开资料分期收录） —— */
  { id: 'bt077', label: '富力院士廷一期', area: '东河区 · 西脑包青山路', kind: '高层 20 层', year: '2019 建造', initial: '院', open: true, lat: 40.606632, lng: 109.999835, img: '/images/gate-bt077.jpg' },
  { id: 'bt078', label: '富力院士廷二期', area: '东河区 · 西脑包青山路', kind: '高层 18-20 层', year: '2021 竣工', initial: '院', open: true, lat: 40.604311, lng: 110.004965, img: '/images/gate-bt078.jpg' },
  /* v1.8.93 补录：腾讯地图 POI 16371173095248412633；竣工年份取安居客/58同城/贝壳一致口径 2022 */
  { id: 'bt079', label: '东方壹号院', area: '东河区 · 青山路', kind: '多层+小高层', year: '2022 竣工', initial: '东', open: true, lat: 40.608172, lng: 109.988863, img: '/images/gate-bt079.jpg' },
  /* v1.8.94 批量补录：房产平台公开资料确认 2015 年后竣工，坐标取腾讯地图 POI */
  { id: 'bt080', label: '吾悦和府', area: '东河区 · 青山路吾悦广场南侧', kind: '住宅', year: '2021 竣工', initial: '悦', open: true, lat: 40.596799, lng: 110.009313, img: '/images/gate-bt080.jpg' },
  { id: 'bt081', label: '恒大珺庭', area: '青山区', kind: '住宅', year: '2024 竣工', initial: '庭', open: true, lat: 40.576998, lng: 109.929194 },
  { id: 'bt082', label: '碧桂园凤凰天域', area: '九原区 · 世纪大道', kind: '住宅', year: '2022 竣工', initial: '碧', open: true, lat: 40.642971, lng: 109.958253 },
  { id: 'bt083', label: '富力熙悦居', area: '青山区', kind: '住宅', year: '2022 竣工', initial: '熙', open: true, lat: 40.702128, lng: 109.864664 },
  { id: 'bt084', label: '青山枫景', area: '青山区', kind: '住宅', year: '2022 竣工', initial: '枫', open: true, lat: 40.658767, lng: 109.945711 },
  { id: 'bt085', label: '松石·御景江山', area: '青山区', kind: '住宅', year: '2022 竣工', initial: '御', open: true, lat: 40.669727, lng: 109.930779 },
  { id: 'bt086', label: '壹品府', area: '东河区', kind: '住宅', year: '2022 竣工', initial: '品', open: true, lat: 40.57609, lng: 110.040202 },
  { id: 'bt087', label: '万科翡翠都会', area: '九原区', kind: '住宅', year: '2022 竣工', initial: '翡', open: true, lat: 40.619638, lng: 109.935234 },
  { id: 'bt088', label: '九原河景', area: '九原区', kind: '住宅', year: '2022 竣工', initial: '河', open: true, lat: 40.587365, lng: 109.981211 },
  { id: 'bt089', label: '中梁·首府壹号院', area: '稀土高新区 · 阿拉坦汗大街', kind: '住宅', year: '2020 竣工', initial: '梁', open: true, lat: 40.607494, lng: 109.862089 },
  { id: 'bt090', label: '伊泰·华府荟', area: '稀土高新区 · 文昌路', kind: '住宅', year: '2020 竣工', initial: '伊', open: true, lat: 40.569605, lng: 109.937683 },
  { id: 'bt091', label: '中环悦府', area: '青山区 · 少先路', kind: '住宅', year: '2020 竣工', initial: '环', open: true, lat: 40.649347, lng: 109.880195 },
  { id: 'bt092', label: '恒大未来城', area: '九原区 · 文明北路', kind: '住宅', year: '2021 竣工', initial: '未', open: true, lat: 40.617852, lng: 109.973722 },
  { id: 'bt093', label: '方兴·麓城壹号', area: '东河区 · 转龙藏大街', kind: '住宅', year: '2021 竣工', initial: '麓', open: true, lat: 40.590368, lng: 110.051481 },
  { id: 'bt094', label: '中海·河山郡', area: '九原区 · 青山路', kind: '住宅', year: '2020 竣工', initial: '郡', open: true, lat: 40.636455, lng: 109.958306 },
  { id: 'bt095', label: '景晟开元', area: '九原区 · 青山路', kind: '住宅', year: '2020 竣工', initial: '晟', open: true, lat: 40.632274, lng: 109.957014 },
  { id: 'bt096', label: '方兴·卫仕府', area: '九原区 · 泉丰路', kind: '住宅', year: '2019 竣工', initial: '仕', open: true, lat: 40.584161, lng: 109.929904 },
  { id: 'bt097', label: '中城·国际城', area: '九原区 · 包固公路', kind: '住宅', year: '2020 竣工', initial: '际', open: true, lat: 40.650027, lng: 110.030048 },
  { id: 'bt098', label: '富悦城', area: '东河区 · 巴彦塔拉大街', kind: '住宅', year: '2020 竣工', initial: '悦', open: true, lat: 40.56918, lng: 110.054435 },
  { id: 'bt099', label: '恒大学府', area: '青山区', kind: '住宅', year: '2024 竣工', initial: '学', open: true, lat: 40.70187, lng: 109.869514 },
  { id: 'bt100', label: '锦尚国际·锦天下', area: '昆都仑区', kind: '住宅', year: '2023 竣工', initial: '锦', open: true, lat: 40.689414, lng: 109.856527 },
  { id: 'bt101', label: '美室无双', area: '稀土高新区', kind: '住宅', year: '2023 竣工', initial: '美', open: true, lat: 40.607778, lng: 109.854478 },
  { id: 'bt102', label: '维多利摩尔城', area: '东河区 · 巴彦塔拉大街', kind: '商住', year: '2021 竣工', initial: '摩', open: true, lat: 40.575944, lng: 110.030242 }
];

/* —— v1.8.23 呼和浩特市：2015 年后新建 / 交付住宅小区（公开楼盘资料整理） ——
   来源：房天下小区库（建筑年代）、百度百科、中指研究院、内蒙古日报交付报道。
   kind / year 仅作展示描述，不作为交易或权属依据。 */
const HH_LIST = [
  /* 新城区 */
  { id: 'hh001', label: '中海·河山原著', area: '新城区 · 毫沁营板块', kind: '高层+小高层', year: '2022 交付', initial: '河', open: true, lat: 40.869541, lng: 111.715069 },
  { id: 'hh002', label: '中海·阅江府', area: '新城区 · 毫沁营板块', kind: '高层', year: '2025 交付', initial: '阅', open: true, lat: 40.877249, lng: 111.734391 },
  { id: 'hh003', label: '中交·上东国际', area: '新城区 · 火车东站', kind: '住宅+公寓', year: '2018 交付', initial: '交', open: true, lat: 40.857422, lng: 111.773214 },
  { id: 'hh004', label: '松江左右城', area: '新城区 · 成吉思汗大街', kind: '高层', year: '2015 竣工', initial: '左', open: true, lat: 40.859533, lng: 111.660819 },
  { id: 'hh005', label: '青城碧苑', area: '新城区 · 南店街', kind: '塔板结合', year: '2017 竣工', initial: '青', open: true, lat: 40.862551, lng: 111.777211 },
  { id: 'hh006', label: '锦绣园', area: '新城区 · 机场高速北辅路', kind: '小高层+多层', year: '2015 建成', initial: '锦', open: true, lat: 40.854317, lng: 111.79025 },
  /* 赛罕区 */
  { id: 'hh007', label: '呼和浩特富力城', area: '赛罕区 · 东二环滨河南路', kind: '高层+板楼', year: '2019 建成', initial: '富', open: true, lat: 40.784228, lng: 111.755346 },
  { id: 'hh008', label: '中海·铂悦府', area: '赛罕区 · 展览馆东路', kind: '高层', year: '2022 建成', initial: '铂', open: true, lat: 40.798947, lng: 111.73532 },
  { id: 'hh009', label: '恒大华府', area: '赛罕区 · 丰州路', kind: '高层', year: '2016 竣工', initial: '华', open: true, lat: 40.788729, lng: 111.732696 },
  { id: 'hh010', label: '永泰城', area: '赛罕区 · 南二环兴安南路', kind: '住宅+公寓', year: '2018 竣工', initial: '永', open: true, lat: 40.789857, lng: 111.714135 },
  { id: 'hh011', label: '鹏辉云月湾', area: '赛罕区 · 滨河板块', kind: '高层', year: '2024 交付', initial: '鹏', open: true, lat: 40.780545, lng: 111.727179 },
  { id: 'hh012', label: '青年社区', area: '赛罕区 · 金海高架永兴路', kind: '小高层', year: '2025 配售', initial: '青', open: true, lat: 40.868332, lng: 111.813556 },
  /* 回民区 */
  { id: 'hh013', label: '慧谷臻园', area: '回民区 · 成吉思汗西街', kind: '高层', year: '2021 竣工', initial: '慧', open: true, lat: 40.842226, lng: 111.617728 },
  { id: 'hh014', label: '金地山河四季', area: '回民区 · 车站西街', kind: '住宅', year: '2023 在建', initial: '地', open: true, lat: 40.80454, lng: 111.56928 },
  /* 玉泉区 */
  { id: 'hh015', label: '呼和浩特恒大绿洲', area: '玉泉区 · 滨河北路巴彦淖尔南路', kind: '高层', year: '2017 建成', initial: '绿', open: true, lat: 40.765334, lng: 111.643079 },
  { id: 'hh016', label: '华美创客公园', area: '玉泉区 · 西二环南二环', kind: '商住', year: '2018 建成', initial: '美', open: true, lat: 40.768274, lng: 111.593413 },
  /* v1.8.94 批量补录：呼市各区 2015 年后竣工，坐标取腾讯地图 POI */
  { id: 'hh017', label: '华润置地·润府', area: '新城区', kind: '住宅', year: '2022 竣工', initial: '润', open: true, lat: 40.880246, lng: 111.732776 },
  { id: 'hh018', label: '华润置地紫云府', area: '新城区', kind: '住宅', year: '2023 竣工', initial: '紫', open: true, lat: 40.879138, lng: 111.71573 },
  { id: 'hh019', label: '中海·河山大观', area: '新城区', kind: '住宅', year: '2023 竣工', initial: '观', open: true, lat: 40.87419, lng: 111.724769 },
  { id: 'hh020', label: '泽信云筑', area: '新城区', kind: '住宅', year: '2023 竣工', initial: '泽', open: true, lat: 40.875336, lng: 111.735336 },
  { id: 'hh021', label: '碧桂园·星作', area: '新城区', kind: '住宅', year: '2023 竣工', initial: '星', open: true, lat: 40.87753, lng: 111.712265 },
  { id: 'hh022', label: '万星城', area: '新城区', kind: '住宅', year: '2023 竣工', initial: '万', open: true, lat: 40.87124, lng: 111.675492 },
  { id: 'hh023', label: '巨华·紫光园', area: '新城区', kind: '住宅', year: '2022 竣工', initial: '巨', open: true, lat: 40.850504, lng: 111.728672 },
  { id: 'hh024', label: '万锦揽月', area: '赛罕区', kind: '住宅', year: '2023 竣工', initial: '揽', open: true, lat: 40.784751, lng: 111.74888 },
  { id: 'hh025', label: '中实·玺樾府', area: '赛罕区', kind: '住宅', year: '2022 竣工', initial: '玺', open: true, lat: 40.791955, lng: 111.767006 },
  { id: 'hh026', label: '中海臻如府', area: '赛罕区', kind: '住宅', year: '2023 竣工', initial: '臻', open: true, lat: 40.816982, lng: 111.779231 },
  { id: 'hh027', label: '融创瀚海壹号', area: '赛罕区', kind: '住宅', year: '2022 竣工', initial: '瀚', open: true, lat: 40.79495, lng: 111.789115 },
  { id: 'hh028', label: '华润置地中央公园', area: '赛罕区', kind: '住宅', year: '2024 竣工', initial: '央', open: true, lat: 40.791044, lng: 111.718964 },
  { id: 'hh029', label: '金地峯启未来', area: '赛罕区', kind: '住宅', year: '2023 竣工', initial: '峯', open: true, lat: 40.790875, lng: 111.754697 },
  { id: 'hh030', label: '中实·春天里', area: '赛罕区', kind: '住宅', year: '2024 竣工', initial: '春', open: true, lat: 40.80626, lng: 111.782726 },
  { id: 'hh031', label: '城中九著', area: '回民区', kind: '住宅', year: '2023 竣工', initial: '城', open: true, lat: 40.83014, lng: 111.604467 },
  { id: 'hh032', label: '慧谷·上品', area: '回民区', kind: '住宅', year: '2022 竣工', initial: '上', open: true, lat: 40.830063, lng: 111.595987 },
  { id: 'hh033', label: '祥生·江山樾', area: '回民区', kind: '住宅', year: '2022 竣工', initial: '祥', open: true, lat: 40.836535, lng: 111.601571 },
  { id: 'hh034', label: '亿利澜庭', area: '玉泉区', kind: '住宅', year: '2022 竣工', initial: '亿', open: true, lat: 40.747323, lng: 111.702773 },
  { id: 'hh035', label: '万锦·水云天', area: '玉泉区', kind: '住宅', year: '2022 竣工', initial: '锦', open: true, lat: 40.769091, lng: 111.623637 },
  { id: 'hh036', label: '天福·九熙府', area: '玉泉区', kind: '住宅', year: '2022 竣工', initial: '福', open: true, lat: 40.778637, lng: 111.645829 },
  { id: 'hh037', label: '中梁拾光里', area: '玉泉区', kind: '住宅', year: '2023 竣工', initial: '拾', open: true, lat: 40.747954, lng: 111.60067 },
  { id: 'hh038', label: '富力天禧城', area: '玉泉区', kind: '住宅', year: '2023 竣工', initial: '禧', open: true, lat: 40.757624, lng: 111.63548 }
];

/* —— v1.8.48 包头市高校校园（驻包八所高校 + 一所职业本科院校分校区） ——
   来源：包头市人民政府「八校联合」引才活动报道、各校官网招生章程、阳光高考院校库。
   kind = 办学层次，year = 办学性质，仅作展示，不代表招生或权属信息。 */
const BT_CAMPUS_LIST = [
  { id: 'btu01', label: '内蒙古科技大学', area: '昆都仑区 · 阿尔丁大街7号', kind: '本科院校', year: '公办', initial: '科', open: true, lat: 40.62072, lng: 109.834168 },
  { id: 'btu02', label: '内蒙古科技大学包头医学院', area: '东河区 · 建设路31号', kind: '本科院校', year: '公办', initial: '医', open: true, lat: 40.608541, lng: 109.982678 },
  { id: 'btu03', label: '内蒙古科技大学包头师范学院', area: '青山区 · 科学路3号', kind: '本科院校', year: '公办', initial: '师', open: true, lat: 40.651757, lng: 109.998117 },
  { id: 'btu04', label: '包头职业技术学院', area: '青山区 · 建华路15号', kind: '高职院校', year: '公办', initial: '职', open: true, lat: 40.643917, lng: 109.953139 },
  { id: 'btu05', label: '包头轻工职业技术学院', area: '青山区 · 建华路19号', kind: '高职院校', year: '公办', initial: '轻', open: true, lat: 40.635873, lng: 109.947844 },
  { id: 'btu06', label: '包头钢铁职业技术学院', area: '昆都仑区 · 阿尔丁大街76号', kind: '高职院校', year: '公办', initial: '钢', open: true, lat: 40.624998, lng: 109.834223 },
  { id: 'btu07', label: '内蒙古农业大学职业技术学院', area: '土默特右旗 · 萨拉齐镇阿勒坦大街5号', kind: '职业本科院校', year: '公办', initial: '农', open: true, lat: 40.592605, lng: 110.578181 },
  { id: 'btu08', label: '包头铁道职业技术学院', area: '九原区 · 职教园区平安大道7号', kind: '高职院校', year: '公办', initial: '铁', open: true, lat: 40.654629, lng: 110.002262 }
];

/* —— v1.8.48 呼和浩特市高校校园 ——
   来源：内蒙古自治区教育厅高校名单、国际学生资质学校地址公示、各校官网与阳光高考院校库。 */
const HH_CAMPUS_LIST = [
  { id: 'hhu01', label: '内蒙古大学', area: '赛罕区 · 大学西街235号', kind: '本科院校', year: '公办', initial: '大', open: true, lat: 40.812564, lng: 111.690198 },
  { id: 'hhu02', label: '内蒙古师范大学', area: '赛罕区 · 昭乌达路81号', kind: '本科院校', year: '公办', initial: '师', open: true, lat: 40.803715, lng: 111.694778 },
  { id: 'hhu03', label: '内蒙古农业大学', area: '赛罕区 · 昭乌达路306号', kind: '本科院校', year: '公办', initial: '农', open: true, lat: 40.805455, lng: 111.704069 },
  { id: 'hhu04', label: '内蒙古工业大学', area: '新城区 · 爱民街49号', kind: '本科院校', year: '公办', initial: '工', open: true, lat: 40.847231, lng: 111.684257 },
  { id: 'hhu05', label: '内蒙古医科大学', area: '土默特左旗 · 敕勒川乳业开发区', kind: '本科院校', year: '公办', initial: '医', open: true, lat: 40.746105, lng: 111.435614 },
  { id: 'hhu06', label: '内蒙古财经大学', area: '回民区 · 北二环路185号', kind: '本科院校', year: '公办', initial: '财', open: true, lat: 40.856753, lng: 111.630115 },
  { id: 'hhu07', label: '内蒙古艺术学院', area: '新城区 · 新华东街101号', kind: '本科院校', year: '公办', initial: '艺', open: true, lat: 40.830542, lng: 111.700628 },
  { id: 'hhu08', label: '呼和浩特民族学院', area: '新城区 · 通道北路56号', kind: '本科院校', year: '公办', initial: '民', open: true, lat: 40.841491, lng: 111.656304 },
  { id: 'hhu09', label: '内蒙古建筑职业技术大学', area: '回民区 · 青少年生态园南侧', kind: '职业本科院校', year: '公办', initial: '建', open: true, lat: 40.875977, lng: 111.640191 },
  { id: 'hhu10', label: '呼和浩特职业技术大学', area: '赛罕区 · 巴彦镇高职园区', kind: '职业本科院校', year: '公办', initial: '呼', open: true, lat: 40.896868, lng: 111.836793 },
  { id: 'hhu11', label: '内蒙古警察学院', area: '新城区 · 兴安北路11号', kind: '本科院校', year: '公办', initial: '警', open: true, lat: 40.570425, lng: 111.819751 },
  { id: 'hhu12', label: '内蒙古警察学院（和林格尔校区）', area: '和林格尔县 · 盛乐金盛路', kind: '本科院校', year: '公办', initial: '警', open: true, lat: 40.570425, lng: 111.819751 },
  { id: 'hhu13', label: '内蒙古开放大学', area: '赛罕区 · 新华东街34号', kind: '成人高校', year: '公办', initial: '开', open: true, lat: 40.834874, lng: 111.728596 },
  { id: 'hhu14', label: '内蒙古化工职业学院', area: '赛罕区 · 高职园区苏尔干街', kind: '高职院校', year: '公办', initial: '化', open: true, lat: 40.906904, lng: 111.852325 },
  { id: 'hhu15', label: '内蒙古机电职业技术学院', area: '赛罕区 · 高职园区学府路1号', kind: '高职院校', year: '公办', initial: '机', open: true, lat: 40.905123, lng: 111.846676 },
  { id: 'hhu16', label: '内蒙古电子信息职业技术学院', area: '赛罕区 · 苏尔干街8号', kind: '高职院校', year: '公办', initial: '电', open: true, lat: 40.897684, lng: 111.850631 },
  { id: 'hhu17', label: '内蒙古商贸职业学院', area: '赛罕区 · 罗家营高职园区', kind: '高职院校', year: '公办', initial: '商', open: true, lat: 40.898957, lng: 111.857592 },
  { id: 'hhu18', label: '内蒙古大学创业学院', area: '玉泉区 · 万顺街80号', kind: '本科院校', year: '民办', initial: '创', open: true, lat: 40.758811, lng: 111.675231 },
  { id: 'hhu19', label: '内蒙古鸿德文理学院', area: '新城区 · 新华东街79号', kind: '本科院校', year: '民办', initial: '鸿', open: true, lat: 40.851002, lng: 111.779604 },
  { id: 'hhu20', label: '内蒙古北方职业技术学院', area: '赛罕区 · 巴彦镇高职园区', kind: '高职院校', year: '民办', initial: '北', open: true, lat: 40.895054, lng: 111.842131 },
  { id: 'hhu21', label: '内蒙古科技职业学院', area: '赛罕区 · 机场高速路44号', kind: '高职院校', year: '民办', initial: '科', open: true, lat: 40.856529, lng: 111.806836 },
  { id: 'hhu22', label: '内蒙古能源职业学院', area: '新城区 · 新尼路', kind: '高职院校', year: '民办', initial: '能', open: true, lat: 40.903971, lng: 111.769365 },
  { id: 'hhu23', label: '内蒙古丰州职业学院青城分院', area: '赛罕区 · 兴安南路59号', kind: '高职院校', year: '民办', initial: '丰', open: true, lat: 40.801504, lng: 111.71095 },
  { id: 'hhu24', label: '内蒙古丰州职业学院中山分院', area: '赛罕区 · 乌兰察布东路统计局街5号', kind: '高职院校', year: '民办', initial: '中', open: true, lat: 40.605543, lng: 111.84287 }
];

/* v1.8.25：唯一小区清单 = 包头真实小区 + 呼和浩特真实小区，无演示条目。
   v1.8.48：校园并入同一清单，社区 / 校园同步显示，只加 venueType 轻区分。 */
const COMMUNITY_ONLY_LIST = REAL_LIST.concat(HH_LIST);
const CAMPUS_LIST = BT_CAMPUS_LIST.concat(HH_CAMPUS_LIST);
const LIST = COMMUNITY_ONLY_LIST.concat(CAMPUS_LIST);
COMMUNITY_ONLY_LIST.forEach(c => { c.venueType = 'community'; c.typeText = '社区'; });
CAMPUS_LIST.forEach(c => { c.venueType = 'campus'; c.typeText = '校园'; });
/* v1.8.11：包头小区归包头市；v1.8.23 呼市小区归呼和浩特市，供注册页省/市选择真过滤。 */
const REGION = { province: '内蒙古自治区', city: '包头市' };
REAL_LIST.forEach(c => { c.province = REGION.province; c.city = '包头市'; });
HH_LIST.forEach(c => { c.province = REGION.province; c.city = '呼和浩特市'; });
BT_CAMPUS_LIST.forEach(c => { c.province = REGION.province; c.city = '包头市'; });
HH_CAMPUS_LIST.forEach(c => { c.province = REGION.province; c.city = '呼和浩特市'; });
/* v1.8.21 真实定位：为每个小区派生真实经纬度（所在区真实中心坐标 + 区内稳定偏移），
   供 geo.js 用 Haversine 公式按用户真实 GPS 计算直线距离，取代原写死的演示 dist。 */
const GEO = require('./geo.js');
LIST.forEach(c => {
  const p = GEO.coordOf(c);
  c.lat = p.lat; c.lng = p.lng;
  c.district = GEO.districtOf(c.area) || '九原区';
});
/* v1.8.14 小区封面图：三张白简风插画按物业类型分配默认图。
   小集管家可在「群聊 → 管理 → 小区封面图」替换为本机图片，覆盖值存本机 store，不改这里。 */
const COVER = {
  highrise: '/images/community-highrise.jpg',
  garden: '/images/community-garden.jpg',
  block: '/images/community-block.jpg',
  /* v1.8.55 新封面：社区住宅 / 本科大学 / 高职学院，白色简约扁平插画，三类视觉区分 */
  community: '/images/cover-community.jpg',
  university: '/images/cover-university.jpg',
  college: '/images/cover-college.jpg',
  campus: '/images/cover-university.jpg'
};
/* v1.8.55 封面归类：社区→住宅插画；校园按办学层次分本科大学 / 高职学院两种插画 */
function coverOf(c) {
  if (c.img) return c.img; /* v1.8.92 显式封面优先（如 bt077 真实大门照片） */
  const k = c.kind || '';
  if (c.venueType === 'campus') {
    // 本科院校 / 职业本科 → 大学；高职 / 专科 / 职业 → 学院
    if (/高职|专科|职业技术|职业学院/.test(k) && !/本科/.test(k)) return COVER.college;
    return COVER.university;
  }
  return COVER.community;
  /* 旧三套按物业类型细分封面已由统一社区插画替代；保留上面三张文件供后台自定义回退使用 */
  // if (/高层|塔板/.test(k)) return COVER.highrise;
  // if (/商住|社区/.test(k)) return COVER.block;
  // if (/洋房|小高层/.test(k)) return COVER.garden;
}
LIST.forEach(c => { c.img = coverOf(c); });
/* v1.8.25 小区注册人数：本机展示基准 + 本机注册增量（store.communityRegCounts）。
   真实小区按 id 稳定生成，保证每次打开数字一致；不代表平台真实注册量。 */
LIST.forEach(c => {
  const n = parseInt((c.id || '').replace(/\D/g, ''), 10) || 0;
  c.members = 60 + (n * 37) % 520;
  /* v1.8.16 在线人数：按注册人数稳定派生，仅本机演示展示 */
  c.online = Math.max(3, Math.round(c.members * (0.03 + (n % 5) * 0.01)));
  /* v1.8.21 距离改为真实计算：无 GPS 时用注册城市中心到小区真实坐标的球面距离作基准，
     有 GPS 后由 index.js 的 refreshHubLocation 用用户真实位置重算并覆盖。 */
  const km = GEO.distanceKm(GEO.centerOfCity(c.city), GEO.coordOf(c));
  c.dist = GEO.fmtDist(km);
});
/* v1.8.25：MAP 索引 = 全部真实小区，删除演示兼容条目；封面 / 人数映射只覆盖真实小区。 */
const MAP = {};
LIST.forEach(c => { MAP[c.id] = c; });

/* v1.8.50 校园院系：申请开通与注册时按「在哪个系」选择。
   通用清单覆盖两市高校常见院系；按校名关键词给出更贴合的优先列表。
   这只是用户可选 tag，不代表学校官方院系设置，也不作为入学资格依据。 */
const DEPARTMENTS = [
  '文学院', '理学院', '工学院', '商学院', '法学院', '外国语学院',
  '信息科学与工程学院', '计算机学院', '软件学院', '机械工程学院',
  '电气工程学院', '材料科学与工程学院', '化学与化工学院',
  '建筑与土木工程学院', '经济管理学院', '马克思主义学院',
  '教育科学学院', '艺术学院', '体育学院', '生命科学学院',
  '农学院', '林学院', '动物科学学院', '医学院', '护理学院',
  '药学院', '公共卫生学院', '国际教育学院', '继续教育学院'
];
const DEPT_RULES = [
  [/医科|医学院/, ['基础医学院', '临床医学院', '护理学院', '药学院', '公共卫生学院', '口腔医学院', '医学检验学院']],
  [/师范/, ['文学院', '数学科学学院', '物理学院', '化学学院', '外国语学院', '教育科学学院', '音乐学院', '美术学院', '体育学院']],
  [/农业|农大|农牧/, ['农学院', '林学院', '动物科学学院', '兽医学院', '农业工程学院', '经济管理学院', '生命科学学院', '食品科学与工程学院']],
  [/科技|工业|理工|铁道|职业|建筑|交通/, ['材料科学与工程学院', '机械工程学院', '电气与控制工程学院', '信息工程学院', '建筑与土木工程学院', '化学与化工学院', '经济管理学院', '计算机与软件学院']],
  [/财经|经济|商贸|商业/, ['金融学院', '会计学院', '工商管理学院', '经济学院', '信息学院', '法学院', '外国语学院']],
  [/民族|警察|开放/, ['法学院', '民族学学院', '文学与新闻传播学院', '管理学院', '信息工程学院', '外国语学院']]
];
function departmentsOf(name) {
  const label = String(name || '');
  const hit = DEPT_RULES.filter(r => r[0].test(label))[0];
  return hit ? hit[1] : DEPARTMENTS;
}

module.exports = { LIST, MAP, COVER, REAL_LIST, HH_LIST,
  COMMUNITY_ONLY_LIST, CAMPUS_LIST, BT_CAMPUS_LIST, HH_CAMPUS_LIST,
  DEPARTMENTS, departmentsOf };
