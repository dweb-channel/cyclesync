import { useState, useEffect, useMemo } from 'react';
import { CycleEvent, QimenSettings } from '../types';
import { predictQimenCycle, QimenCycleResult } from '../services/qimen';
import { syncQimenPredictionLedger } from '../services/storage';
import { formatDate } from '../utils/dateUtils';

interface UseQimenCycleAnalysisReturn {
  scanResult: QimenCycleResult | undefined;
  isLoading: boolean;
}

/**
 * 奇门气血分析 hook
 * 基于月经历史执行独立奇门经期预测
 */
export function useQimenCycleAnalysis(
  events: CycleEvent[],
  qimenSettings: QimenSettings,
): UseQimenCycleAnalysisReturn {
  const [scanResult, setScanResult] = useState<QimenCycleResult | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  // 只使用会影响奇门预测的月经开始日期作为输入指纹。
  const periodStartKey = useMemo(
    () =>
      events
        .filter((event) => event.type === 'period_start')
        .map((event) => event.date)
        .sort()
        .join('|'),
    [events],
  );
  const periodStarts = useMemo(
    () => (periodStartKey ? periodStartKey.split('|') : []),
    [periodStartKey],
  );
  const dateKey = qimenSettings.enabled ? periodStartKey : null;

  const predictionEvents = useMemo<CycleEvent[]>(
    () =>
      dateKey
        ? dateKey.split('|').map((date, index) => ({
            id: `qimen-period-${index}`,
            date,
            type: 'period_start',
          }))
        : [],
    [dateKey],
  );

  useEffect(() => {
    if (!dateKey) {
      setScanResult(undefined);
      setIsLoading(false);
      void syncQimenPredictionLedger({ periodStarts }).catch((error) => {
        console.warn('Failed to settle Qimen prediction ledger:', error);
      });
      return;
    }

    setIsLoading(true);
    const timer = window.setTimeout(() => {
      try {
        const result = predictQimenCycle(predictionEvents, qimenSettings.panStyle) ?? undefined;
        setScanResult(result);
        const prediction = result && 'predictedDate' in result ? result : undefined;
        void syncQimenPredictionLedger({
          prediction,
          panStyle: prediction ? qimenSettings.panStyle : undefined,
          periodStarts,
          generatedDate: prediction ? formatDate(new Date()) : undefined,
        }).catch((error) => {
          console.warn('Failed to sync Qimen prediction ledger:', error);
        });
      } catch {
        setScanResult(undefined);
      } finally {
        setIsLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [dateKey, periodStarts, predictionEvents, qimenSettings.panStyle]);

  return { scanResult, isLoading };
}
