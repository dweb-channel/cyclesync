import type { QimenPanStyle } from '../../types';
import { addDays } from '../../utils/dateUtils';
import {
  CYCLE_INDICATORS,
  DEFAULT_INDICATOR_WEIGHTS,
  TIER0_IDS,
  evaluateIndicators,
  type MatchedIndicator,
} from './cycleIndicators';
import { aggregateDailyFeatures } from './dailyFeatures';
import { scoreDailyFeatures } from './predictionCore';

export { CYCLE_INDICATORS, evaluateIndicators };
export type { IndicatorDef, MatchedIndicator } from './cycleIndicators';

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

function signalStrength(score: number): DailyScan['signalStrength'] {
  return score >= 60 ? 'strong' : score >= 40 ? 'moderate' : score > 0 ? 'weak' : 'none';
}

function interpretation(matched: MatchedIndicator[], tier0Met: boolean): string {
  if (matched.length === 0) return '气血平稳，无明显经期特征';
  if (!tier0Met) return '仅见辅助信号，经期特征尚不明确';
  if (matched.length >= 4) return '多重气血信号叠加，经期特征显著';
  if (matched.length >= 2) return '核心气血信号出现，经期可能性较高';
  return matched.map((item) => item.description).join('；');
}

function summarizePeakDays(peakDays: string[]): string {
  if (peakDays.length === 0) return '窗口期内未见明显经期气血特征';
  if (peakDays.length === 1) return `${peakDays[0]} 气血信号最为集中`;
  return peakDays.join('、') + ' 气血信号较强';
}

export function scanMenstruationIndicators(
  expectedDate: Date,
  searchWindowDays = 3,
  panStyle: QimenPanStyle = '转盘',
): ScanResult {
  const days: DailyScan[] = [];

  for (let offset = -searchWindowDays; offset <= searchWindowDays; offset += 1) {
    const features = aggregateDailyFeatures(addDays(expectedDate, offset), panStyle);
    const rawScore = Math.round(scoreDailyFeatures(features, DEFAULT_INDICATOR_WEIGHTS));
    const definitions = CYCLE_INDICATORS.filter(
      (indicator) => features.indicatorFrequencies[indicator.id] > 0,
    );
    const tier0Met = definitions.some((indicator) => TIER0_IDS.has(indicator.id));
    const score = tier0Met ? rawScore : Math.min(rawScore, 30);
    const matchedIndicators = definitions.map((indicator) => ({
      id: indicator.id,
      name: indicator.name,
      tier: indicator.tier,
      points: Math.round(indicator.points * features.indicatorFrequencies[indicator.id]),
      description: indicator.descZh,
    }));

    days.push({
      date: features.date,
      score,
      tier0Met,
      signalStrength: signalStrength(score),
      matchedIndicators,
      interpretation: interpretation(matchedIndicators, tier0Met),
      isPeak: score >= 40,
    });
  }

  const peakDays = days.filter((day) => day.isPeak).map((day) => day.date);
  return { days, peakDays, summary: summarizePeakDays(peakDays) };
}
