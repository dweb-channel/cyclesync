import { describe, expect, it, vi } from 'vitest';
import type { QimenPalaceInfo } from '../../types';
import { QIMEN_SHICHEN_HOURS, aggregateDailyFeatures, createCandidateDates } from './dailyFeatures';

const tianruiGuiPalaces: QimenPalaceInfo[] = [
  {
    palace: 1,
    palaceName: '坎',
    earthStem: '戊',
    heavenStem: '癸',
    gate: '休门',
    star: '天芮',
    spirit: '值符',
    isEmpty: false,
    hasHorse: false,
  },
];

describe('dailyFeatures', () => {
  it('覆盖完整 12 时辰', () => {
    expect(QIMEN_SHICHEN_HOURS).toEqual([23, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
  });

  it('聚合每个指标在 12 时辰中的命中频率', () => {
    const getPalaces = vi.fn((date: Date) =>
      QIMEN_SHICHEN_HOURS.findIndex((hour) => hour === date.getHours()) < 6
        ? tianruiGuiPalaces
        : [],
    );

    const result = aggregateDailyFeatures(new Date(2026, 6, 18), '转盘', getPalaces);

    expect(getPalaces).toHaveBeenCalledTimes(12);
    expect(result.date).toBe('2026-07-18');
    expect(result.indicatorFrequencies.tianrui_gui).toBe(0.5);
    expect(result.indicatorFrequencies.baihu_kun_li).toBe(0);
  });

  it('生成最近一次月经后第 15 至 60 天的完整候选区间', () => {
    const dates = createCandidateDates(new Date(2026, 5, 11), new Date(2026, 5, 1));

    expect(dates).toHaveLength(46);
    expect(dates[0]).toBe('2026-06-26');
    expect(dates.at(-1)).toBe('2026-08-10');
  });

  it('当前日期越过周期第 15 天后不返回过去候选日', () => {
    const dates = createCandidateDates(new Date(2026, 5, 11), new Date(2026, 6, 14));

    expect(dates[0]).toBe('2026-07-14');
    expect(dates.at(-1)).toBe('2026-08-10');
  });

  it('当前日期超过周期第 60 天后返回空候选', () => {
    expect(createCandidateDates(new Date(2026, 5, 11), new Date(2026, 7, 11))).toEqual([]);
  });
});
