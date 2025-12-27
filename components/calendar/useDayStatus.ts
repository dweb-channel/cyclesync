import { useCallback, useMemo } from 'react';
import { CycleEvent, UserSettings, AiCyclePrediction } from '../../types';
import { formatDate, parseDate } from '../../utils/dateUtils';
import { getSortedPeriodStarts } from '../../utils/cycleUtils';
import {
  DAYS_BEFORE_OVULATION,
  FERTILE_WINDOW_START,
  FERTILE_WINDOW_END,
  MS_PER_DAY,
  PERIOD_END_TOLERANCE_DAYS,
} from '../../constants/cycle.constants';

interface PeriodRange {
  start: Date;
  end: Date;
  actualLength: number;
}

export type DayStatusType =
  | 'start'
  | 'end'
  | 'period'
  | 'predicted-period'
  | 'ovulation'
  | 'fertile'
  | null;

export interface DayStatus {
  type: DayStatusType;
  isAi: boolean;
  hasLog: boolean;
}

interface StatusResult {
  type: DayStatusType;
  isAi: boolean;
}

// ============ 策略函数 ============

/**
 * 策略1: 检查实际经期范围（基于 period_start 和 period_end 事件）
 */
function checkActualPeriodRange(
  date: Date,
  periodRanges: PeriodRange[],
  startEvent: CycleEvent | undefined,
  endEvent: CycleEvent | undefined
): StatusResult | null {
  const matchingRange = periodRanges.find(range =>
    date.getTime() >= range.start.getTime() &&
    date.getTime() <= range.end.getTime()
  );

  // 精确的开始日/结束日优先
  if (startEvent) return { type: 'start', isAi: false };
  if (endEvent) return { type: 'end', isAi: false };
  if (matchingRange) return { type: 'period', isAi: false };

  return null;
}

/**
 * 策略2: AI 预测的经期和排卵窗口
 */
function checkAiPrediction(
  date: Date,
  prediction: AiCyclePrediction | null | undefined,
  lastPeriod: Date | undefined,
  settings: UserSettings
): StatusResult | null {
  if (!prediction?.nextPeriodDate) return null;

  const predictedStart = parseDate(prediction.nextPeriodDate);

  // 确保预测日期在最后一次经期之后
  if (lastPeriod && predictedStart.getTime() <= lastPeriod.getTime()) {
    return null;
  }

  const diffFromPredicted = Math.floor(
    (date.getTime() - predictedStart.getTime()) / MS_PER_DAY
  );

  // 在预测的经期范围内
  if (diffFromPredicted >= 0 && diffFromPredicted < settings.avgPeriodLength) {
    return { type: 'predicted-period', isAi: true };
  }

  // 计算排卵和受孕窗口
  const daysUntilNextStart = Math.ceil(
    (predictedStart.getTime() - date.getTime()) / MS_PER_DAY
  );

  const fertileResult = checkFertileWindow(daysUntilNextStart);
  if (fertileResult) {
    return { type: fertileResult, isAi: true };
  }

  return null;
}

/**
 * 策略3: 基于最后经期的数学回退计算
 */
function checkMathFallback(
  date: Date,
  lastPeriod: Date | undefined,
  settings: UserSettings
): StatusResult | null {
  if (!lastPeriod) return null;

  const diff = Math.floor((date.getTime() - lastPeriod.getTime()) / MS_PER_DAY);
  const cycleDay = diff + 1;
  const predictedOvulationDay = settings.avgCycleLength - DAYS_BEFORE_OVULATION;

  if (cycleDay === predictedOvulationDay) {
    return { type: 'ovulation', isAi: false };
  }

  if (
    cycleDay >= predictedOvulationDay - FERTILE_WINDOW_START &&
    cycleDay <= predictedOvulationDay + FERTILE_WINDOW_END
  ) {
    return { type: 'fertile', isAi: false };
  }

  return null;
}

/**
 * 策略4: 未来周期投影
 */
function checkFutureProjection(
  date: Date,
  latestPeriod: Date | undefined,
  settings: UserSettings
): StatusResult | null {
  if (!latestPeriod || date.getTime() <= latestPeriod.getTime()) {
    return null;
  }

  const diffTotal = Math.floor(
    (date.getTime() - latestPeriod.getTime()) / MS_PER_DAY
  );
  const cycleMod = diffTotal % settings.avgCycleLength;
  const projectedCycleDay = cycleMod + 1;

  if (diffTotal >= settings.avgCycleLength && projectedCycleDay <= settings.avgPeriodLength) {
    return { type: 'predicted-period', isAi: false };
  }

  return null;
}

/**
 * 通用: 检查受孕窗口（排卵日或受孕期）
 */
function checkFertileWindow(daysUntilNextStart: number): 'ovulation' | 'fertile' | null {
  if (daysUntilNextStart === DAYS_BEFORE_OVULATION) {
    return 'ovulation';
  }

  if (
    daysUntilNextStart >= DAYS_BEFORE_OVULATION - FERTILE_WINDOW_START &&
    daysUntilNextStart <= DAYS_BEFORE_OVULATION + FERTILE_WINDOW_END
  ) {
    return 'fertile';
  }

  return null;
}

/**
 * 检查日期是否有日志记录
 */
function checkHasLog(
  startEvent: CycleEvent | undefined,
  endEvent: CycleEvent | undefined,
  symptomEvent: CycleEvent | undefined
): boolean {
  return (
    !!symptomEvent ||
    !!startEvent?.note ||
    (startEvent?.symptoms?.length ?? 0) > 0 ||
    !!endEvent?.note ||
    (endEvent?.symptoms?.length ?? 0) > 0
  );
}

// ============ 主 Hook ============

/**
 * 日期状态计算 Hook
 * 使用策略模式简化复杂的条件判断
 */
export function useDayStatus(
  events: CycleEvent[],
  settings: UserSettings,
  prediction?: AiCyclePrediction | null
) {
  // 计算实际经期范围（基于 period_start 和 period_end 事件）
  const periodRanges = useMemo((): PeriodRange[] => {
    const starts = events
      .filter(e => e.type === 'period_start')
      .map(e => parseDate(e.date))
      .sort((a, b) => a.getTime() - b.getTime());

    const ends = events
      .filter(e => e.type === 'period_end')
      .map(e => parseDate(e.date))
      .sort((a, b) => a.getTime() - b.getTime());

    return starts.map(startDate => {
      const matchingEnd = ends.find(endDate =>
        endDate.getTime() >= startDate.getTime() &&
        Math.floor((endDate.getTime() - startDate.getTime()) / MS_PER_DAY) <= settings.avgPeriodLength + PERIOD_END_TOLERANCE_DAYS
      );

      if (matchingEnd) {
        const actualLength = Math.floor((matchingEnd.getTime() - startDate.getTime()) / MS_PER_DAY) + 1;
        return { start: startDate, end: matchingEnd, actualLength };
      }

      const defaultEnd = new Date(startDate.getTime() + (settings.avgPeriodLength - 1) * MS_PER_DAY);
      return { start: startDate, end: defaultEnd, actualLength: settings.avgPeriodLength };
    });
  }, [events, settings.avgPeriodLength]);

  const getDayStatus = useCallback((date: Date): DayStatus => {
    const dateStr = formatDate(date);

    // 查找当天的事件
    const startEvent = events.find(e => e.date === dateStr && e.type === 'period_start');
    const endEvent = events.find(e => e.date === dateStr && e.type === 'period_end');
    const symptomEvent = events.find(e => e.date === dateStr && e.type === 'symptom');

    const hasLog = checkHasLog(startEvent, endEvent, symptomEvent);
    const sortedStarts = getSortedPeriodStarts(events, 'desc');
    const lastPeriod = sortedStarts.find(d => d.getTime() <= date.getTime());
    const latestPeriod = sortedStarts[0];

    // 按优先级执行策略
    const result =
      checkActualPeriodRange(date, periodRanges, startEvent, endEvent) ||
      checkAiPrediction(date, prediction, lastPeriod, settings) ||
      checkMathFallback(date, lastPeriod, settings) ||
      checkFutureProjection(date, latestPeriod, settings) ||
      { type: null, isAi: false };

    return { type: result.type, isAi: result.isAi, hasLog };
  }, [events, settings, prediction, periodRanges]);

  return { getDayStatus };
}
