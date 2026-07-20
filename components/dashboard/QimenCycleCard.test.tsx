import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { QimenCyclePrediction } from '../../services/qimen';
import { QimenCycleCard } from './QimenCycleCard';

const prediction: QimenCyclePrediction = {
  modelVersion: 'qimen-cycle-v4',
  predictedDate: '2026-07-18',
  rangeStart: '2026-07-17',
  rangeEnd: '2026-07-19',
  confidence: 'insufficient',
  mode: 'initial',
  score: 42,
  sampleCycles: 3,
  days: [],
  peakDays: ['2026-07-18'],
  summary: '奇门主峰位于 2026-07-17 至 2026-07-19',
  metrics: null,
  lateMetrics: null,
};

describe('QimenCycleCard', () => {
  it('展示奇门预测日期、主峰范围和数据不足状态', () => {
    render(<QimenCycleCard scanResult={prediction} isLoading={false} language="zh" />);

    expect(screen.getByText('奇门经期预测')).toBeInTheDocument();
    expect(screen.getByText('2026-07-18')).toBeInTheDocument();
    expect(screen.getByText(/2026-07-17 至 2026-07-19/)).toBeInTheDocument();
    expect(screen.getByText('数据不足')).toBeInTheDocument();
  });

  it('已验证状态展示回测 MAE', () => {
    render(
      <QimenCycleCard
        scanResult={{
          ...prediction,
          confidence: 'validated',
          metrics: {
            folds: 6,
            qimenMae: 1.7,
            baselineMae: 2,
            qimenWithin2Rate: 0.8,
            baselineWithin2Rate: 0.8,
          },
        }}
        isLoading={false}
        language="zh"
      />,
    );

    expect(screen.getByText('已验证')).toBeInTheDocument();
    expect(screen.getByText(/平均误差 1.7 天/)).toBeInTheDocument();
    expect(screen.getByText(/周期基线 2.0 天/)).toBeInTheDocument();
  });

  it('超过候选范围时提示记录新的月经开始日', () => {
    render(
      <QimenCycleCard
        scanResult={{ status: 'overdue', lastPeriodStart: '2026-01-01' }}
        isLoading={false}
        language="zh"
      />,
    );

    expect(screen.getByText('预测范围已过期')).toBeInTheDocument();
    expect(screen.getByText(/记录新的月经开始日/)).toBeInTheDocument();
  });

  it('晚到重估展示模式和对应误差', () => {
    render(
      <QimenCycleCard
        scanResult={{
          ...prediction,
          mode: 'late-reforecast',
          lateMetrics: {
            folds: 11,
            qimenMae: 7.8,
            baselineMae: 10.6,
            qimenWithin2Rate: 0.18,
            baselineWithin2Rate: 0.09,
          },
        }}
        isLoading={false}
        language="zh"
      />,
    );

    expect(screen.getByText('晚到重估')).toBeInTheDocument();
    expect(screen.getByText(/晚到误差 7.8 天/)).toBeInTheDocument();
    expect(screen.getByText(/原预测 10.6 天/)).toBeInTheDocument();
  });
});
