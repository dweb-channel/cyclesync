import { useMemo } from 'react';
import { CycleEvent, Phase, UserSettings, AiCyclePrediction } from '../types';
import {
  getSortedPeriodStarts,
  calculateAvgCycleLength,
  calculateAvgPeriodLength,
  calculateCycleDay,
  calculatePhase,
} from '../utils/cycleUtils';

interface UseCycleCalculationReturn {
  cycleDay: number;
  currentPhase: Phase;
  calculatedAvgCycleLength: number;
  calculatedAvgPeriodLength: number;
  periodLengthCycleCount: number;
  cycleLengthCycleCount: number;
  sortedPeriodStarts: Date[];
  lastPeriodStart: Date | null;
}

export function useCycleCalculation(
  events: CycleEvent[],
  settings: UserSettings,
  prediction?: AiCyclePrediction
): UseCycleCalculationReturn {
  // 使用公共工具函数获取排序后的经期开始日期 - 遵循 DRY 原则
  const sortedPeriodStarts = useMemo(
    () => getSortedPeriodStarts(events, 'desc'),
    [events]
  );

  const lastPeriodStart = sortedPeriodStarts[0] ?? null;

  // 使用 useMemo 替代 IIFE - 性能优化
  const { calculatedAvgCycleLength, cycleLengthCycleCount } = useMemo(() => {
    // AI 预测优先
    if (prediction?.predictedCycleLength) {
      return { calculatedAvgCycleLength: prediction.predictedCycleLength, cycleLengthCycleCount: 0 };
    }

    const ascendingStarts = getSortedPeriodStarts(events, 'asc');
    const count = ascendingStarts.length >= 2 ? ascendingStarts.length - 1 : 0;
    return {
      calculatedAvgCycleLength: calculateAvgCycleLength(ascendingStarts, settings.avgCycleLength),
      cycleLengthCycleCount: count,
    };
  }, [events, settings.avgCycleLength, prediction?.predictedCycleLength]);

  // 平均经期长度计算
  const { calculatedAvgPeriodLength, periodLengthCycleCount } = useMemo(() => {
    const result = calculateAvgPeriodLength(events, settings.avgPeriodLength);
    return {
      calculatedAvgPeriodLength: result.avg,
      periodLengthCycleCount: result.count,
    };
  }, [events, settings.avgPeriodLength]);

  // 周期天数计算
  const cycleDay = useMemo(
    () => calculateCycleDay(lastPeriodStart),
    [lastPeriodStart]
  );

  // 当前阶段计算
  const currentPhase = useMemo(
    () => {
      if (!lastPeriodStart) return Phase.Follicular;
      return calculatePhase(cycleDay, settings.avgPeriodLength, calculatedAvgCycleLength);
    },
    [cycleDay, settings.avgPeriodLength, calculatedAvgCycleLength, lastPeriodStart]
  );

  return {
    cycleDay,
    currentPhase,
    calculatedAvgCycleLength,
    calculatedAvgPeriodLength,
    periodLengthCycleCount,
    cycleLengthCycleCount,
    sortedPeriodStarts,
    lastPeriodStart,
  };
}
