/**
 * 奇门遁甲九宫飞布算法
 * 负责天盘、地盘、八门、九星、八神的排布
 */

import { NINE_STARS, LUOSHU_FLY_PATH, PALACE_NAMES } from './constants';
import type { Palace, Star, Gate, Spirit, QimenPalaceInfo, QimenPanStyle } from '../../types';
import {
  rotateEightGates,
  rotateEightGods,
  rotateNineStars,
  rotatingPalace,
} from './rotatingLayout';

/**
 * 获取洛书九宫飞布下一个位置
 * @param current 当前宫位
 * @param forward 是否顺飞
 * @returns 下一个宫位
 */
function getNextPalace(current: number, forward: boolean): number {
  const idx = LUOSHU_FLY_PATH.indexOf(current as (typeof LUOSHU_FLY_PATH)[number]);
  if (idx === -1) return current;

  if (forward) {
    return LUOSHU_FLY_PATH[(idx + 1) % 9];
  } else {
    return LUOSHU_FLY_PATH[(idx - 1 + 9) % 9];
  }
}

/**
 * 根据起始宫位和序号，获取飞布后的宫位
 * @param startPalace 起始宫位（1-9）
 * @param step 步数（0-8）
 * @param forward 是否顺飞
 * @returns 目标宫位
 */
function flyToPalace(startPalace: number, step: number, forward: boolean): number {
  let current = startPalace;
  for (let i = 0; i < step; i++) {
    current = getNextPalace(current, forward);
  }
  return current;
}

/**
 * 获取地盘天干分布
 * 地盘固定：坎1戊、坤2己、震3庚、巽4辛、中5、乾6壬、兑7癸、艮8丁、离9丙
 * 乙寄艮宫（与丁同宫）
 */
export function getDiPan(): Record<number, string> {
  return {
    1: '戊', // 坎
    2: '己', // 坤
    3: '庚', // 震
    4: '辛', // 巽
    5: '', // 中宫（天禽寄坤艮）
    6: '壬', // 乾
    7: '癸', // 兑
    8: '丁', // 艮（乙寄此宫）
    9: '丙', // 离
  };
}

/**
 * 飞布天盘
 * @param juNumber 局数（1-9）
 * @param isYangDun 是否阳遁
 * @param hourGan 时干
 * @returns 天盘干分布
 */
export function flyTianPan(
  juNumber: number,
  isYangDun: boolean,
  hourGan: string,
): Record<number, string> {
  // 六仪三奇顺序：戊己庚辛壬癸丁丙乙
  const ganOrder = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];

  // 找到时干在序列中的位置
  const hourGanIdx = ganOrder.indexOf(hourGan);
  if (hourGanIdx === -1) {
    // 如果时干不在六仪三奇中（如甲），按戊处理
    return flyTianPan(juNumber, isYangDun, '戊');
  }

  // 计算时干落宫
  // 阳遁从局数宫开始顺飞，阴遁从局数宫开始逆飞
  const result: Record<number, string> = {};

  for (let i = 0; i < 9; i++) {
    const gan = ganOrder[i];
    // 计算该干相对于时干的偏移
    const offset = (i - hourGanIdx + 9) % 9;
    // 从时干落宫开始飞布
    const targetPalace = flyToPalace(juNumber, offset, isYangDun);
    result[targetPalace] = gan;
  }

  return result;
}

/**
 * 获取值符星（旬首所遁之星）
 * @param xunShou 旬首（甲子戊、甲戌己等）
 * @param juNumber 局数
 * @param isYangDun 是否阳遁
 * @returns 值符星名称
 */
export function getZhiFuStar(
  xunShou: string,
  juNumber: number,
  isYangDun: boolean,
): { star: Star; palace: Palace } {
  // 旬首对应的六仪
  const xunToYi: Record<string, string> = {
    甲子: '戊',
    甲戌: '己',
    甲申: '庚',
    甲午: '辛',
    甲辰: '壬',
    甲寅: '癸',
  };

  const yi = xunToYi[xunShou] || '戊';

  // 计算六仪相对于起始局的偏移
  const ganOrder = ['戊', '己', '庚', '辛', '壬', '癸'];
  const yiIdx = ganOrder.indexOf(yi);

  // 值符星落宫
  const palace = flyToPalace(juNumber, yiIdx, isYangDun) as Palace;

  // 九星对应关系
  const palaceToStar: Record<number, Star> = {
    1: '天蓬',
    2: '天芮',
    3: '天冲',
    4: '天辅',
    5: '天禽',
    6: '天心',
    7: '天柱',
    8: '天任',
    9: '天英',
  };

  return {
    star: palaceToStar[palace],
    palace,
  };
}

/**
 * 获取值使门
 * @param xunShou 旬首
 * @param juNumber 局数
 * @param isYangDun 是否阳遁
 * @returns 值使门
 */
export function getZhiShiGate(
  xunShou: string,
  juNumber: number,
  isYangDun: boolean,
): { gate: Gate; palace: Palace } {
  // 旬首对应的六仪
  const xunToYi: Record<string, string> = {
    甲子: '戊',
    甲戌: '己',
    甲申: '庚',
    甲午: '辛',
    甲辰: '壬',
    甲寅: '癸',
  };

  const yi = xunToYi[xunShou] || '戊';
  const ganOrder = ['戊', '己', '庚', '辛', '壬', '癸'];
  const yiIdx = ganOrder.indexOf(yi);

  const palace = flyToPalace(juNumber, yiIdx, isYangDun) as Palace;

  // 八门对应宫位
  const palaceToGate: Record<number, Gate> = {
    1: '休门',
    2: '死门',
    3: '伤门',
    4: '杜门',
    6: '开门',
    7: '惊门',
    8: '生门',
    9: '景门',
  };

  // 中宫没有门，寄坤宫
  const actualPalace = palace === 5 ? 2 : palace;

  return {
    gate: palaceToGate[actualPalace] || '死门',
    palace: actualPalace as Palace,
  };
}

/**
 * 飞布九星
 * @param zhiFuStar 值符星
 * @param zhiFuPalace 值符落宫
 * @param hourPalace 时干落宫
 * @param isYangDun 是否阳遁
 * @returns 九星分布
 */
export function flyNineStars(
  zhiFuStar: Star,
  zhiFuPalace: Palace,
  hourPalace: number,
  isYangDun: boolean,
): Record<number, Star> {
  const result: Record<number, Star> = {};
  const stars = [...NINE_STARS];

  // 找到值符星的索引
  const zhiFuIdx = stars.indexOf(zhiFuStar);

  // 值符星随时干落宫，其他星按洛书顺序飞布
  for (let i = 0; i < 9; i++) {
    const star = stars[(zhiFuIdx + i) % 9];
    const targetPalace = flyToPalace(hourPalace, i, isYangDun);
    result[targetPalace] = star;
  }

  return result;
}

/**
 * 飞布八门
 * @param zhiShiGate 值使门
 * @param zhiShiPalace 值使落宫
 * @param hourPalace 时干落宫
 * @param isYangDun 是否阳遁
 * @returns 八门分布
 */
export function flyEightGates(
  zhiShiGate: Gate,
  zhiShiPalace: Palace,
  hourPalace: number,
  isYangDun: boolean,
): Record<number, Gate> {
  const result: Record<number, Gate> = {};

  // 找到值使门的索引
  const gateOrder: Gate[] = ['休门', '死门', '伤门', '杜门', '开门', '惊门', '生门', '景门'];
  const zhiShiIdx = gateOrder.indexOf(zhiShiGate);

  // 值使门随时干落宫
  for (let i = 0; i < 8; i++) {
    const gate = gateOrder[(zhiShiIdx + i) % 8];
    // 跳过中宫
    let targetPalace = flyToPalace(hourPalace, i, isYangDun);
    if (targetPalace === 5) {
      targetPalace = flyToPalace(hourPalace, i + 1, isYangDun);
    }
    result[targetPalace] = gate;
  }

  return result;
}

/**
 * 排布八神
 * @param zhiFuPalace 值符落宫
 * @param isYangDun 是否阳遁
 * @returns 八神分布
 */
export function layoutEightGods(zhiFuPalace: Palace, isYangDun: boolean): Record<number, Spirit> {
  const result: Record<number, Spirit> = {};
  const gods: Spirit[] = ['值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天'];

  // 值符在值符星落宫，其他八神按顺序排布
  for (let i = 0; i < 8; i++) {
    const god = gods[i];
    const targetPalace = flyToPalace(zhiFuPalace, i, isYangDun);
    // 跳过中宫
    if (targetPalace !== 5) {
      result[targetPalace] = god;
    }
  }

  return result;
}

// 九宫对应地支（用于判断空亡）
const PALACE_DIZHI: Record<number, string[]> = {
  1: ['子'], // 坎
  2: ['未', '申'], // 坤
  3: ['卯'], // 震
  4: ['辰', '巳'], // 巽
  5: [], // 中宫
  6: ['戌', '亥'], // 乾
  7: ['酉'], // 兑
  8: ['丑', '寅'], // 艮
  9: ['午'], // 离
};

export interface GeneratePalacesResult {
  palaces: QimenPalaceInfo[];
  zhiFu: { star: Star; palace: Palace };
  zhiShi: { gate: Gate; palace: Palace };
}

/**
 * 生成完整的九宫信息
 */
export function generatePalaces(
  juNumber: number,
  isYangDun: boolean,
  hourGan: string,
  xunShou: string,
  kongWang: string[] = [],
  panStyle: QimenPanStyle = '转盘',
): GeneratePalacesResult {
  const diPan = getDiPan();
  const tianPan = flyTianPan(juNumber, isYangDun, hourGan);

  const zhiFu = getZhiFuStar(xunShou, juNumber, isYangDun);
  const zhiShi = getZhiShiGate(xunShou, juNumber, isYangDun);

  // 时干落宫
  const hourPalace = Object.entries(tianPan).find(([_, gan]) => gan === hourGan)?.[0] || juNumber;

  const stars =
    panStyle === '转盘'
      ? rotateNineStars(zhiFu.star, Number(hourPalace), isYangDun)
      : flyNineStars(zhiFu.star, zhiFu.palace, Number(hourPalace), isYangDun);
  const gates =
    panStyle === '转盘'
      ? rotateEightGates(zhiShi.gate, Number(hourPalace), isYangDun)
      : flyEightGates(zhiShi.gate, zhiShi.palace, Number(hourPalace), isYangDun);
  const spirits =
    panStyle === '转盘'
      ? rotateEightGods(Number(hourPalace), isYangDun)
      : layoutEightGods(zhiFu.palace, isYangDun);

  const displayedZhiFu =
    panStyle === '转盘' ? { ...zhiFu, palace: rotatingPalace(Number(hourPalace)) } : zhiFu;
  const displayedZhiShi =
    panStyle === '转盘' ? { ...zhiShi, palace: rotatingPalace(Number(hourPalace)) } : zhiShi;

  const palaces: QimenPalaceInfo[] = [];

  for (let i = 1; i <= 9; i++) {
    const palace = i as Palace;
    const palaceDizhi = PALACE_DIZHI[i] || [];
    const isEmpty = palaceDizhi.some((dz) => kongWang.includes(dz));

    palaces.push({
      palace,
      palaceName: PALACE_NAMES[i - 1],
      earthStem: diPan[i] || '',
      heavenStem: tianPan[i] || '',
      star: stars[i] || '天禽',
      gate: (gates[i] || (i === 5 ? '' : '死门')) as Gate,
      spirit: spirits[i] || '值符',
      isEmpty,
      hasHorse: false, // 驿马计算暂不实现
    });
  }

  return { palaces, zhiFu: displayedZhiFu, zhiShi: displayedZhiShi };
}
