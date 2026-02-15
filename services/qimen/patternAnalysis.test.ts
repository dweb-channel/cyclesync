import { describe, it, expect } from 'vitest';
import { analyzePatterns } from './patternAnalysis';
import type { QimenPalaceInfo } from '../../types';

function makePalace(overrides: Partial<QimenPalaceInfo> & { palace: QimenPalaceInfo['palace'] }): QimenPalaceInfo {
  return {
    palaceName: '坎',
    earthStem: '戊',
    heavenStem: '戊',
    gate: '休门',
    star: '天蓬',
    spirit: '值符',
    isEmpty: false,
    hasHorse: false,
    ...overrides,
  };
}

describe('analyzePatterns', () => {
  it('返回空数组 - 无匹配格局', () => {
    const palaces = [makePalace({ palace: 1, heavenStem: '戊', earthStem: '戊' })];
    const result = analyzePatterns(palaces);
    expect(result).toEqual([]);
  });

  it('跳过中宫（palace=5）', () => {
    const palaces = [makePalace({ palace: 5, heavenStem: '乙', earthStem: '戊' })];
    const result = analyzePatterns(palaces);
    expect(result).toEqual([]);
  });

  // ========== 吉格 ==========

  it('识别青龙返首 - 乙+戊', () => {
    const palaces = [makePalace({ palace: 1, heavenStem: '乙', earthStem: '戊' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('青龙返首');
    expect(result[0].type).toBe('good');
    expect(result[0].palace).toBe(1);
  });

  it('识别飞鸟跌穴 - 丙+戊', () => {
    const palaces = [makePalace({ palace: 3, heavenStem: '丙', earthStem: '戊' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('飞鸟跌穴');
    expect(result[0].type).toBe('good');
  });

  it('识别玉女守门 - 丁+开门', () => {
    const palaces = [makePalace({ palace: 6, heavenStem: '丁', earthStem: '壬', gate: '开门' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('玉女守门');
    expect(result[0].type).toBe('good');
  });

  it('识别天遁 - 丙+丁+生门', () => {
    const palaces = [makePalace({ palace: 8, heavenStem: '丙', earthStem: '丁', gate: '生门' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('天遁');
    expect(result[0].type).toBe('good');
  });

  it('识别地遁 - 乙+己+开门', () => {
    const palaces = [makePalace({ palace: 2, heavenStem: '乙', earthStem: '己', gate: '开门' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('地遁');
    expect(result[0].type).toBe('good');
  });

  // ========== 凶格 ==========

  it('识别大格 - 庚+癸', () => {
    const palaces = [makePalace({ palace: 7, heavenStem: '庚', earthStem: '癸' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('大格');
    expect(result[0].type).toBe('bad');
  });

  it('识别小格 - 庚+壬', () => {
    const palaces = [makePalace({ palace: 6, heavenStem: '庚', earthStem: '壬' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('小格');
    expect(result[0].type).toBe('bad');
  });

  it('识别刑格 - 庚+己', () => {
    const palaces = [makePalace({ palace: 2, heavenStem: '庚', earthStem: '己' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('刑格');
    expect(result[0].type).toBe('bad');
  });

  it('识别悖格 - 辛+壬', () => {
    const palaces = [makePalace({ palace: 4, heavenStem: '辛', earthStem: '壬' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('悖格');
    expect(result[0].type).toBe('bad');
  });

  it('识别天芮临门 - 天芮+死门', () => {
    const palaces = [makePalace({ palace: 2, star: '天芮', gate: '死门' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('天芮临门');
    expect(result[0].type).toBe('bad');
  });

  it('识别天芮临门 - 天芮+伤门', () => {
    const palaces = [makePalace({ palace: 3, star: '天芮', gate: '伤门' })];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('天芮临门');
  });

  // ========== 综合 ==========

  it('同宫多格局 - 同时匹配多个规则', () => {
    // 天盘庚+地盘己 = 刑格，同时如果天芮+伤门也在
    const palaces = [
      makePalace({ palace: 2, heavenStem: '庚', earthStem: '己', star: '天芮', gate: '伤门' }),
    ];
    const result = analyzePatterns(palaces);
    expect(result.length).toBeGreaterThanOrEqual(2);
    const names = result.map(p => p.name);
    expect(names).toContain('刑格');
    expect(names).toContain('天芮临门');
  });

  it('多宫多格局 - 不同宫的格局都能识别', () => {
    const palaces = [
      makePalace({ palace: 1, heavenStem: '乙', earthStem: '戊' }), // 青龙返首
      makePalace({ palace: 7, heavenStem: '庚', earthStem: '癸' }), // 大格
    ];
    const result = analyzePatterns(palaces);
    expect(result).toHaveLength(2);
    // 吉格排前
    expect(result[0].type).toBe('good');
    expect(result[1].type).toBe('bad');
  });

  it('排序 - 吉格在前凶格在后', () => {
    const palaces = [
      makePalace({ palace: 6, heavenStem: '庚', earthStem: '壬' }), // 小格（凶）
      makePalace({ palace: 1, heavenStem: '乙', earthStem: '戊' }), // 青龙返首（吉）
    ];
    const result = analyzePatterns(palaces);
    expect(result[0].name).toBe('青龙返首');
    expect(result[1].name).toBe('小格');
  });

  it('不匹配 - 条件不完全满足时不识别', () => {
    // 丁+开门=玉女守门，但这里是丁+休门，不匹配
    const palaces = [makePalace({ palace: 1, heavenStem: '丁', earthStem: '壬', gate: '休门' })];
    const result = analyzePatterns(palaces);
    expect(result).toEqual([]);
  });
});
