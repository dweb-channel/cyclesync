import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../../constants/cycle.constants';
import type { QimenCyclePrediction } from '../qimen/cyclePredictionTypes';
import {
  clearQimenPredictionSnapshots,
  getAllQimenPredictionSnapshots,
  syncQimenPredictionLedger,
} from './qimenPredictionStorage';

vi.mock('./db', () => ({
  getDB: vi.fn(),
  isIndexedDBAvailable: () => false,
}));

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

describe('奇门预测账本存储', () => {
  beforeEach(async () => {
    await clearQimenPredictionSnapshots();
  });

  it('首次写入后不被同标识的重算覆盖', async () => {
    await syncQimenPredictionLedger({
      prediction,
      panStyle: '飞盘',
      periodStarts: ['2026-06-11'],
      generatedDate: '2026-07-01',
    });
    await syncQimenPredictionLedger({
      prediction: { ...prediction, predictedDate: '2026-08-01' },
      panStyle: '飞盘',
      periodStarts: ['2026-06-11'],
      generatedDate: '2026-07-02',
    });

    const snapshots = await getAllQimenPredictionSnapshots();
    expect(snapshots).toHaveLength(1);
    expect(snapshots[0].predictedDate).toBe('2026-07-30');
    expect(snapshots[0].generatedDate).toBe('2026-07-01');
  });

  it('新经期出现后结算已有快照并为新周期保存预测', async () => {
    await syncQimenPredictionLedger({
      prediction,
      panStyle: '飞盘',
      periodStarts: ['2026-06-11'],
      generatedDate: '2026-07-01',
    });
    await syncQimenPredictionLedger({
      prediction: { ...prediction, predictedDate: '2026-08-30' },
      panStyle: '飞盘',
      periodStarts: ['2026-06-11', '2026-07-28'],
      generatedDate: '2026-07-29',
    });

    const snapshots = await getAllQimenPredictionSnapshots();
    expect(snapshots).toHaveLength(2);
    expect(snapshots.find((item) => item.lastPeriodStart === '2026-06-11')).toMatchObject({
      status: 'eligible',
      actualDate: '2026-07-28',
      absoluteErrorDays: 2,
    });
  });

  it('清空后不保留其他数据集的快照', async () => {
    await syncQimenPredictionLedger({
      prediction,
      panStyle: '飞盘',
      periodStarts: ['2026-06-11'],
      generatedDate: '2026-07-01',
    });

    await clearQimenPredictionSnapshots();

    await expect(getAllQimenPredictionSnapshots()).resolves.toEqual([]);
  });

  it('同周期的 v4 预测不会覆盖已有 v3 快照', async () => {
    localStorage.setItem(
      STORAGE_KEYS.QIMEN_PREDICTION_SNAPSHOTS,
      JSON.stringify([
        {
          id: 'qimen-cycle-v3:飞盘:2026-06-11:initial',
          modelVersion: 'qimen-cycle-v3',
          panStyle: '飞盘',
          lastPeriodStart: '2026-06-11',
          mode: 'initial',
          generatedDate: '2026-07-01',
          predictedDate: '2026-07-30',
          rangeStart: '2026-07-29',
          rangeEnd: '2026-07-30',
          status: 'pending',
        },
      ]),
    );

    await syncQimenPredictionLedger({
      prediction,
      panStyle: '飞盘',
      periodStarts: ['2026-06-11'],
      generatedDate: '2026-07-02',
    });

    const snapshots = await getAllQimenPredictionSnapshots();
    expect(snapshots.map((item) => item.modelVersion).sort()).toEqual([
      'qimen-cycle-v3',
      'qimen-cycle-v4',
    ]);
  });
});
