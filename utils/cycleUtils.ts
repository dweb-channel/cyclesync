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
 * 计算平均经期长度
 * 匹配同周期的 period_start / period_end 事件对，计算天数差
 * @param events - 所有周期事件
 * @param defaultLength - 数据不足时返回的默认值
 * @returns { avg: 平均经期长度, count: 有效配对数 }
 */
export function calculateAvgPeriodLength(
  events: CycleEvent[],
  defaultLength: number
): { avg: number; count: number } {
  const starts = events
    .filter(e => e.type === 'period_start')
    .map(e => parseDate(e.date))
    .sort((a, b) => a.getTime() - b.getTime());

  const ends = events
    .filter(e => e.type === 'period_end')
    .map(e => parseDate(e.date))
    .sort((a, b) => a.getTime() - b.getTime());

  if (starts.length === 0 || ends.length === 0) {
    return { avg: defaultLength, count: 0 };
  }

  let totalDays = 0;
  let count = 0;

  // 为每个 start 找到最近的、在其之后的 end（且在下一个 start 之前）
  for (let i = 0; i < starts.length; i++) {
    const start = starts[i];
    const nextStart = i + 1 < starts.length ? starts[i + 1] : null;

    const matchedEnd = ends.find(end => {
      const afterStart = end.getTime() >= start.getTime();
      const beforeNextStart = !nextStart || end.getTime() < nextStart.getTime();
      return afterStart && beforeNextStart;
    });

    if (matchedEnd) {
      const diff = Math.ceil(
        (matchedEnd.getTime() - start.getTime()) / MS_PER_DAY
      ) + 1; // 含首尾两天
      // 过滤异常值：<1天 或 >15天
      if (diff >= 1 && diff <= 15) {
        totalDays += diff;
        count++;
      }
    }
  }

  return {
    avg: count > 0 ? Math.round(totalDays / count) : defaultLength,
    count,
  };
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
