import { describe, expect, it } from 'vitest';
import { DEFAULT_INDICATOR_WEIGHTS, type IndicatorWeightMap } from './cycleIndicators';
import type { DailyQimenFeatures } from './dailyFeatures';
import {
  buildWalkForwardFolds,
  calibrateWeights,
  calculateConditionalCycleLength,
  calculateBacktestMetrics,
  evaluateAccuracyGate,
  getIsoDateDayDiff,
  predictQimenCycle,
  createCycleCenteredDates,
  selectCandidateRadius,
  selectPredictionPeak,
} from './cyclePrediction';

function day(
  date: string,
  frequencies: Partial<DailyQimenFeatures['indicatorFrequencies']>,
): DailyQimenFeatures {
  return {
    date,
    indicatorFrequencies: {
      tianrui_gui: 0,
      baihu_kun_li: 0,
      kan_ren_gui: 0,
      li_tianrui_shang: 0,
      kun_ji_yi: 0,
      sishang_kun: 0,
      ...frequencies,
    },
  };
}

describe('cyclePrediction', () => {
  it('主峰只包含与最高分相连的日期，不跨越离散低谷', () => {
    const days = [
      day('2026-07-18', { tianrui_gui: 0.9 }),
      day('2026-07-19', { tianrui_gui: 1 }),
      day('2026-07-20', {}),
      day('2026-07-21', { tianrui_gui: 0.95 }),
    ];

    const result = selectPredictionPeak(days, DEFAULT_INDICATOR_WEIGHTS);

    expect(result?.predictedDate).toBe('2026-07-19');
    expect(result?.rangeStart).toBe('2026-07-18');
    expect(result?.rangeEnd).toBe('2026-07-19');
  });

  it('相同得分使用更早日期，结果保持确定性', () => {
    const days = [day('2026-07-18', { tianrui_gui: 1 }), day('2026-07-19', { tianrui_gui: 1 })];

    expect(selectPredictionPeak(days, DEFAULT_INDICATOR_WEIGHTS)?.predictedDate).toBe('2026-07-18');
  });

  it('主峰内多个最高分优先选择最接近中心的日期', () => {
    const days = [
      day('2026-07-18', { tianrui_gui: 1 }),
      day('2026-07-19', { tianrui_gui: 1 }),
      day('2026-07-20', { tianrui_gui: 1 }),
    ];

    expect(selectPredictionPeak(days, DEFAULT_INDICATOR_WEIGHTS)?.predictedDate).toBe('2026-07-19');
  });

  it('有限权重校准选择历史 MAE 更低的组合', () => {
    const examples = [
      {
        actualDate: '2026-07-19',
        candidates: [day('2026-07-18', { tianrui_gui: 1 }), day('2026-07-19', { baihu_kun_li: 1 })],
      },
    ];

    const weights = calibrateWeights(examples, DEFAULT_INDICATOR_WEIGHTS);
    const result = selectPredictionPeak(examples[0].candidates, weights);

    expect(result?.predictedDate).toBe('2026-07-19');
    expect(weights.baihu_kun_li).toBeGreaterThan(weights.tianrui_gui);
  });

  it('初始权重校准保持正权重下限', () => {
    const examples = [
      {
        actualDate: '2026-07-19',
        candidates: [day('2026-07-18', { tianrui_gui: 1 }), day('2026-07-19', { kan_ren_gui: 1 })],
      },
    ];

    const weights = calibrateWeights(examples, DEFAULT_INDICATOR_WEIGHTS);

    expect(weights.tianrui_gui).toBeGreaterThan(0);
  });

  it('走查折的训练数据不包含当前目标和未来周期', () => {
    const folds = buildWalkForwardFolds([
      '2026-01-01',
      '2026-01-29',
      '2026-02-26',
      '2026-03-26',
      '2026-04-23',
    ]);

    expect(folds[0]).toEqual({
      trainingStarts: ['2026-01-01', '2026-01-29'],
      previousStart: '2026-01-29',
      actualDate: '2026-02-26',
    });
    expect(folds.at(-1)?.trainingStarts).not.toContain('2026-04-23');
  });

  it('ISO 日期天数差不受夏令时时长影响', () => {
    expect(getIsoDateDayDiff('2024-11-03', '2024-11-04')).toBe(1);
  });

  it('计算 MAE 和前后 2 天命中率', () => {
    const metrics = calculateBacktestMetrics([
      { actualDate: '2026-01-10', qimenDate: '2026-01-09', baselineDate: '2026-01-08' },
      { actualDate: '2026-02-10', qimenDate: '2026-02-13', baselineDate: '2026-02-14' },
    ]);

    expect(metrics.qimenMae).toBe(2);
    expect(metrics.baselineMae).toBe(3);
    expect(metrics.qimenWithin2Rate).toBe(0.5);
    expect(metrics.baselineWithin2Rate).toBe(0.5);
  });

  it('无奇门信号的走查折计为失败而不是跳过', () => {
    const metrics = calculateBacktestMetrics([
      { actualDate: '2026-01-10', qimenDate: null, baselineDate: '2026-01-10' },
    ]);

    expect(metrics.folds).toBe(1);
    expect(metrics.qimenMae).toBe(46);
    expect(metrics.qimenWithin2Rate).toBe(0);
  });

  it('至少 6 折、MAE 改善 15% 且命中率不降才通过准确率门槛', () => {
    expect(
      evaluateAccuracyGate({
        folds: 6,
        qimenMae: 1.7,
        baselineMae: 2,
        qimenWithin2Rate: 0.8,
        baselineWithin2Rate: 0.8,
      }),
    ).toBe(true);
    expect(
      evaluateAccuracyGate({
        folds: 5,
        qimenMae: 1,
        baselineMae: 2,
        qimenWithin2Rate: 1,
        baselineWithin2Rate: 0.8,
      }),
    ).toBe(false);
  });

  it('权重映射覆盖所有指标', () => {
    const weights: IndicatorWeightMap = DEFAULT_INDICATOR_WEIGHTS;
    expect(Object.keys(weights)).toHaveLength(6);
  });

  it('使用历史有效周期均值生成窄候选窗口', () => {
    const dates = createCycleCenteredDates(
      ['2026-01-01', '2026-01-31', '2026-03-02'],
      '2026-03-02',
      2,
    );

    expect(dates).toHaveLength(5);
    expect(dates[0]).toBe('2026-03-30');
    expect(dates.at(-1)).toBe('2026-04-03');
  });

  it('晚到重估只使用不短于当前已过天数的历史周期', () => {
    const center = calculateConditionalCycleLength(
      ['2026-01-01', '2026-01-29', '2026-02-28', '2026-04-09', '2026-05-24'],
      31,
    );

    expect(center).toBe(43);
  });

  it('候选半径只按传入的历史校准样本选择', () => {
    const narrow = [
      {
        actualDate: '2026-07-19',
        candidates: [day('2026-07-18', { tianrui_gui: 1 }), day('2026-07-19', { baihu_kun_li: 1 })],
      },
    ];
    const wide = [
      {
        actualDate: '2026-07-21',
        candidates: [day('2026-07-18', { tianrui_gui: 1 }), day('2026-07-21', {})],
      },
    ];

    expect(
      selectCandidateRadius([
        { radius: 1, examples: narrow },
        { radius: 5, examples: wide },
      ]),
    ).toBe(1);
  });

  it('使用真实奇门引擎生成独立候选预测', () => {
    const result = predictQimenCycle(
      [{ id: '1', date: '2026-06-11', type: 'period_start' }],
      '转盘',
      { today: new Date(2026, 5, 1) },
    );

    expect(result).not.toBeNull();
    expect(result && 'predictedDate' in result).toBe(true);
    if (!result || !('predictedDate' in result)) return;
    expect(result.predictedDate >= '2026-06-26').toBe(true);
    expect(result.predictedDate <= '2026-08-10').toBe(true);
    expect(result.days.length).toBeLessThanOrEqual(15);
    expect(result.confidence).toBe('insufficient');
    expect(result.modelVersion).toBe('qimen-cycle-v4');
  });

  it('至少 6 个走查折时输出可评估置信度', () => {
    const starts = [
      '2025-12-01',
      '2025-12-29',
      '2026-01-26',
      '2026-02-23',
      '2026-03-23',
      '2026-04-20',
      '2026-05-18',
      '2026-06-15',
    ];
    const result = predictQimenCycle(
      starts.map((date, index) => ({ id: String(index), date, type: 'period_start' as const })),
      '转盘',
      { today: new Date(2026, 6, 1) },
    );

    expect(result && 'metrics' in result).toBe(true);
    if (!result || !('metrics' in result)) return;
    expect(result.metrics?.folds).toBe(6);
    expect(['experimental', 'validated']).toContain(result.confidence);
  });

  it('初始预测在周期中心到达前保持稳定', () => {
    const starts = [
      '2025-12-01',
      '2025-12-31',
      '2026-01-30',
      '2026-03-01',
      '2026-03-31',
      '2026-04-30',
      '2026-05-30',
      '2026-06-29',
    ];
    const events = starts.map((date, index) => ({
      id: String(index),
      date,
      type: 'period_start' as const,
    }));
    const earlier = predictQimenCycle(events, '飞盘', { today: new Date(2026, 6, 19) });
    const centerDay = predictQimenCycle(events, '飞盘', { today: new Date(2026, 6, 29) });

    expect(earlier && 'predictedDate' in earlier).toBe(true);
    expect(centerDay && 'predictedDate' in centerDay).toBe(true);
    if (
      !earlier ||
      !('predictedDate' in earlier) ||
      !centerDay ||
      !('predictedDate' in centerDay)
    ) {
      return;
    }
    expect(earlier.mode).toBe('initial');
    expect(centerDay.mode).toBe('initial');
    expect(centerDay.predictedDate).toBe(earlier.predictedDate);
  });

  it('超过周期第 60 天时返回过期状态而不是过去日期', () => {
    const result = predictQimenCycle(
      [{ id: '1', date: '2026-01-01', type: 'period_start' }],
      '转盘',
      { today: new Date(2026, 2, 15) },
    );

    expect(result).toEqual({ status: 'overdue', lastPeriodStart: '2026-01-01' });
  });

  it('原奇门预测已过时使用长周期历史生成晚到重估', () => {
    const starts = ['2026-01-01', '2026-01-31', '2026-03-12', '2026-04-26'];
    const result = predictQimenCycle(
      starts.map((date, index) => ({ id: String(index), date, type: 'period_start' as const })),
      '飞盘',
      { today: new Date(2026, 5, 15) },
    );

    expect(result && 'predictedDate' in result).toBe(true);
    if (!result || !('predictedDate' in result)) return;
    expect(result.mode).toBe('late-reforecast');
    expect(result.predictedDate >= '2026-06-07').toBe(true);
    expect(result.lateMetrics).not.toBeNull();
  });

  it('所有候选日无指标时返回无信号状态', () => {
    const result = predictQimenCycle(
      [{ id: '1', date: '2026-06-11', type: 'period_start' }],
      '转盘',
      { today: new Date(2026, 5, 1), getPalaces: () => [] },
    );

    expect(result).toEqual({ status: 'no-signal', lastPeriodStart: '2026-06-11' });
  });
});
