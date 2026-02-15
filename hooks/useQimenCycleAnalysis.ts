import { useState, useEffect, useMemo } from 'react';
import { QimenSettings } from '../types';
import { scanMenstruationIndicators, ScanResult } from '../services/qimen';

interface UseQimenCycleAnalysisReturn {
  scanResult: ScanResult | undefined;
  isLoading: boolean;
}

/**
 * 奇门气血分析 hook
 * 基于 AI 预测的下次经期日期，调用分层门槛制扫描
 */
export function useQimenCycleAnalysis(
  nextPeriodDate: string | undefined,
  qimenSettings: QimenSettings,
): UseQimenCycleAnalysisReturn {
  const [scanResult, setScanResult] = useState<ScanResult | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  // 稳定化日期字符串，避免不必要的重算
  const dateKey = useMemo(() => {
    if (!nextPeriodDate || !qimenSettings.enabled) return null;
    return nextPeriodDate;
  }, [nextPeriodDate, qimenSettings.enabled]);

  useEffect(() => {
    if (!dateKey) {
      setScanResult(undefined);
      return;
    }

    setIsLoading(true);
    try {
      const result = scanMenstruationIndicators(
        new Date(dateKey),
        7,
        qimenSettings.panStyle,
      );
      setScanResult(result);
    } catch {
      setScanResult(undefined);
    } finally {
      setIsLoading(false);
    }
  }, [dateKey, qimenSettings.panStyle]);

  return { scanResult, isLoading };
}
