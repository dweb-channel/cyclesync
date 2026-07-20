import {
  DEFAULT_INDICATOR_WEIGHTS,
  INDICATOR_IDS,
  type IndicatorWeightMap,
} from './cycleIndicators';
import type { DailyQimenFeatures } from './dailyFeatures';
import { getIsoDateDayDiff } from './predictionMetrics';

export interface ScoredQimenDay extends DailyQimenFeatures {
  score: number;
  isPeak: boolean;
}

export interface PredictionPeak {
  predictedDate: string;
  rangeStart: string;
  rangeEnd: string;
  score: number;
  days: ScoredQimenDay[];
}

export interface CalibrationExample {
  actualDate: string;
  candidates: DailyQimenFeatures[];
}

export interface RadiusCalibrationSet {
  radius: number;
  examples: CalibrationExample[];
}

export function scoreDailyFeatures(day: DailyQimenFeatures, weights: IndicatorWeightMap): number {
  return INDICATOR_IDS.reduce((score, id) => score + day.indicatorFrequencies[id] * weights[id], 0);
}

function isConsecutive(left: string, right: string): boolean {
  return getIsoDateDayDiff(left, right) === 1;
}

export function selectPredictionPeak(
  candidates: DailyQimenFeatures[],
  weights: IndicatorWeightMap,
): PredictionPeak | null {
  if (candidates.length === 0) return null;

  const scored = [...candidates]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({ ...day, score: scoreDailyFeatures(day, weights), isPeak: false }));
  const maxScore = Math.max(...scored.map((day) => day.score));
  if (maxScore <= 0) return null;

  const anchor = scored.findIndex((day) => day.score === maxScore);
  const threshold = maxScore * 0.85;
  let start = anchor;
  let end = anchor;

  while (
    start > 0 &&
    scored[start - 1].score >= threshold &&
    isConsecutive(scored[start - 1].date, scored[start].date)
  )
    start -= 1;
  while (
    end < scored.length - 1 &&
    scored[end + 1].score >= threshold &&
    isConsecutive(scored[end].date, scored[end + 1].date)
  )
    end += 1;

  const center = (start + end) / 2;
  let predictedIndex = start;
  for (let index = start + 1; index <= end; index += 1) {
    if (
      scored[index].score > scored[predictedIndex].score ||
      (scored[index].score === scored[predictedIndex].score &&
        Math.abs(index - center) < Math.abs(predictedIndex - center))
    ) {
      predictedIndex = index;
    }
  }

  const peakDays = scored.slice(start, end + 1).map((day) => ({ ...day, isPeak: true }));
  const days = scored.map((day, index) => ({ ...day, isPeak: index >= start && index <= end }));

  return {
    predictedDate: scored[predictedIndex].date,
    rangeStart: peakDays[0].date,
    rangeEnd: peakDays.at(-1)!.date,
    score: maxScore,
    days,
  };
}

export function meanCalibrationError(
  examples: CalibrationExample[],
  weights: IndicatorWeightMap,
): number {
  if (examples.length === 0) return Number.POSITIVE_INFINITY;
  const errors = examples.map((example) => {
    const peak = selectPredictionPeak(example.candidates, weights);
    return peak ? getIsoDateDayDiff(peak.predictedDate, example.actualDate) : 46;
  });
  return errors.reduce((sum, error) => sum + error, 0) / errors.length;
}

function weightDeviation(weights: IndicatorWeightMap, base: IndicatorWeightMap): number {
  return INDICATOR_IDS.reduce((sum, id) => sum + Math.abs(weights[id] - base[id]), 0);
}

export function calibrateWeights(
  examples: CalibrationExample[],
  baseWeights: IndicatorWeightMap,
  multipliers: number[] = [0.5, 1, 1.5],
): IndicatorWeightMap {
  if (examples.length === 0) return { ...baseWeights };

  let best = { ...baseWeights };
  let bestError = meanCalibrationError(examples, best);
  for (let pass = 0; pass < 2; pass += 1) {
    for (const id of INDICATOR_IDS) {
      let coordinateBest = best;
      let coordinateError = bestError;
      let coordinateDeviation = weightDeviation(best, baseWeights);

      for (const multiplier of multipliers) {
        const candidate = { ...best, [id]: baseWeights[id] * multiplier };
        const error = meanCalibrationError(examples, candidate);
        const deviation = weightDeviation(candidate, baseWeights);
        if (
          error < coordinateError ||
          (error === coordinateError && deviation < coordinateDeviation)
        ) {
          coordinateBest = candidate;
          coordinateError = error;
          coordinateDeviation = deviation;
        }
      }
      best = coordinateBest;
      bestError = coordinateError;
    }
  }

  return best;
}

export function selectCandidateRadius(
  candidates: RadiusCalibrationSet[],
  baseWeights: IndicatorWeightMap = DEFAULT_INDICATOR_WEIGHTS,
): number {
  if (candidates.length === 0) return 1;

  let bestRadius = candidates[0].radius;
  let bestError = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    if (candidate.examples.length === 0) continue;
    const weights =
      candidate.examples.length >= 3
        ? calibrateWeights(candidate.examples, baseWeights)
        : baseWeights;
    const error = meanCalibrationError(candidate.examples, weights);
    if (error < bestError || (error === bestError && candidate.radius < bestRadius)) {
      bestRadius = candidate.radius;
      bestError = error;
    }
  }

  return bestRadius;
}
