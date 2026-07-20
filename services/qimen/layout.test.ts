import { describe, expect, it } from 'vitest';
import { generateChart } from './index';

describe('Qimen pan styles', () => {
  it('相同时间的转盘与飞盘生成不同宫位布局', () => {
    const date = new Date(2026, 6, 18, 11, 0, 0);
    const rotating = generateChart(date, '转盘');
    const flying = generateChart(date, '飞盘');

    expect(rotating.panStyle).toBe('转盘');
    expect(flying.panStyle).toBe('飞盘');
    expect(rotating.palaces).not.toEqual(flying.palaces);
  });

  it('同一盘式重复计算保持确定性', () => {
    const date = new Date(2026, 6, 18, 11, 0, 0);

    expect(generateChart(date, '转盘').palaces).toEqual(generateChart(date, '转盘').palaces);
    expect(generateChart(date, '飞盘').palaces).toEqual(generateChart(date, '飞盘').palaces);
  });
});
