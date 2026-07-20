import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CycleEvent, QimenSettings } from '../types';
import { predictQimenCycle } from '../services/qimen';
import { syncQimenPredictionLedger } from '../services/storage';
import { useQimenCycleAnalysis } from './useQimenCycleAnalysis';

vi.mock('../services/qimen', () => ({
  predictQimenCycle: vi.fn(),
}));

vi.mock('../services/storage', () => ({
  syncQimenPredictionLedger: vi.fn(),
}));

const settings: QimenSettings = { enabled: true, panStyle: '转盘' };
const prediction = {
  modelVersion: 'qimen-cycle-v4' as const,
  predictedDate: '2026-07-18',
  rangeStart: '2026-07-17',
  rangeEnd: '2026-07-19',
  confidence: 'insufficient' as const,
  mode: 'initial' as const,
  score: 42,
  sampleCycles: 1,
  days: [],
  peakDays: ['2026-07-18'],
  summary: '奇门主峰位于 2026-07-17 至 2026-07-19',
  metrics: null,
  lateMetrics: null,
};

describe('useQimenCycleAnalysis', () => {
  beforeEach(() => {
    vi.mocked(predictQimenCycle).mockReset().mockReturnValue(prediction);
    vi.mocked(syncQimenPredictionLedger).mockReset().mockResolvedValue(undefined);
  });

  it('月经开始日期变化时即使事件数量不变也会重算', async () => {
    const first: CycleEvent[] = [
      { id: '1', date: '2026-06-11', type: 'period_start' },
      { id: '2', date: '2026-05-05', type: 'period_start' },
    ];
    const { rerender } = renderHook(({ events }) => useQimenCycleAnalysis(events, settings), {
      initialProps: { events: first },
    });

    await waitFor(() => expect(predictQimenCycle).toHaveBeenCalledTimes(1));

    rerender({
      events: [
        { id: '1', date: '2026-06-12', type: 'period_start' },
        { id: '2', date: '2026-05-05', type: 'period_start' },
      ],
    });

    await waitFor(() => expect(predictQimenCycle).toHaveBeenCalledTimes(2));
  });

  it('奇门关闭时不执行预测', async () => {
    renderHook(() => useQimenCycleAnalysis([], { ...settings, enabled: false }));

    await waitFor(() => expect(predictQimenCycle).not.toHaveBeenCalled());
  });

  it('仅症状内容变化时不重复执行奇门预测', async () => {
    const first: CycleEvent[] = [
      { id: '1', date: '2026-06-11', type: 'period_start' },
      { id: '2', date: '2026-05-05', type: 'period_start' },
    ];
    const { rerender } = renderHook(({ events }) => useQimenCycleAnalysis(events, settings), {
      initialProps: { events: first },
    });
    await waitFor(() => expect(predictQimenCycle).toHaveBeenCalledTimes(1));

    rerender({ events: [{ ...first[0], symptoms: ['fatigue'] }, first[1]] });
    await new Promise((resolve) => window.setTimeout(resolve, 20));

    expect(predictQimenCycle).toHaveBeenCalledTimes(1);
  });

  it('展示预测时同步前瞻账本', async () => {
    const events: CycleEvent[] = [
      { id: '1', date: '2026-06-11', type: 'period_start' },
      { id: '2', date: '2026-05-05', type: 'period_start' },
    ];

    renderHook(() => useQimenCycleAnalysis(events, settings));

    await waitFor(() =>
      expect(syncQimenPredictionLedger).toHaveBeenCalledWith(
        expect.objectContaining({
          prediction,
          panStyle: '转盘',
          periodStarts: ['2026-05-05', '2026-06-11'],
        }),
      ),
    );
  });

  it('账本写入失败不影响预测展示', async () => {
    vi.mocked(syncQimenPredictionLedger).mockRejectedValueOnce(new Error('storage failed'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const events: CycleEvent[] = [{ id: '1', date: '2026-06-11', type: 'period_start' }];

    const { result } = renderHook(() => useQimenCycleAnalysis(events, settings));

    await waitFor(() => expect(result.current.scanResult).toEqual(prediction));
    await waitFor(() => expect(warn).toHaveBeenCalled());
    warn.mockRestore();
  });
});
