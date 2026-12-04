/*
 * 新建 / 新交付住宅小区 + 高校校园清单（包头市 + 呼和浩特市）
 * 小区来源：包头市住房和城乡建设局「商品房预售许可证汇总公示」「建设工程竣工验收备案表汇总公示」
 *      2023 / 2024 / 2025 全年 + 2026 上半年；呼市部分依据房天下 / 百度百科 / 中指研究院 /
 *      内蒙古日报等公开楼盘资料（2015 年后新建 / 交付项目）整理于 2026-12-03。
 * 校园来源：内蒙古自治区教育厅《内蒙古自治区高校名单》（2024-09-01）、包头市人民政府
 *      「驻包八所高校」报道、各高校官网招生章程与阳光高考院校库，整理于 2026-12-04。
 * v1.8.20 扩充：包头 2015-2022 年新建 / 交付小区。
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

/* —— v1.8.48 包头市高校校园（驻包八所高校 + 一所职业本科院校分校区） ——
   来源：包头市人民政府「八校联合」引才活动报道、各校官网招生章程、阳光高考院校库。
   kind = 办学层次，year = 办学性质，仅作展示，不代表招生或权属信息。 */
const BT_CAMPUS_LIST = [
  { id: 'btu01', label: '内蒙古科技大学', area: '昆都仑区 · 阿尔丁大街7号', kind: '本科院校', year: '公办', initial: '科', open: true },
  { id: 'btu02', label: '内蒙古科技大学包头医学院', area: '东河区 · 建设路31号', kind: '本科院校', year: '公办', initial: '医', open: true },
  { id: 'btu03', label: '内蒙古科技大学包头师范学院', area: '青山区 · 科学路3号', kind: '本科院校', year: '公办', initial: '师', open: true },
  { id: 'btu04', label: '包头职业技术学院', area: '青山区 · 建华路15号', kind: '高职院校', year: '公办', initial: '职', open: true },
  { id: 'btu05', label: '包头轻工职业技术学院', area: '青山区 · 建华路19号', kind: '高职院校', year: '公办', initial: '轻', open: true },
  { id: 'btu06', label: '包头钢铁职业技术学院', area: '昆都仑区 · 阿尔丁大街76号', kind: '高职院校', year: '公办', initial: '钢', open: true },
  { id: 'btu07', label: '内蒙古农业大学职业技术学院', area: '土默特右旗 · 萨拉齐镇阿勒坦大街5号', kind: '职业本科院校', year: '公办', initial: '农', open: true },
  { id: 'btu08', label: '包头铁道职业技术学院', area: '九原区 · 职教园区平安大道7号', kind: '高职院校', year: '公办', initial: '铁', open: true }
];

/* —— v1.8.48 呼和浩特市高校校园 ——
   来源：内蒙古自治区教育厅高校名单、国际学生资质学校地址公示、各校官网与阳光高考院校库。 */
const HH_CAMPUS_LIST = [
  { id: 'hhu01', label: '内蒙古大学', area: '赛罕区 · 大学西街235号', kind: '本科院校', year: '公办', initial: '大', open: true },
  { id: 'hhu02', label: '内蒙古师范大学', area: '赛罕区 · 昭乌达路81号', kind: '本科院校', year: '公办', initial: '师', open: true },
  { id: 'hhu03', label: '内蒙古农业大学', area: '赛罕区 · 昭乌达路306号', kind: '本科院校', year: '公办', initial: '农', open: true },
  { id: 'hhu04', label: '内蒙古工业大学', area: '新城区 · 爱民街49号', kind: '本科院校', year: '公办', initial: '工', open: true },
  { id: 'hhu05', label: '内蒙古医科大学', area: '土默特左旗 · 敕勒川乳业开发区', kind: '本科院校', year: '公办', initial: '医', open: true },
  { id: 'hhu06', label: '内蒙古财经大学', area: '回民区 · 北二环路185号', kind: '本科院校', year: '公办', initial: '财', open: true },
  { id: 'hhu07', label: '内蒙古艺术学院', area: '新城区 · 新华东街101号', kind: '本科院校', year: '公办', initial: '艺', open: true },
  { id: 'hhu08', label: '呼和浩特民族学院', area: '新城区 · 通道北路56号', kind: '本科院校', year: '公办', initial: '民', open: true },
  { id: 'hhu09', label: '内蒙古建筑职业技术大学', area: '回民区 · 青少年生态园南侧', kind: '职业本科院校', year: '公办', initial: '建', open: true },
  { id: 'hhu10', label: '呼和浩特职业技术大学', area: '赛罕区 · 巴彦镇高职园区', kind: '职业本科院校', year: '公办', initial: '呼', open: true },
  { id: 'hhu11', label: '内蒙古警察学院', area: '新城区 · 兴安北路11号', kind: '本科院校', year: '公办', initial: '警', open: true },
  { id: 'hhu12', label: '内蒙古警察学院（和林格尔校区）', area: '和林格尔县 · 盛乐金盛路', kind: '本科院校', year: '公办', initial: '警', open: true },
  { id: 'hhu13', label: '内蒙古开放大学', area: '赛罕区 · 新华东街34号', kind: '成人高校', year: '公办', initial: '开', open: true },
  { id: 'hhu14', label: '内蒙古化工职业学院', area: '赛罕区 · 高职园区苏尔干街', kind: '高职院校', year: '公办', initial: '化', open: true },
  { id: 'hhu15', label: '内蒙古机电职业技术学院', area: '赛罕区 · 高职园区学府路1号', kind: '高职院校', year: '公办', initial: '机', open: true },
  { id: 'hhu16', label: '内蒙古电子信息职业技术学院', area: '赛罕区 · 苏尔干街8号', kind: '高职院校', year: '公办', initial: '电', open: true },
  { id: 'hhu17', label: '内蒙古商贸职业学院', area: '赛罕区 · 罗家营高职园区', kind: '高职院校', year: '公办', initial: '商', open: true },
  { id: 'hhu18', label: '内蒙古大学创业学院', area: '玉泉区 · 万顺街80号', kind: '本科院校', year: '民办', initial: '创', open: true },
  { id: 'hhu19', label: '内蒙古鸿德文理学院', area: '新城区 · 新华东街79号', kind: '本科院校', year: '民办', initial: '鸿', open: true },
  { id: 'hhu20', label: '内蒙古北方职业技术学院', area: '赛罕区 · 巴彦镇高职园区', kind: '高职院校', year: '民办', initial: '北', open: true },
  { id: 'hhu21', label: '内蒙古科技职业学院', area: '赛罕区 · 机场高速路44号', kind: '高职院校', year: '民办', initial: '科', open: true },
  { id: 'hhu22', label: '内蒙古能源职业学院', area: '新城区 · 新尼路', kind: '高职院校', year: '民办', initial: '能', open: true },
  { id: 'hhu23', label: '内蒙古丰州职业学院青城分院', area: '赛罕区 · 兴安南路59号', kind: '高职院校', year: '民办', initial: '丰', open: true },
  { id: 'hhu24', label: '内蒙古丰州职业学院中山分院', area: '赛罕区 · 乌兰察布东路统计局街5号', kind: '高职院校', year: '民办', initial: '中', open: true }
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
   群主可在「群聊 → 管理 → 小区封面图」替换为本机图片，覆盖值存本机 store，不改这里。 */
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
