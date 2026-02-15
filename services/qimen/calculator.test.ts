import { describe, it, expect } from 'vitest';
import { calculateJu, calculateYuan } from './calculator';

describe('calculateYuan（拆补法）', () => {
  it('节气当天应为上元', () => {
    // 2026-02-04 立春
    const date = new Date(2026, 1, 4, 12, 0, 0);
    expect(calculateYuan(date)).toBe('上元');
  });

  it('节气后 5 天应为中元', () => {
    // 2026-02-09 = 立春后 5 天
    const date = new Date(2026, 1, 9, 12, 0, 0);
    expect(calculateYuan(date)).toBe('中元');
  });

  it('节气后 10 天应为下元', () => {
    // 2026-02-14 = 立春后 10 天
    const date = new Date(2026, 1, 14, 12, 0, 0);
    expect(calculateYuan(date)).toBe('下元');
  });
});

describe('calculateJu 局数回归测试', () => {
  // 6 组验证数据

  it('2026-02-15（立春后）→ 阳遁2局', () => {
    const date = new Date(2026, 1, 15, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.yinYang).toBe('阳遁');
    expect(result.juNumber).toBe(2);
  });

  it('2026-01-20（大寒后）→ 阳遁3局', () => {
    const date = new Date(2026, 0, 20, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.yinYang).toBe('阳遁');
    expect(result.juNumber).toBe(3);
  });

  // 注：原始日期 6/21 实际是夏至（阴遁），3/20 是春分，9/15 白露中元
  // 修正为真正落在对应节气期间的日期

  it('2026-06-06（芒种后1天·上元）→ 阳遁6局', () => {
    // 芒种 2026-06-05, 上元 ju=[6,3,9][0]=6
    const date = new Date(2026, 5, 6, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.solarTerm).toBe('芒种');
    expect(result.yinYang).toBe('阳遁');
    expect(result.juNumber).toBe(6);
  });

  it('2026-03-16（惊蛰后11天·下元）→ 阳遁4局', () => {
    // 惊蛰 2026-03-05, 下元 ju=[1,7,4][2]=4
    const date = new Date(2026, 2, 16, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.solarTerm).toBe('惊蛰');
    expect(result.yinYang).toBe('阳遁');
    expect(result.juNumber).toBe(4);
  });

  it('2026-12-22（冬至后）→ 阳遁1局', () => {
    const date = new Date(2026, 11, 22, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.yinYang).toBe('阳遁');
    expect(result.juNumber).toBe(1);
  });

  it('2026-09-17（白露后10天·下元）→ 阴遁6局', () => {
    // 白露 2026-09-07, 下元 ju=[9,3,6][2]=6
    const date = new Date(2026, 8, 17, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.solarTerm).toBe('白露');
    expect(result.yinYang).toBe('阴遁');
    expect(result.juNumber).toBe(6);
  });

  // 补充：验证原始日期的实际正确结果
  it('2026-06-21（夏至当天·上元）→ 阴遁9局', () => {
    const date = new Date(2026, 5, 21, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.solarTerm).toBe('夏至');
    expect(result.yinYang).toBe('阴遁');
    expect(result.juNumber).toBe(9);
  });

  it('2026-03-20（春分当天·上元）→ 阳遁3局', () => {
    const date = new Date(2026, 2, 20, 12, 0, 0);
    const result = calculateJu(date);
    expect(result.solarTerm).toBe('春分');
    expect(result.yinYang).toBe('阳遁');
    expect(result.juNumber).toBe(3);
  });
});
