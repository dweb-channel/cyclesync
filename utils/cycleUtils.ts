/**
 * 周期计算工具函数
 * 处理经期周期相关的核心计算逻辑
 */

import { CycleEvent, Phase } from '../types';
import { parseDate, addDays } from './dateUtils';
import {
  DAYS_BEFORE_OVULATION,
  FERTILE_WINDOW_START,
  FERTILE_WINDOW_END,
  MIN_VALID_CYCLE_LENGTH,
  MAX_VALID_CYCLE_LENGTH,
  MS_PER_DAY,
} from '../constants/cycle.constants';

/**
 * 获取排序后的经期开始日期列表
 * @param events - 所有周期事件
 * @param order - 排序方向，'asc' 升序，'desc' 降序（默认）
 * @returns 排序后的经期开始日期数组
 * @example
 * const dates = getSortedPeriodStarts(events, 'desc');
 * // 返回最新日期在前的数组
 */
export function getSortedPeriodStarts(
  events: CycleEvent[],
  order: 'asc' | 'desc' = 'desc'
): Date[] {
  const starts = events
    .filter(e => e.type === 'period_start')
    .map(e => parseDate(e.date));

  return order === 'asc'
    ? starts.sort((a, b) => a.getTime() - b.getTime())
    : starts.sort((a, b) => b.getTime() - a.getTime());
}

/**
 * 计算平均周期长度
 * 仅统计有效周期（15-60天）的平均值
 * @param periodStarts - 经期开始日期数组
 * @param defaultLength - 数据不足时返回的默认值
 * @returns 计算出的平均周期长度（天）
 * @example
 * calculateAvgCycleLength([d1, d2, d3], 28) // 根据间隔计算平均值
 */
export function calculateAvgCycleLength(
  periodStarts: Date[],
  defaultLength: number
): number {
  if (periodStarts.length < 2) return defaultLength;

  const sorted = [...periodStarts].sort((a, b) => a.getTime() - b.getTime());
  let totalDays = 0;
  let count = 0;

  for (let i = 1; i < sorted.length; i++) {
    const diff = Math.floor((sorted[i].getTime() - sorted[i - 1].getTime()) / MS_PER_DAY);
    if (diff > MIN_VALID_CYCLE_LENGTH && diff < MAX_VALID_CYCLE_LENGTH) {
      totalDays += diff;
      count++;
    }
  }

  return count > 0 ? Math.round(totalDays / count) : defaultLength;
}

/**
 * 计算下次经期预计日期
 * @param lastPeriodStart - 最近一次经期开始日期
 * @param cycleLength - 周期长度（天）
 * @returns 预计下次经期日期，若无数据则返回 null
 */
export function calculateNextPeriodDate(
  lastPeriodStart: Date | null,
  cycleLength: number
): Date | null {
  if (!lastPeriodStart) return null;
  return addDays(lastPeriodStart, cycleLength);
}

/**
 * 计算距离下次经期的天数
 * @param lastPeriodStart - 最近一次经期开始日期
 * @param cycleLength - 周期长度（天）
 * @returns 剩余天数，若无数据则返回 null
 */
export function daysUntilNextPeriod(
  lastPeriodStart: Date | null,
  cycleLength: number
): number | null {
  const nextDate = calculateNextPeriodDate(lastPeriodStart, cycleLength);
  if (!nextDate) return null;

  return Math.ceil((nextDate.getTime() - new Date().getTime()) / MS_PER_DAY);
}

/**
 * 计算当前周期天数（从最近经期开始算起）
 * @param lastPeriodStart - 最近一次经期开始日期
 * @returns 当前是周期的第几天（从 1 开始）
 */
export function calculateCycleDay(lastPeriodStart: Date | null): number {
  if (!lastPeriodStart) return 1;
  const diffTime = Math.abs(new Date().getTime() - lastPeriodStart.getTime());
  return Math.floor(diffTime / MS_PER_DAY) + 1;
}

/**
 * 判断某天是否在受孕窗口内
 * 受孕窗口：排卵日前 4 天到排卵日后 1 天
 * @param cycleDay - 周期第几天
 * @param cycleLength - 周期长度
 * @returns 是否在受孕窗口
 * @example
 * isInFertileWindow(14, 28) // true，第 14 天是排卵日
 */
export function isInFertileWindow(
  cycleDay: number,
  cycleLength: number
): boolean {
  const ovulationDay = cycleLength - DAYS_BEFORE_OVULATION;
  return (
    cycleDay >= ovulationDay - FERTILE_WINDOW_START &&
    cycleDay <= ovulationDay + FERTILE_WINDOW_END
  );
}

/**
 * 根据周期天数计算当前所处阶段
 * @param cycleDay - 周期第几天
 * @param periodLength - 经期长度（天）
 * @param cycleLength - 周期长度（天）
 * @returns 当前阶段（月经期/卵泡期/排卵期/黄体期）
 * @example
 * calculatePhase(14, 5, 28) // Phase.Ovulation
 */
export function calculatePhase(
  cycleDay: number,
  periodLength: number,
  cycleLength: number
): Phase {
  if (cycleDay <= periodLength) {
    return Phase.Menstrual;
  }

  const ovulationDay = cycleLength - DAYS_BEFORE_OVULATION;

  if (cycleDay < ovulationDay) {
    return Phase.Follicular;
  }
  if (cycleDay === ovulationDay) {
    return Phase.Ovulation;
  }
  return Phase.Luteal;
}

/**
 * 获取阶段对应的健康提示翻译 key
 * @param phase - 周期阶段
 * @returns 翻译文件中的 key
 */
export function getPhaseTipKey(phase: Phase): string {
  const tipMap: Record<Phase, string> = {
    [Phase.Menstrual]: 'tip_menstrual',
    [Phase.Follicular]: 'tip_follicular',
    [Phase.Ovulation]: 'tip_ovulation',
    [Phase.Luteal]: 'tip_luteal',
  };
  return tipMap[phase] || '';
}
