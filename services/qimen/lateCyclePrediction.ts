import { addDays, parseDate } from '../../utils/dateUtils';
import { DEFAULT_INDICATOR_WEIGHTS } from './cycleIndicators';
import type { DailyQimenFeatures } from './dailyFeatures';
import {
  calibrateWeights,
  selectPredictionPeak,
  type CalibrationExample,
  type PredictionPeak,
} from './predictionCore';
import {
  buildWalkForwardFolds,
  calculateBacktestMetrics,
  calculateConditionalCycleLength,
  createCycleDayCenteredDates,
  getIsoDateDayDiff,
  type BacktestObservation,
  type QimenBacktestMetrics,
} from './predictionMetrics';

const LATE_WINDOW_RADIUS = 1;
const MIN_CALIBRATION_CYCLES = 3;

type FeatureReader = (dates: string[]) => DailyQimenFeatures[];
type LateExampleFactory = (starts: string[]) => CalibrationExample[];
type InitialPredictor = (trainingStarts: string[], previousStart: string) => PredictionPeak | null;

function weightsFor(examples: CalibrationExample[]) {
  return examples.length >= MIN_CALIBRATION_CYCLES
    ? calibrateWeights(examples, DEFAULT_INDICATOR_WEIGHTS, [0, 0.5, 1, 1.5, 2])
    : DEFAULT_INDICATOR_WEIGHTS;
}

export function createLatePrediction(
  starts: string[],
  lastPeriodStart: string,
  elapsedCycleDay: number,
  today: Date,
  readFeatures: FeatureReader,
  examples: CalibrationExample[],
): { peak: PredictionPeak | null; examples: CalibrationExample[] } {
  const dates = createCycleDayCenteredDates(
    lastPeriodStart,
    calculateConditionalCycleLength(starts, elapsedCycleDay),
    LATE_WINDOW_RADIUS,
    today,
  );
  return {
    peak: selectPredictionPeak(readFeatures(dates), weightsFor(examples)),
    examples,
  };
}

export function createLateCalibrationExamples(
  starts: string[],
  readFeatures: FeatureReader,
  predictInitial: InitialPredictor,
): CalibrationExample[] {
  const examples: CalibrationExample[] = [];

  for (const fold of buildWalkForwardFolds(starts)) {
    const cycleLength = getIsoDateDayDiff(fold.previousStart, fold.actualDate);
    if (cycleLength < 15 || cycleLength > 60) continue;

    const initialPeak = predictInitial(fold.trainingStarts, fold.previousStart);
    if (!initialPeak || initialPeak.predictedDate >= fold.actualDate) continue;

    const elapsedCycleDay = getIsoDateDayDiff(fold.previousStart, initialPeak.predictedDate) + 1;
    const dates = createCycleDayCenteredDates(
      fold.previousStart,
      calculateConditionalCycleLength(fold.trainingStarts, elapsedCycleDay),
      LATE_WINDOW_RADIUS,
      addDays(parseDate(fold.previousStart), elapsedCycleDay),
    );
    examples.push({ actualDate: fold.actualDate, candidates: readFeatures(dates) });
  }

  return examples;
}

export function runLateBacktest(
  starts: string[],
  readFeatures: FeatureReader,
  createLateExamples: LateExampleFactory,
  predictInitial: InitialPredictor,
): QimenBacktestMetrics | null {
  const observations: BacktestObservation[] = [];

  for (const fold of buildWalkForwardFolds(starts)) {
    const cycleLength = getIsoDateDayDiff(fold.previousStart, fold.actualDate);
    if (cycleLength < 15 || cycleLength > 60) continue;

    const initialPeak = predictInitial(fold.trainingStarts, fold.previousStart);
    if (!initialPeak || initialPeak.predictedDate >= fold.actualDate) continue;

    const elapsedCycleDay = getIsoDateDayDiff(fold.previousStart, initialPeak.predictedDate) + 1;
    const lateExamples = createLateExamples(fold.trainingStarts);
    const lateDates = createCycleDayCenteredDates(
      fold.previousStart,
      calculateConditionalCycleLength(fold.trainingStarts, elapsedCycleDay),
      LATE_WINDOW_RADIUS,
      addDays(parseDate(fold.previousStart), elapsedCycleDay),
    );
    const latePeak = selectPredictionPeak(readFeatures(lateDates), weightsFor(lateExamples));
    observations.push({
      actualDate: fold.actualDate,
      qimenDate: latePeak?.predictedDate ?? null,
      baselineDate: initialPeak.predictedDate,
    });
  }

  return observations.length > 0 ? calculateBacktestMetrics(observations) : null;
}
