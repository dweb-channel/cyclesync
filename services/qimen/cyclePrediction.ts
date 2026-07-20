import type { CycleEvent, QimenPanStyle } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { DEFAULT_INDICATOR_WEIGHTS, type IndicatorWeightMap } from './cycleIndicators';
import {
  aggregateCandidateDates,
  type DailyQimenFeatures,
  type PalaceProvider,
} from './dailyFeatures';
import {
  calibrateWeights,
  selectCandidateRadius,
  selectPredictionPeak,
  type CalibrationExample,
  type ScoredQimenDay,
} from './predictionCore';
import {
  buildWalkForwardFolds,
  calculateBacktestMetrics,
  calculateBaselineDate,
  calculateConditionalCycleLength,
  createCycleCenteredDates,
  evaluateAccuracyGate,
  getIsoDateDayDiff,
  type BacktestObservation,
  type QimenBacktestMetrics,
} from './predictionMetrics';
import {
  createLateCalibrationExamples,
  createLatePrediction,
  runLateBacktest,
} from './lateCyclePrediction';
import type {
  QimenCyclePrediction,
  QimenCycleResult,
  QimenPredictionConfidence,
  QimenPredictionOptions,
} from './cyclePredictionTypes';
import { QIMEN_CYCLE_MODEL_VERSION } from './cyclePredictionTypes';

const CANDIDATE_RADIUS_OPTIONS = [1, 2, 3, 4, 5, 7] as const;
const MIN_CALIBRATION_CYCLES = 3;

function getPeriodStarts(events: CycleEvent[]): string[] {
  return [
    ...new Set(events.filter((event) => event.type === 'period_start').map((event) => event.date)),
  ].sort();
}

function isValidCycle(previous: string, current: string): boolean {
  const days = getIsoDateDayDiff(previous, current);
  return days >= 15 && days <= 60;
}

function createFeatureReader(
  panStyle: QimenPanStyle,
  getPalaces?: PalaceProvider,
): (dates: string[]) => DailyQimenFeatures[] {
  const cache = new Map<string, DailyQimenFeatures>();
  return (dates) =>
    dates.map((date) => {
      const cached = cache.get(date);
      if (cached) return cached;
      const features = aggregateCandidateDates([date], panStyle, getPalaces)[0];
      cache.set(date, features);
      return features;
    });
}

function createCalibrationExamples(
  starts: string[],
  readFeatures: (dates: string[]) => DailyQimenFeatures[],
  radius: number,
): CalibrationExample[] {
  const examples: CalibrationExample[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    if (!isValidCycle(starts[index - 1], starts[index])) continue;
    const previousStarts = starts.slice(0, index);
    const dates = createCycleCenteredDates(previousStarts, starts[index - 1], radius, null);
    examples.push({ actualDate: starts[index], candidates: readFeatures(dates) });
  }
  return examples;
}

function calibrateRadius(
  starts: string[],
  readFeatures: (dates: string[]) => DailyQimenFeatures[],
): number {
  const validCycles = starts.slice(1).filter((date, index) => isValidCycle(starts[index], date));
  if (validCycles.length < MIN_CALIBRATION_CYCLES) return 1;

  return selectCandidateRadius(
    CANDIDATE_RADIUS_OPTIONS.map((radius) => ({
      radius,
      examples: createCalibrationExamples(starts, readFeatures, radius),
    })),
    DEFAULT_INDICATOR_WEIGHTS,
  );
}

function createInitialModel(
  starts: string[],
  previousStart: string,
  readFeatures: (dates: string[]) => DailyQimenFeatures[],
) {
  const radius = calibrateRadius(starts, readFeatures);
  const examples = createCalibrationExamples(starts, readFeatures, radius);
  const weights: IndicatorWeightMap =
    examples.length >= MIN_CALIBRATION_CYCLES
      ? calibrateWeights(examples, DEFAULT_INDICATOR_WEIGHTS)
      : DEFAULT_INDICATOR_WEIGHTS;
  const dates = createCycleCenteredDates(starts, previousStart, radius, null);
  return {
    examples,
    peak: selectPredictionPeak(readFeatures(dates), weights),
  };
}

function runWalkForwardBacktest(
  starts: string[],
  readFeatures: (dates: string[]) => DailyQimenFeatures[],
): QimenBacktestMetrics | null {
  const observations: BacktestObservation[] = [];

  for (const fold of buildWalkForwardFolds(starts)) {
    if (!isValidCycle(fold.previousStart, fold.actualDate)) continue;
    const { peak } = createInitialModel(fold.trainingStarts, fold.previousStart, readFeatures);
    observations.push({
      actualDate: fold.actualDate,
      qimenDate: peak?.predictedDate ?? null,
      baselineDate: calculateBaselineDate(fold.trainingStarts),
    });
  }

  return observations.length > 0 ? calculateBacktestMetrics(observations) : null;
}

function getConfidence(metrics: QimenBacktestMetrics | null): QimenPredictionConfidence {
  if (!metrics || metrics.folds < 6) return 'insufficient';
  return evaluateAccuracyGate(metrics) ? 'validated' : 'experimental';
}

function getDisplayDays(days: ScoredQimenDay[], predictedDate: string): ScoredQimenDay[] {
  const index = days.findIndex((day) => day.date === predictedDate);
  return days.slice(Math.max(0, index - 7), index + 8);
}

export function predictQimenCycle(
  events: CycleEvent[],
  panStyle: QimenPanStyle,
  options: QimenPredictionOptions = {},
): QimenCycleResult | null {
  const starts = getPeriodStarts(events);
  if (starts.length === 0) return null;

  const readFeatures = createFeatureReader(panStyle, options.getPalaces);
  const initialModelCache = new Map<string, ReturnType<typeof createInitialModel>>();
  const getInitialModel = (history: string[], previousStart: string) => {
    const key = `${history.join('|')}::${previousStart}`;
    const cached = initialModelCache.get(key);
    if (cached) return cached;
    const model = createInitialModel(history, previousStart, readFeatures);
    initialModelCache.set(key, model);
    return model;
  };
  const predictInitial = (history: string[], previousStart: string) =>
    getInitialModel(history, previousStart).peak;
  const today = options.today ?? new Date();
  const lastPeriodStart = starts.at(-1)!;
  const todayIso = formatDate(today);
  const elapsedCycleDay =
    todayIso >= lastPeriodStart ? getIsoDateDayDiff(lastPeriodStart, todayIso) : 0;
  if (elapsedCycleDay > 60) {
    return { status: 'overdue', lastPeriodStart };
  }

  const { examples: initialExamples, peak: initialPeak } = getInitialModel(starts, lastPeriodStart);
  if (!initialPeak) return { status: 'no-signal', lastPeriodStart };

  const lateExamples = createLateCalibrationExamples(starts, readFeatures, predictInitial);

  const mode: QimenCyclePrediction['mode'] =
    todayIso > initialPeak.predictedDate ? 'late-reforecast' : 'initial';
  const latePrediction =
    mode === 'late-reforecast'
      ? createLatePrediction(
          starts,
          lastPeriodStart,
          elapsedCycleDay,
          today,
          readFeatures,
          lateExamples,
        )
      : null;
  const calibrationExamples = latePrediction?.examples ?? initialExamples;
  const peak = latePrediction?.peak ?? initialPeak;
  if (!peak) return { status: 'no-signal', lastPeriodStart };

  const metrics = runWalkForwardBacktest(starts, readFeatures);
  const lateMetrics = runLateBacktest(
    starts,
    readFeatures,
    (history) => createLateCalibrationExamples(history, readFeatures, predictInitial),
    predictInitial,
  );
  const peakDays = peak.days.filter((day) => day.isPeak).map((day) => day.date);
  const range =
    peak.rangeStart === peak.rangeEnd ? peak.rangeStart : `${peak.rangeStart} 至 ${peak.rangeEnd}`;

  return {
    modelVersion: QIMEN_CYCLE_MODEL_VERSION,
    predictedDate: peak.predictedDate,
    rangeStart: peak.rangeStart,
    rangeEnd: peak.rangeEnd,
    confidence: getConfidence(metrics),
    mode,
    score: Math.round(peak.score * 10) / 10,
    sampleCycles: calibrationExamples.length,
    days: getDisplayDays(peak.days, peak.predictedDate),
    peakDays,
    summary: `奇门主峰位于 ${range}`,
    metrics,
    lateMetrics,
  };
}

export {
  buildWalkForwardFolds,
  calibrateWeights,
  calculateBacktestMetrics,
  calculateConditionalCycleLength,
  createCycleCenteredDates,
  evaluateAccuracyGate,
  getIsoDateDayDiff,
  selectCandidateRadius,
  selectPredictionPeak,
};
export type { ScoredQimenDay } from './predictionCore';
export type {
  QimenCyclePrediction,
  QimenCycleResult,
  QimenCycleUnavailable,
  QimenPredictionConfidence,
  QimenPredictionMode,
  QimenPredictionOptions,
} from './cyclePredictionTypes';
