/**
 * 奇门遁甲经期气血分析模块
 * 分层门槛制评分：Tier 0 门槛 → Tier 1 核心 → Tier 2 增强
 *
 * V1 用午时时盘替代日盘，因当前仅实现时盘
 */

import type { QimenPalaceInfo, QimenPanStyle } from '../../types';
import { generateChart } from './index';

// ========== 类型定义 ==========

export interface IndicatorDef {
  id: string;
  name: string;
  tier: 0 | 1 | 2;
  points: number;
  descZh: string;
  match: (palaces: QimenPalaceInfo[]) => boolean;
}

export interface MatchedIndicator {
  id: string;
  name: string;
  tier: 0 | 1 | 2;
  points: number;
  description: string;
}

export interface DailyScan {
  date: string;
  score: number;
  tier0Met: boolean;
  signalStrength: 'strong' | 'moderate' | 'weak' | 'none';
  matchedIndicators: MatchedIndicator[];
  interpretation: string;
  isPeak: boolean;
}

export interface ScanResult {
  days: DailyScan[];
  peakDays: string[];
  summary: string;
}

// ========== 常量 ==========

const PEAK_THRESHOLD = 40;
const TIER0_CAP = 30;

// ========== 6 个分层指标 ==========

export const CYCLE_INDICATORS: IndicatorDef[] = [
  // Tier 0 + Tier 1：天芮临癸（门槛 + 核心 +35）
  {
    id: 'tianrui_gui',
    name: '天芮临癸',
    tier: 1,
    points: 35,
    descZh: '病星见癸水，气血波动信号强',
    match: (palaces) =>
      palaces.some(
        (p) => p.star === '天芮' && (p.heavenStem === '癸' || p.earthStem === '癸'),
      ),
  },
  // Tier 0 + Tier 1：白虎临坤/离（门槛 + 核心 +25）
  {
    id: 'baihu_kun_li',
    name: '白虎临坤离',
    tier: 1,
    points: 25,
    descZh: '白虎入血室之宫，主身体变化',
    match: (palaces) =>
      palaces.some(
        (p) => p.spirit === '白虎' && (p.palace === 2 || p.palace === 9),
      ),
  },
  // Tier 2：坎宫壬癸 +10
  {
    id: 'kan_ren_gui',
    name: '坎宫壬癸',
    tier: 2,
    points: 10,
    descZh: '坎水宫见壬癸，肾水旺盛',
    match: (palaces) => {
      const kan = palaces.find((p) => p.palace === 1);
      if (!kan) return false;
      return ['壬', '癸'].includes(kan.heavenStem) || ['壬', '癸'].includes(kan.earthStem);
    },
  },
  // Tier 2：离宫天芮/伤门 +10
  {
    id: 'li_tianrui_shang',
    name: '离宫天芮伤门',
    tier: 2,
    points: 10,
    descZh: '离火宫见病星或伤门，血热之象',
    match: (palaces) => {
      const li = palaces.find((p) => p.palace === 9);
      if (!li) return false;
      return li.star === '天芮' || li.gate === '伤门';
    },
  },
  // Tier 2：坤宫己乙 +10
  {
    id: 'kun_ji_yi',
    name: '坤宫己乙',
    tier: 2,
    points: 10,
    descZh: '坤土宫见己乙，脾胃气血化生',
    match: (palaces) => {
      const kun = palaces.find((p) => p.palace === 2);
      if (!kun) return false;
      return (
        ['己', '乙'].includes(kun.heavenStem) || ['己', '乙'].includes(kun.earthStem)
      );
    },
  },
  // Tier 2：死伤临坤 +10
  {
    id: 'sishang_kun',
    name: '死伤临坤',
    tier: 2,
    points: 10,
    descZh: '坤宫见死门或伤门，气血耗散之象',
    match: (palaces) => {
      const kun = palaces.find((p) => p.palace === 2);
      if (!kun) return false;
      return kun.gate === '死门' || kun.gate === '伤门';
    },
  },
];

/** Tier 0 门槛指标 ID（至少命中 1 个才进入正常评分） */
const TIER0_IDS = new Set(['tianrui_gui', 'baihu_kun_li']);

// ========== 核心函数 ==========

/**
 * 对宫位数据执行分层门槛评分
 */
export function evaluateIndicators(palaces: QimenPalaceInfo[]): {
  score: number;
  tier0Met: boolean;
  signalStrength: DailyScan['signalStrength'];
  matched: MatchedIndicator[];
} {
  const matched: MatchedIndicator[] = [];
  let rawScore = 0;

  for (const indicator of CYCLE_INDICATORS) {
    if (indicator.match(palaces)) {
      matched.push({
        id: indicator.id,
        name: indicator.name,
        tier: indicator.tier,
        points: indicator.points,
        description: indicator.descZh,
      });
      rawScore += indicator.points;
    }
  }

  const tier0Met = matched.some((m) => TIER0_IDS.has(m.id));
  const score = tier0Met ? Math.min(rawScore, 100) : Math.min(rawScore, TIER0_CAP);

  return { score, tier0Met, signalStrength: getSignalStrength(score), matched };
}

/**
 * 根据分数判定信号强度
 */
function getSignalStrength(score: number): DailyScan['signalStrength'] {
  if (score >= 60) return 'strong';
  if (score >= 40) return 'moderate';
  if (score > 0) return 'weak';
  return 'none';
}

/**
 * 根据匹配的指标生成象意解读
 */
function generateInterpretation(
  matched: MatchedIndicator[],
  tier0Met: boolean,
): string {
  if (matched.length === 0) return '气血平稳，无明显经期特征';
  if (!tier0Met) return '仅见辅助信号，经期特征尚不明确';
  if (matched.length >= 4) return '多重气血信号叠加，经期特征显著';
  if (matched.length >= 2) return '核心气血信号出现，经期可能性较高';
  return matched.map((m) => m.description).join('；');
}

/**
 * 生成扫描摘要
 */
function generateSummary(days: DailyScan[], peakDays: string[]): string {
  if (peakDays.length === 0) return '窗口期内未见明显经期气血特征';
  if (peakDays.length === 1) return `${peakDays[0]} 气血信号最为集中`;
  return `${peakDays[0]} 至 ${peakDays[peakDays.length - 1]} 期间气血信号较强`;
}

/**
 * 格式化日期为 YYYY-MM-DD
 */
function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 经期气血扫描（分层门槛制）
 *
 * 以 expectedDate 为中心，前后 searchWindowDays 天逐日排盘，
 * 用分层门槛制评分识别经期气血特征日。
 *
 * V1 用午时时盘替代日盘，因当前仅实现时盘
 *
 * @param expectedDate 预期经期日期
 * @param searchWindowDays 搜索窗口（单侧天数，默认 3）
 * @param panStyle 盘式（默认转盘）
 */
export function scanMenstruationIndicators(
  expectedDate: Date,
  searchWindowDays: number = 3,
  panStyle: QimenPanStyle = '转盘',
): ScanResult {
  const days: DailyScan[] = [];

  for (let d = -searchWindowDays; d <= searchWindowDays; d++) {
    const date = new Date(expectedDate);
    date.setDate(date.getDate() + d);
    // V1 用午时时盘替代日盘，因当前仅实现时盘
    date.setHours(11, 0, 0, 0);

    const chart = generateChart(date, panStyle);
    const { score, tier0Met, signalStrength, matched } = evaluateIndicators(chart.palaces);

    days.push({
      date: formatDateStr(date),
      score,
      tier0Met,
      signalStrength,
      matchedIndicators: matched,
      interpretation: generateInterpretation(matched, tier0Met),
      isPeak: score >= PEAK_THRESHOLD,
    });
  }

  const peakDays = days.filter((d) => d.isPeak).map((d) => d.date);
  const summary = generateSummary(days, peakDays);

  return { days, peakDays, summary };
}
