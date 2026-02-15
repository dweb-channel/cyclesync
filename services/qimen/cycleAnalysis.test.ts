import { describe, it, expect } from 'vitest';
import {
  evaluateIndicators,
  scanMenstruationIndicators,
  CYCLE_INDICATORS,
} from './cycleAnalysis';
import type { QimenPalaceInfo } from '../../types';

// ========== 辅助函数 ==========

function makePalace(
  overrides: Partial<QimenPalaceInfo> & { palace: QimenPalaceInfo['palace'] },
): QimenPalaceInfo {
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

/** 构建一组 9 宫基础数据（全部无匹配） */
function makeBasePalaces(): QimenPalaceInfo[] {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) =>
    makePalace({
      palace: n as QimenPalaceInfo['palace'],
      palaceName: ['坎', '坤', '震', '巽', '中', '乾', '兑', '艮', '离'][n - 1],
    }),
  );
}

// ========== 指标完整性检查 ==========

describe('CYCLE_INDICATORS', () => {
  it('共 6 个指标', () => {
    expect(CYCLE_INDICATORS).toHaveLength(6);
  });

  it('Tier 1 分值总和为 60', () => {
    const tier1Total = CYCLE_INDICATORS.filter((i) => i.tier === 1).reduce(
      (sum, i) => sum + i.points,
      0,
    );
    expect(tier1Total).toBe(60);
  });

  it('Tier 2 分值总和为 40', () => {
    const tier2Total = CYCLE_INDICATORS.filter((i) => i.tier === 2).reduce(
      (sum, i) => sum + i.points,
      0,
    );
    expect(tier2Total).toBe(40);
  });

  it('满分 = Tier1 + Tier2 = 100', () => {
    const total = CYCLE_INDICATORS.reduce((sum, i) => sum + i.points, 0);
    expect(total).toBe(100);
  });

  it('每个指标有唯一 id', () => {
    const ids = CYCLE_INDICATORS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('Tier 0 门槛指标为 tianrui_gui 和 baihu_kun_li', () => {
    const tier1Ids = CYCLE_INDICATORS.filter((i) => i.tier === 1).map((i) => i.id);
    expect(tier1Ids).toContain('tianrui_gui');
    expect(tier1Ids).toContain('baihu_kun_li');
  });
});

// ========== evaluateIndicators 单元测试 ==========

describe('evaluateIndicators', () => {
  it('无匹配时 score=0, tier0Met=false, signalStrength=none', () => {
    const palaces = makeBasePalaces();
    const { score, tier0Met, signalStrength, matched } = evaluateIndicators(palaces);
    expect(score).toBe(0);
    expect(tier0Met).toBe(false);
    expect(signalStrength).toBe('none');
    expect(matched).toHaveLength(0);
  });

  // --- Tier 0 门槛机制 ---

  it('仅命中 Tier 2 时，tier0Met=false，分数上限 30', () => {
    const palaces = makeBasePalaces();
    // 坎宫壬(+10) + 坤宫己(+10) + 坤宫死门(+10) + 离宫伤门(+10) = 40 raw
    palaces[0] = makePalace({ palace: 1, heavenStem: '壬' });
    palaces[1] = makePalace({ palace: 2, heavenStem: '己', gate: '死门' });
    palaces[8] = makePalace({ palace: 9, gate: '伤门' });
    const { score, tier0Met, signalStrength } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(false);
    expect(score).toBeLessThanOrEqual(30);
    expect(signalStrength).toBe('weak'); // capped ≤ 30, so weak
  });

  // --- Tier 1 核心指标 ---

  it('天芮临癸 - 天盘癸 → tier0Met=true, +35', () => {
    const palaces = makeBasePalaces();
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    const { score, tier0Met, matched } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(true);
    expect(matched.some((m) => m.id === 'tianrui_gui')).toBe(true);
    expect(score).toBe(35);
  });

  it('天芮临癸 - 地盘癸 → tier0Met=true, +35', () => {
    const palaces = makeBasePalaces();
    palaces[5] = makePalace({ palace: 6, star: '天芮', earthStem: '癸' });
    const { score, tier0Met } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(true);
    expect(score).toBe(35);
  });

  it('天芮不见癸 - 不匹配', () => {
    const palaces = makeBasePalaces();
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '壬' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'tianrui_gui')).toBe(false);
  });

  it('白虎临坤宫 → tier0Met=true, +25', () => {
    const palaces = makeBasePalaces();
    palaces[1] = makePalace({ palace: 2, spirit: '白虎' });
    const { score, tier0Met } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(true);
    expect(score).toBe(25);
  });

  it('白虎临离宫 → tier0Met=true, +25', () => {
    const palaces = makeBasePalaces();
    palaces[8] = makePalace({ palace: 9, spirit: '白虎' });
    const { score, tier0Met } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(true);
    expect(score).toBe(25);
  });

  it('白虎临其他宫 - 不匹配', () => {
    const palaces = makeBasePalaces();
    palaces[2] = makePalace({ palace: 3, spirit: '白虎' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'baihu_kun_li')).toBe(false);
  });

  // --- Tier 2 增强指标 ---

  it('坎宫见壬 → +10（需 Tier 0 解锁才超 30）', () => {
    const palaces = makeBasePalaces();
    palaces[0] = makePalace({ palace: 1, heavenStem: '壬' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'kan_ren_gui')).toBe(true);
    expect(matched.find((m) => m.id === 'kan_ren_gui')?.points).toBe(10);
  });

  it('坎宫见癸（地盘）', () => {
    const palaces = makeBasePalaces();
    palaces[0] = makePalace({ palace: 1, earthStem: '癸' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'kan_ren_gui')).toBe(true);
  });

  it('坎宫无壬癸 - 不匹配', () => {
    const palaces = makeBasePalaces();
    palaces[0] = makePalace({ palace: 1, heavenStem: '丙', earthStem: '戊' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'kan_ren_gui')).toBe(false);
  });

  it('离宫见天芮 → +10', () => {
    const palaces = makeBasePalaces();
    palaces[8] = makePalace({ palace: 9, star: '天芮' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'li_tianrui_shang')).toBe(true);
  });

  it('离宫见伤门 → +10', () => {
    const palaces = makeBasePalaces();
    palaces[8] = makePalace({ palace: 9, gate: '伤门' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'li_tianrui_shang')).toBe(true);
  });

  it('坤宫见己 → +10', () => {
    const palaces = makeBasePalaces();
    palaces[1] = makePalace({ palace: 2, heavenStem: '己' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'kun_ji_yi')).toBe(true);
  });

  it('坤宫见乙（地盘） → +10', () => {
    const palaces = makeBasePalaces();
    palaces[1] = makePalace({ palace: 2, earthStem: '乙' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'kun_ji_yi')).toBe(true);
  });

  it('坤宫见死门 → +10', () => {
    const palaces = makeBasePalaces();
    palaces[1] = makePalace({ palace: 2, gate: '死门' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'sishang_kun')).toBe(true);
  });

  it('坤宫见伤门 → +10', () => {
    const palaces = makeBasePalaces();
    palaces[1] = makePalace({ palace: 2, gate: '伤门' });
    const { matched } = evaluateIndicators(palaces);
    expect(matched.some((m) => m.id === 'sishang_kun')).toBe(true);
  });

  // --- signalStrength 阈值 ---

  it('score=0 → signalStrength=none', () => {
    const palaces = makeBasePalaces();
    const { signalStrength } = evaluateIndicators(palaces);
    expect(signalStrength).toBe('none');
  });

  it('score=35 → signalStrength=weak (0 < score < 40)', () => {
    const palaces = makeBasePalaces();
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    const { score, signalStrength } = evaluateIndicators(palaces);
    expect(score).toBe(35);
    expect(signalStrength).toBe('weak');
  });

  it('score≥40 → signalStrength=moderate', () => {
    const palaces = makeBasePalaces();
    // 天芮+癸(35) + 坎宫壬(10) = 45
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    palaces[0] = makePalace({ palace: 1, heavenStem: '壬' });
    const { score, signalStrength } = evaluateIndicators(palaces);
    expect(score).toBe(45);
    expect(signalStrength).toBe('moderate');
  });

  it('score≥60 → signalStrength=strong', () => {
    const palaces = makeBasePalaces();
    // 天芮+癸(35) + 白虎临坤(25) = 60
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    palaces[1] = makePalace({ palace: 2, spirit: '白虎' });
    const { score, signalStrength } = evaluateIndicators(palaces);
    expect(score).toBe(60);
    expect(signalStrength).toBe('strong');
  });

  // --- Tier 0 门槛截断 ---

  it('Tier 2 全中但无 Tier 0 → score 封顶 30', () => {
    const palaces = makeBasePalaces();
    // 坎宫壬(10) + 离宫伤门(10) + 坤宫己+死门(10+10) = 40 raw → cap 30
    palaces[0] = makePalace({ palace: 1, heavenStem: '壬' });
    palaces[8] = makePalace({ palace: 9, gate: '伤门' });
    palaces[1] = makePalace({ palace: 2, heavenStem: '己', gate: '死门' });
    const { score, tier0Met, matched } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(false);
    expect(matched).toHaveLength(4);
    expect(score).toBe(30); // raw=40 capped to 30
  });

  // --- 综合叠加 ---

  it('Tier 1 + Tier 2 叠加正确累加', () => {
    const palaces = makeBasePalaces();
    // 天芮+癸(35) + 白虎临坤(25) + 坤宫己(10) = 70，但坤宫被白虎覆盖
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    palaces[1] = makePalace({ palace: 2, spirit: '白虎', heavenStem: '己' });
    const { score, tier0Met, matched } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(true);
    expect(matched).toHaveLength(3); // tianrui_gui + baihu_kun_li + kun_ji_yi
    expect(score).toBe(70);
  });

  it('所有指标命中 → score=100', () => {
    const palaces = makeBasePalaces();
    // 1: 天芮+癸 (35)
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    // 2: 白虎临坤 (25) + 坤宫己乙 (10) + 死伤临坤 (10)
    palaces[1] = makePalace({ palace: 2, spirit: '白虎', earthStem: '乙', gate: '死门' });
    // 3: 坎宫壬 (10)
    palaces[0] = makePalace({ palace: 1, heavenStem: '壬' });
    // 4: 离宫天芮 (10)
    palaces[8] = makePalace({ palace: 9, star: '天芮' });
    const { score, tier0Met, matched, signalStrength } = evaluateIndicators(palaces);
    expect(tier0Met).toBe(true);
    expect(matched).toHaveLength(6);
    expect(score).toBe(100);
    expect(signalStrength).toBe('strong');
  });

  // --- matched 结构检查 ---

  it('matched 包含 tier, points, description 字段', () => {
    const palaces = makeBasePalaces();
    palaces[2] = makePalace({ palace: 3, star: '天芮', heavenStem: '癸' });
    const { matched } = evaluateIndicators(palaces);
    const m = matched[0];
    expect(m).toHaveProperty('id');
    expect(m).toHaveProperty('name');
    expect(m).toHaveProperty('tier');
    expect(m).toHaveProperty('points');
    expect(m).toHaveProperty('description');
    expect(m.tier).toBe(1);
    expect(m.points).toBe(35);
  });
});

// ========== scanMenstruationIndicators 集成测试 ==========

describe('scanMenstruationIndicators', () => {
  it('返回正确天数的结果（默认 ±3 天 = 7 天）', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'));
    expect(result.days).toHaveLength(7);
  });

  it('返回正确天数 - 自定义窗口', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'), 5);
    expect(result.days).toHaveLength(11); // -5 to +5 = 11 days
  });

  it('窗口为 0 时只返回当天', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'), 0);
    expect(result.days).toHaveLength(1);
    expect(result.days[0].date).toBe('2026-03-15');
  });

  it('每日结果包含分层门槛制必要字段', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'), 0);
    const day = result.days[0];
    expect(day).toHaveProperty('date');
    expect(day).toHaveProperty('score');
    expect(day).toHaveProperty('tier0Met');
    expect(day).toHaveProperty('signalStrength');
    expect(day).toHaveProperty('matchedIndicators');
    expect(day).toHaveProperty('interpretation');
    expect(day).toHaveProperty('isPeak');
    expect(typeof day.score).toBe('number');
    expect(typeof day.tier0Met).toBe('boolean');
    expect(['strong', 'moderate', 'weak', 'none']).toContain(day.signalStrength);
    expect(day.score).toBeGreaterThanOrEqual(0);
    expect(day.score).toBeLessThanOrEqual(100);
    expect(Array.isArray(day.matchedIndicators)).toBe(true);
  });

  it('日期范围正确', () => {
    const result = scanMenstruationIndicators(new Date('2026-06-10'), 2);
    const dates = result.days.map((d) => d.date);
    expect(dates).toEqual([
      '2026-06-08',
      '2026-06-09',
      '2026-06-10',
      '2026-06-11',
      '2026-06-12',
    ]);
  });

  it('peakDays 是 isPeak=true 的子集', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'));
    const peakFromDays = result.days.filter((d) => d.isPeak).map((d) => d.date);
    expect(result.peakDays).toEqual(peakFromDays);
  });

  it('summary 是字符串', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'));
    expect(typeof result.summary).toBe('string');
    expect(result.summary.length).toBeGreaterThan(0);
  });

  it('score=0 时 interpretation 为平稳描述', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'), 0);
    const day = result.days[0];
    if (day.score === 0) {
      expect(day.interpretation).toContain('平稳');
    }
  });

  it('tier0Met=false 时 score 不超过 30', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'));
    for (const day of result.days) {
      if (!day.tier0Met) {
        expect(day.score).toBeLessThanOrEqual(30);
      }
    }
  });

  it('isPeak=true 仅在 score≥40 时出现', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'));
    for (const day of result.days) {
      if (day.isPeak) {
        expect(day.score).toBeGreaterThanOrEqual(40);
      }
    }
  });

  it('tier0Met=false 时 isPeak 一定为 false（因为 cap=30 < 40）', () => {
    const result = scanMenstruationIndicators(new Date('2026-03-15'));
    for (const day of result.days) {
      if (!day.tier0Met) {
        expect(day.isPeak).toBe(false);
      }
    }
  });
});
