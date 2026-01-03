/**
 * 奇门遁甲常量定义
 * 包含节气定局表、九星、八门、八神等基础数据
 */

// ========== 九宫 ==========
export const PALACE_NAMES = ['坎', '坤', '震', '巽', '中', '乾', '兑', '艮', '离'] as const;
export const PALACE_POSITIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

// 九宫五行
export const PALACE_WUXING: Record<number, string> = {
  1: '水', // 坎
  2: '土', // 坤
  3: '木', // 震
  4: '木', // 巽
  5: '土', // 中
  6: '金', // 乾
  7: '金', // 兑
  8: '土', // 艮
  9: '火', // 离
};

// ========== 九星 ==========
export const NINE_STARS = [
  '天蓬', '天芮', '天冲', '天辅', '天禽', '天心', '天柱', '天任', '天英'
] as const;

// 九星五行
export const STAR_WUXING: Record<string, string> = {
  '天蓬': '水',
  '天芮': '土',
  '天冲': '木',
  '天辅': '木',
  '天禽': '土',
  '天心': '金',
  '天柱': '金',
  '天任': '土',
  '天英': '火',
};

// 九星吉凶
export const STAR_LUCK: Record<string, 'good' | 'bad' | 'neutral'> = {
  '天蓬': 'bad',
  '天芮': 'bad',
  '天冲': 'good',
  '天辅': 'good',
  '天禽': 'neutral',
  '天心': 'good',
  '天柱': 'bad',
  '天任': 'good',
  '天英': 'neutral',
};

// ========== 八门 ==========
export const EIGHT_GATES = [
  '休门', '死门', '伤门', '杜门', '', '开门', '惊门', '生门', '景门'
] as const;

// 八门五行
export const GATE_WUXING: Record<string, string> = {
  '休门': '水',
  '死门': '土',
  '伤门': '木',
  '杜门': '木',
  '开门': '金',
  '惊门': '金',
  '生门': '土',
  '景门': '火',
};

// 八门吉凶
export const GATE_LUCK: Record<string, 'good' | 'bad' | 'neutral'> = {
  '休门': 'good',
  '死门': 'bad',
  '伤门': 'bad',
  '杜门': 'neutral',
  '开门': 'good',
  '惊门': 'bad',
  '生门': 'good',
  '景门': 'neutral',
};

// ========== 八神 ==========
export const EIGHT_GODS = [
  '值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'
] as const;

// 八神吉凶
export const GOD_LUCK: Record<string, 'good' | 'bad' | 'neutral'> = {
  '值符': 'good',
  '腾蛇': 'bad',
  '太阴': 'good',
  '六合': 'good',
  '白虎': 'bad',
  '玄武': 'bad',
  '九地': 'neutral',
  '九天': 'good',
};

// ========== 天干 ==========
export const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;

// 三奇六仪
export const SAN_QI = ['乙', '丙', '丁'] as const; // 三奇
export const LIU_YI = ['戊', '己', '庚', '辛', '壬', '癸'] as const; // 六仪

// 六仪隐干（甲子遁六仪）
export const JIA_DUN: Record<string, string> = {
  '戊': '甲子',
  '己': '甲戌',
  '庚': '甲申',
  '辛': '甲午',
  '壬': '甲辰',
  '癸': '甲寅',
};

// ========== 地支 ==========
export const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

// ========== 节气定局表 ==========
// 24节气，每个节气有上中下三元，每元对应一个局数
// 阳遁：冬至后用阳遁，夏至后用阴遁
// 格式：[上元局, 中元局, 下元局]

export const SOLAR_TERM_JU: Record<string, { yinYang: '阳遁' | '阴遁'; ju: [number, number, number] }> = {
  // 阳遁（冬至到芒种）
  '冬至': { yinYang: '阳遁', ju: [1, 7, 4] },
  '小寒': { yinYang: '阳遁', ju: [2, 8, 5] },
  '大寒': { yinYang: '阳遁', ju: [3, 9, 6] },
  '立春': { yinYang: '阳遁', ju: [8, 5, 2] },
  '雨水': { yinYang: '阳遁', ju: [9, 6, 3] },
  '惊蛰': { yinYang: '阳遁', ju: [1, 7, 4] },
  '春分': { yinYang: '阳遁', ju: [3, 9, 6] },
  '清明': { yinYang: '阳遁', ju: [4, 1, 7] },
  '谷雨': { yinYang: '阳遁', ju: [5, 2, 8] },
  '立夏': { yinYang: '阳遁', ju: [4, 1, 7] },
  '小满': { yinYang: '阳遁', ju: [5, 2, 8] },
  '芒种': { yinYang: '阳遁', ju: [6, 3, 9] },
  // 阴遁（夏至到大雪）
  '夏至': { yinYang: '阴遁', ju: [9, 3, 6] },
  '小暑': { yinYang: '阴遁', ju: [8, 2, 5] },
  '大暑': { yinYang: '阴遁', ju: [7, 1, 4] },
  '立秋': { yinYang: '阴遁', ju: [2, 5, 8] },
  '处暑': { yinYang: '阴遁', ju: [1, 4, 7] },
  '白露': { yinYang: '阴遁', ju: [9, 3, 6] },
  '秋分': { yinYang: '阴遁', ju: [7, 1, 4] },
  '寒露': { yinYang: '阴遁', ju: [6, 9, 3] },
  '霜降': { yinYang: '阴遁', ju: [5, 8, 2] },
  '立冬': { yinYang: '阴遁', ju: [6, 9, 3] },
  '小雪': { yinYang: '阴遁', ju: [5, 8, 2] },
  '大雪': { yinYang: '阴遁', ju: [4, 7, 1] },
};

// 节气顺序
export const SOLAR_TERMS = [
  '冬至', '小寒', '大寒', '立春', '雨水', '惊蛰',
  '春分', '清明', '谷雨', '立夏', '小满', '芒种',
  '夏至', '小暑', '大暑', '立秋', '处暑', '白露',
  '秋分', '寒露', '霜降', '立冬', '小雪', '大雪'
] as const;

// ========== 旬首与空亡 ==========
// 六十甲子分为六旬，每旬以甲开头
export const XUN_SHOU = ['甲子', '甲戌', '甲申', '甲午', '甲辰', '甲寅'] as const;

// 每旬空亡（旬空）
export const KONG_WANG: Record<string, [string, string]> = {
  '甲子': ['戌', '亥'],
  '甲戌': ['申', '酉'],
  '甲申': ['午', '未'],
  '甲午': ['辰', '巳'],
  '甲辰': ['寅', '卯'],
  '甲寅': ['子', '丑'],
};

// ========== 九宫飞布顺序 ==========
// 阳遁顺飞：1→2→3→4→5→6→7→8→9
// 阴遁逆飞：9→8→7→6→5→4→3→2→1
export const YANG_FLY_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const YIN_FLY_ORDER = [9, 8, 7, 6, 5, 4, 3, 2, 1] as const;

// 洛书九宫飞布路径（从中宫出发）
// 中(5)→乾(6)→兑(7)→艮(8)→离(9)→坎(1)→坤(2)→震(3)→巽(4)
export const LUOSHU_FLY_PATH = [5, 6, 7, 8, 9, 1, 2, 3, 4] as const;

// ========== 健康相关解读 ==========
export const HEALTH_GATES: Record<string, string> = {
  '休门': '适合休息调养，利于恢复',
  '死门': '不宜进行医疗活动，宜静养',
  '伤门': '注意意外伤害，小心行事',
  '杜门': '适合隐蔽调养，不宜外出就医',
  '开门': '利于求医问药，适合开始疗程',
  '惊门': '情绪波动大，注意心理健康',
  '生门': '生机旺盛，利于康复',
  '景门': '适合养生保健，注意上火',
};

export const HEALTH_STARS: Record<string, string> = {
  '天蓬': '注意水液代谢，肾脏保养',
  '天芮': '主疾病，需特别注意健康',
  '天冲': '精力充沛，但注意肝胆',
  '天辅': '文思敏捷，注意用眼',
  '天禽': '脾胃调和，中正平和',
  '天心': '心肺健康，利于调理',
  '天柱': '口舌呼吸，注意肺部',
  '天任': '任脉通畅，利于养生',
  '天英': '心火旺盛，注意降火',
};
