import { describe, expect, it } from 'vitest';
import type { QimenCyclePrediction } from './cyclePredictionTypes';
import { createQimenPredictionSnapshot, settleQimenPredictionSnapshots } from './predictionLedger';

const prediction: QimenCyclePrediction = {
  modelVersion: 'qimen-cycle-v4',
  predictedDate: '2026-07-30',
  rangeStart: '2026-07-29',
  rangeEnd: '2026-07-30',
  confidence: 'experimental',
  mode: 'initial',
  score: 42,
  sampleCycles: 22,
  days: [],
  peakDays: ['2026-07-30'],
  summary: '奇门主峰位于 2026-07-29 至 2026-07-30',
  metrics: null,
  lateMetrics: null,
};

describe('奇门预测前瞻账本', () => {
  it('同周期初始预测使用稳定标识，后续日期不会产生新标识', () => {
    const first = createQimenPredictionSnapshot(prediction, '飞盘', '2026-06-11', '2026-07-01');
    const later = createQimenPredictionSnapshot(
      { ...prediction, predictedDate: '2026-08-01' },
      '飞盘',
      '2026-06-11',
      '2026-07-02',
    );

    expect(later.id).toBe(first.id);
    expect(first.status).toBe('pending');
  });

  it('晚到重估按生成日期保留每日实际预测', () => {
    const late = { ...prediction, mode: 'late-reforecast' as const };
    const first = createQimenPredictionSnapshot(late, '飞盘', '2026-06-11', '2026-07-20');
    const next = createQimenPredictionSnapshot(late, '飞盘', '2026-06-11', '2026-07-21');

    expect(next.id).not.toBe(first.id);
  });

  it('真实经期晚于生成日时结算为可用前瞻样本', () => {
    const snapshot = createQimenPredictionSnapshot(prediction, '飞盘', '2026-06-11', '2026-07-01');
    const [settled] = settleQimenPredictionSnapshots([snapshot], ['2026-06-11', '2026-07-28']);

    expect(settled).toMatchObject({
      status: 'eligible',
      actualDate: '2026-07-28',
      absoluteErrorDays: 2,
    });
  });

  it('真实经期早于或等于生成日时标记为回填样本', () => {
    const snapshot = createQimenPredictionSnapshot(prediction, '飞盘', '2026-06-11', '2026-07-28');
    const [settled] = settleQimenPredictionSnapshots([snapshot], ['2026-06-11', '2026-07-28']);

    expect(settled.status).toBe('backfilled');
  });

  it('没有下一次真实经期时保持未结算', () => {
    const snapshot = createQimenPredictionSnapshot(prediction, '飞盘', '2026-06-11', '2026-07-01');
    const [pending] = settleQimenPredictionSnapshots([snapshot], ['2026-06-11']);

    expect(pending).toBe(snapshot);
  });
});
