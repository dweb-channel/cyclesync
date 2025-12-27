import { useMemo } from 'react';
import { CycleEvent, Phase, UserSettings, AiCyclePrediction } from '../types';
import {
  getSortedPeriodStarts,
  calculateAvgCycleLength,
  calculateCycleDay,
  calculatePhase,
} from '../utils/cycleUtils';

interface UseCycleCalculationReturn {
  cycleDay: number;
  currentPhase: Phase;
  calculatedAvgCycleLength: number;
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
  const calculatedAvgCycleLength = useMemo(() => {
    // AI 预测优先
    if (prediction?.predictedCycleLength) {
      return prediction.predictedCycleLength;
    }

    const ascendingStarts = getSortedPeriodStarts(events, 'asc');
    return calculateAvgCycleLength(ascendingStarts, settings.avgCycleLength);
  }, [events, settings.avgCycleLength, prediction?.predictedCycleLength]);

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
    sortedPeriodStarts,
    lastPeriodStart,
  };
}
