import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_INDICATOR_WEIGHTS } from './cycleIndicators';
import type { DailyQimenFeatures } from './dailyFeatures';
import { createLateCalibrationExamples, createLatePrediction } from './lateCyclePrediction';
import type { PredictionPeak } from './predictionCore';

function features(
  date: string,
  values: Partial<DailyQimenFeatures['indicatorFrequencies']>,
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
      ...values,
    },
  };
}

function peak(predictedDate: string): PredictionPeak {
  return {
    predictedDate,
    rangeStart: predictedDate,
    rangeEnd: predictedDate,
    score: DEFAULT_INDICATOR_WEIGHTS.tianrui_gui,
    days: [],
  };
}

describe('晚到奇门历史校准', () => {
  it('只收录初始预测早于真实日期的历史折', () => {
    const predictInitial = vi
      .fn()
      .mockReturnValueOnce(peak('2026-02-25'))
      .mockReturnValueOnce(peak('2026-03-27'));
    const readFeatures = (dates: string[]) =>
      dates.map((date) => features(date, { tianrui_gui: 1 }));

    const examples = createLateCalibrationExamples(
      ['2026-01-01', '2026-01-29', '2026-02-26', '2026-03-26'],
      readFeatures,
      predictInitial,
    );

    expect(examples).toHaveLength(1);
    expect(examples[0].actualDate).toBe('2026-02-26');
  });

  it('构造每个晚到样本时只把该折之前的历史传给初始模型', () => {
    const histories: string[][] = [];
    const predictInitial = vi.fn((trainingStarts: string[]) => {
      histories.push(trainingStarts);
      return peak('2026-02-25');
    });
    const starts = ['2026-01-01', '2026-01-29', '2026-02-26', '2026-03-26'];

    createLateCalibrationExamples(
      starts,
      (dates) => dates.map((date) => features(date, {})),
      predictInitial,
    );

    expect(histories[0]).toEqual(['2026-01-01', '2026-01-29']);
    expect(histories[0]).not.toContain('2026-02-26');
    expect(histories[1]).toEqual(['2026-01-01', '2026-01-29', '2026-02-26']);
    expect(histories[1]).not.toContain('2026-03-26');
  });

  it('晚到预测使用晚到专用样本校准权重', () => {
    const lateExamples = [
      {
        actualDate: '2025-02-02',
        candidates: [
          features('2025-02-01', { tianrui_gui: 1 }),
          features('2025-02-02', { kan_ren_gui: 1 }),
        ],
      },
      {
        actualDate: '2025-03-02',
        candidates: [
          features('2025-03-01', { tianrui_gui: 1 }),
          features('2025-03-02', { kan_ren_gui: 1 }),
        ],
      },
      {
        actualDate: '2025-04-02',
        candidates: [
          features('2025-04-01', { tianrui_gui: 1 }),
          features('2025-04-02', { kan_ren_gui: 1 }),
        ],
      },
    ];
    const readFeatures = (dates: string[]) =>
      dates.map((date, index) =>
        features(date, index === 0 ? { tianrui_gui: 1 } : { kan_ren_gui: 1 }),
      );

    const result = createLatePrediction(
      ['2026-01-01', '2026-01-31', '2026-03-02'],
      '2026-03-02',
      30,
      new Date(2026, 3, 1),
      readFeatures,
      lateExamples,
    );

    expect(result.examples).toBe(lateExamples);
    expect(result.peak?.predictedDate).toBe('2026-04-02');
  });
});
