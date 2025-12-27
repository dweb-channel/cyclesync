/**
 * 经期边界检测逻辑
 * 从连续的经期数据中识别周期的开始和结束
 */

import { CycleEvent, ExternalPeriodDataEntry, UserSettings } from '../../types';
import { formatDate } from '../dateUtils';
import { toAppDate } from './dateHelpers';
import {
  NEW_CYCLE_GAP_DAYS,
  STRICT_MIN_CYCLE_LENGTH,
  STRICT_MAX_CYCLE_LENGTH,
  MS_PER_DAY,
} from '../../constants/cycle.constants';

interface PeriodBoundary {
  startTime: number;
  endTime: number;
}

interface DetectionResult {
  events: CycleEvent[];
  periodStartDates: string[];
}

/**
 * 从外部数据中检测经期边界并创建事件
 * @param periodData - 外部经期数据条目数组
 * @returns 检测到的事件和经期开始日期列表
 */
export function detectPeriodBoundaries(
  periodData: ExternalPeriodDataEntry[]
): DetectionResult {
  const events: CycleEvent[] = [];
  const flowTimestamps: number[] = [];
  const GAP_THRESHOLD = NEW_CYCLE_GAP_DAYS * MS_PER_DAY;

  // 收集所有有流量的日期时间戳
  periodData.forEach(entry => {
    const dateStr = toAppDate(entry.date);
    const timestamp = new Date(dateStr).getTime();

    if (entry.flow) {
      flowTimestamps.push(timestamp);
    }

    // 创建症状事件（如果有额外数据）
    const hasData = entry.notes || (entry.symptoms?.length ?? 0) > 0 || (entry.mood?.length ?? 0) > 0;
    if (hasData) {
      events.push({
        id: Math.random().toString(36).substr(2, 9),
        date: dateStr,
        type: 'symptom',
        note: entry.notes || '',
        symptoms: entry.symptoms || [],
        mood: entry.mood || [],
        flow: entry.flow
      });
    }
  });

  // 检测周期边界
  const uniqueSortedFlows = Array.from(new Set(flowTimestamps)).sort((a, b) => a - b);
  const periods = detectBoundaries(uniqueSortedFlows, GAP_THRESHOLD);
  const periodStartDates: string[] = [];

  // 创建 period_start 和 period_end 事件
  periods.forEach(period => {
    const startDateStr = formatDate(new Date(period.startTime));
    const endDateStr = formatDate(new Date(period.endTime));
    periodStartDates.push(startDateStr);

    events.push({
      id: `start_${period.startTime}`,
      date: startDateStr,
      type: 'period_start',
      flow: periodData.find(p => toAppDate(p.date) === startDateStr)?.flow
    });

    if (period.endTime !== period.startTime) {
      events.push({
        id: `end_${period.endTime}`,
        date: endDateStr,
        type: 'period_end',
        flow: periodData.find(p => toAppDate(p.date) === endDateStr)?.flow
      });
    }
  });

  return { events, periodStartDates };
}

/**
 * 从排序后的时间戳数组中检测周期边界
 */
function detectBoundaries(sortedTimestamps: number[], gapThreshold: number): PeriodBoundary[] {
  const periods: PeriodBoundary[] = [];
  let currentPeriodStart: number | null = null;

  sortedTimestamps.forEach((time, idx) => {
    const isStart = idx === 0 || (time - sortedTimestamps[idx - 1] > gapThreshold);

    if (isStart) {
      if (currentPeriodStart !== null && idx > 0) {
        periods.push({
          startTime: currentPeriodStart,
          endTime: sortedTimestamps[idx - 1]
        });
      }
      currentPeriodStart = time;
    }
  });

  if (currentPeriodStart !== null && sortedTimestamps.length > 0) {
    periods.push({
      startTime: currentPeriodStart,
      endTime: sortedTimestamps[sortedTimestamps.length - 1]
    });
  }

  return periods;
}

/**
 * 根据经期开始日期计算平均周期长度
 * @param periodStartDates - 经期开始日期数组（YYYY-MM-DD 格式）
 * @param currentAvg - 当前平均周期长度
 * @returns 新的平均周期长度
 */
export function calculateAvgCycleLength(
  periodStartDates: string[],
  currentAvg: number
): number {
  if (periodStartDates.length < 2) {
    return currentAvg;
  }

  const startTimes = periodStartDates.map(d => new Date(d).getTime());
  let totalDiff = 0;
  let count = 0;

  for (let i = 1; i < startTimes.length; i++) {
    const diff = (startTimes[i] - startTimes[i - 1]) / MS_PER_DAY;
    if (diff >= STRICT_MIN_CYCLE_LENGTH && diff <= STRICT_MAX_CYCLE_LENGTH) {
      totalDiff += diff;
      count++;
    }
  }

  return count > 0 ? Math.round(totalDiff / count) : currentAvg;
}
