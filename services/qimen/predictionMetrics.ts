import { addDays, formatDate, parseDate } from '../../utils/dateUtils';

export interface WalkForwardFold {
  trainingStarts: string[];
  previousStart: string;
  actualDate: string;
}

export interface BacktestObservation {
  actualDate: string;
  qimenDate: string | null;
  baselineDate: string;
}

export interface QimenBacktestMetrics {
  folds: number;
  qimenMae: number;
  baselineMae: number;
  qimenWithin2Rate: number;
  baselineWithin2Rate: number;
}

export function getIsoDateDayDiff(left: string, right: string): number {
  const toUtc = (date: string) => {
    const [year, month, day] = date.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.abs(toUtc(right) - toUtc(left)) / (24 * 60 * 60 * 1000);
}

export function buildWalkForwardFolds(periodStarts: string[]): WalkForwardFold[] {
  const starts = [...new Set(periodStarts)].sort();
  const folds: WalkForwardFold[] = [];

  for (let index = 2; index < starts.length; index += 1) {
    folds.push({
      trainingStarts: starts.slice(0, index),
      previousStart: starts[index - 1],
      actualDate: starts[index],
    });
  }
  return folds;
}

export function calculateBacktestMetrics(
  observations: BacktestObservation[],
): QimenBacktestMetrics {
  const errors = observations.map((observation) => ({
    qimen: observation.qimenDate
      ? getIsoDateDayDiff(observation.actualDate, observation.qimenDate)
      : 46,
    baseline: getIsoDateDayDiff(observation.actualDate, observation.baselineDate),
  }));
  const folds = errors.length;
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / folds;

  return {
    folds,
    qimenMae: mean(errors.map((error) => error.qimen)),
    baselineMae: mean(errors.map((error) => error.baseline)),
    qimenWithin2Rate: mean(errors.map((error) => Number(error.qimen <= 2))),
    baselineWithin2Rate: mean(errors.map((error) => Number(error.baseline <= 2))),
  };
}

export function evaluateAccuracyGate(metrics: QimenBacktestMetrics): boolean {
  return (
    metrics.folds >= 6 &&
    metrics.qimenMae <= metrics.baselineMae * 0.85 &&
    metrics.qimenWithin2Rate >= metrics.baselineWithin2Rate
  );
}

export function calculateAverageCycleLength(trainingStarts: string[]): number {
  const starts = [...new Set(trainingStarts)].sort();
  const lengths: number[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    const length = getIsoDateDayDiff(starts[index - 1], starts[index]);
    if (length >= 15 && length <= 60) lengths.push(length);
  }
  return lengths.length > 0
    ? Math.round(lengths.reduce((sum, length) => sum + length, 0) / lengths.length)
    : 28;
}

export function calculateConditionalCycleLength(
  trainingStarts: string[],
  elapsedCycleDay: number,
): number {
  const starts = [...new Set(trainingStarts)].sort();
  const survivors: number[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    const length = getIsoDateDayDiff(starts[index - 1], starts[index]);
    if (length >= elapsedCycleDay && length <= 60) survivors.push(length);
  }
  if (survivors.length === 0) return elapsedCycleDay;

  survivors.sort((left, right) => left - right);
  const middle = Math.floor(survivors.length / 2);
  const median =
    survivors.length % 2 === 1
      ? survivors[middle]
      : (survivors[middle - 1] + survivors[middle]) / 2;
  return Math.max(elapsedCycleDay, Math.round(median));
}

export function createCycleDayCenteredDates(
  previousStart: string,
  centerCycleDay: number,
  radius: number,
  notBefore: Date | null = null,
): string[] {
  const first = addDays(parseDate(previousStart), Math.max(15, centerCycleDay - radius));
  const last = addDays(parseDate(previousStart), Math.min(60, centerCycleDay + radius));
  first.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);

  if (notBefore) {
    const floor = new Date(notBefore);
    floor.setHours(0, 0, 0, 0);
    if (floor > first) first.setTime(floor.getTime());
  }

  const dates: string[] = [];
  for (let date = first; date <= last; date = addDays(date, 1)) {
    dates.push(formatDate(date));
  }
  return dates;
}

export function createCycleCenteredDates(
  trainingStarts: string[],
  previousStart: string,
  radius: number,
  notBefore: Date | null = null,
): string[] {
  const center = calculateAverageCycleLength(trainingStarts);
  return createCycleDayCenteredDates(previousStart, center, radius, notBefore);
}

export function calculateBaselineDate(trainingStarts: string[]): string {
  const starts = [...new Set(trainingStarts)].sort();
  return formatDate(
    addDays(parseDate(starts.at(-1)!), calculateAverageCycleLength(trainingStarts)),
  );
}
