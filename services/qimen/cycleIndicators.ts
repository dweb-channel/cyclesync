import type { QimenPalaceInfo } from '../../types';

export const INDICATOR_IDS = [
  'tianrui_gui',
  'baihu_kun_li',
  'kan_ren_gui',
  'li_tianrui_shang',
  'kun_ji_yi',
  'sishang_kun',
] as const;

export type IndicatorId = (typeof INDICATOR_IDS)[number];
export type IndicatorWeightMap = Record<IndicatorId, number>;
export type IndicatorFrequencyMap = Record<IndicatorId, number>;

export interface IndicatorDef {
  id: IndicatorId;
  name: string;
  tier: 1 | 2;
  points: number;
  descZh: string;
  match: (palaces: QimenPalaceInfo[]) => boolean;
}

export interface MatchedIndicator {
  id: IndicatorId;
  name: string;
  tier: 1 | 2;
  points: number;
  description: string;
}

export const DEFAULT_INDICATOR_WEIGHTS: IndicatorWeightMap = {
  tianrui_gui: 35,
  baihu_kun_li: 25,
  kan_ren_gui: 10,
  li_tianrui_shang: 10,
  kun_ji_yi: 10,
  sishang_kun: 10,
};

export const CYCLE_INDICATORS: IndicatorDef[] = [
  {
    id: 'tianrui_gui',
    name: '天芮临癸',
    tier: 1,
    points: DEFAULT_INDICATOR_WEIGHTS.tianrui_gui,
    descZh: '病星见癸水，气血波动信号强',
    match: (palaces) =>
      palaces.some((p) => p.star === '天芮' && (p.heavenStem === '癸' || p.earthStem === '癸')),
  },
  {
    id: 'baihu_kun_li',
    name: '白虎临坤离',
    tier: 1,
    points: DEFAULT_INDICATOR_WEIGHTS.baihu_kun_li,
    descZh: '白虎入血室之宫，主身体变化',
    match: (palaces) =>
      palaces.some((p) => p.spirit === '白虎' && (p.palace === 2 || p.palace === 9)),
  },
  {
    id: 'kan_ren_gui',
    name: '坎宫壬癸',
    tier: 2,
    points: DEFAULT_INDICATOR_WEIGHTS.kan_ren_gui,
    descZh: '坎水宫见壬癸，肾水旺盛',
    match: (palaces) => {
      const kan = palaces.find((p) => p.palace === 1);
      return (
        !!kan && (['壬', '癸'].includes(kan.heavenStem) || ['壬', '癸'].includes(kan.earthStem))
      );
    },
  },
  {
    id: 'li_tianrui_shang',
    name: '离宫天芮伤门',
    tier: 2,
    points: DEFAULT_INDICATOR_WEIGHTS.li_tianrui_shang,
    descZh: '离火宫见病星或伤门，血热之象',
    match: (palaces) => {
      const li = palaces.find((p) => p.palace === 9);
      return !!li && (li.star === '天芮' || li.gate === '伤门');
    },
  },
  {
    id: 'kun_ji_yi',
    name: '坤宫己乙',
    tier: 2,
    points: DEFAULT_INDICATOR_WEIGHTS.kun_ji_yi,
    descZh: '坤土宫见己乙，脾胃气血化生',
    match: (palaces) => {
      const kun = palaces.find((p) => p.palace === 2);
      return (
        !!kun && (['己', '乙'].includes(kun.heavenStem) || ['己', '乙'].includes(kun.earthStem))
      );
    },
  },
  {
    id: 'sishang_kun',
    name: '死伤临坤',
    tier: 2,
    points: DEFAULT_INDICATOR_WEIGHTS.sishang_kun,
    descZh: '坤宫见死门或伤门，气血耗散之象',
    match: (palaces) => {
      const kun = palaces.find((p) => p.palace === 2);
      return !!kun && (kun.gate === '死门' || kun.gate === '伤门');
    },
  },
];

export const TIER0_IDS = new Set<IndicatorId>(['tianrui_gui', 'baihu_kun_li']);

export function matchCycleIndicators(palaces: QimenPalaceInfo[]): IndicatorDef[] {
  return CYCLE_INDICATORS.filter((indicator) => indicator.match(palaces));
}

export function evaluateIndicators(palaces: QimenPalaceInfo[]): {
  score: number;
  tier0Met: boolean;
  signalStrength: 'strong' | 'moderate' | 'weak' | 'none';
  matched: MatchedIndicator[];
} {
  const definitions = matchCycleIndicators(palaces);
  const tier0Met = definitions.some((indicator) => TIER0_IDS.has(indicator.id));
  const rawScore = definitions.reduce((sum, indicator) => sum + indicator.points, 0);
  const score = tier0Met ? Math.min(rawScore, 100) : Math.min(rawScore, 30);
  const signalStrength =
    score >= 60 ? 'strong' : score >= 40 ? 'moderate' : score > 0 ? 'weak' : 'none';
  const matched = definitions.map((indicator) => ({
    id: indicator.id,
    name: indicator.name,
    tier: indicator.tier,
    points: indicator.points,
    description: indicator.descZh,
  }));

  return { score, tier0Met, signalStrength, matched };
}
