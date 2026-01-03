import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  QimenChart,
  QimenHealthInsight,
  QimenAuspiciousTime,
  QimenSettings,
  Language,
} from '../types';
import {
  getFromLocalStorage,
  saveToLocalStorage,
} from '../services/storage/localStorageHelper';

const STORAGE_KEY_QIMEN_CACHE = 'cyclesync_qimen_cache';
const CACHE_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours (same shichen)

interface QimenCache {
  chart: QimenChart;
  insight: QimenHealthInsight;
  timestamp: number;
}

interface UseQimenPredictionReturn {
  chart: QimenChart | undefined;
  insight: QimenHealthInsight | undefined;
  auspiciousTimes: QimenAuspiciousTime[];
  isLoading: boolean;
  error: string | undefined;
  refresh: () => Promise<void>;
  fetchAuspiciousTimes: (days?: number) => Promise<void>;
}

/**
 * Hook for Qimen Dunjia (奇门遁甲) predictions
 * Provides health insights and auspicious time recommendations
 */
export function useQimenPrediction(
  settings: QimenSettings,
  language: Language
): UseQimenPredictionReturn {
  const [chart, setChart] = useState<QimenChart | undefined>();
  const [insight, setInsight] = useState<QimenHealthInsight | undefined>();
  const [auspiciousTimes, setAuspiciousTimes] = useState<QimenAuspiciousTime[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  // Check if cache is valid
  const isCacheValid = useCallback((cache: QimenCache | null): boolean => {
    if (!cache) return false;
    const now = Date.now();
    return now - cache.timestamp < CACHE_DURATION_MS;
  }, []);

  // Load cached data on mount
  useEffect(() => {
    if (!settings.enabled) return;

    const cached = getFromLocalStorage<QimenCache | null>(
      STORAGE_KEY_QIMEN_CACHE,
      null
    );
    if (isCacheValid(cached)) {
      setChart(cached!.chart);
      setInsight(cached!.insight);
    }
  }, [settings.enabled, isCacheValid]);

  // Generate current Qimen chart
  const generateChart = useCallback(async (): Promise<QimenChart | null> => {
    // TODO: Replace with actual qimenService call once b completes extraction
    // For now, return null to indicate service not ready
    // This will be: return await qimenService.generateChart(new Date(), settings.panStyle);
    return null;
  }, [settings.panStyle]);

  // Analyze health from chart
  const analyzeHealth = useCallback(
    async (qimenChart: QimenChart): Promise<QimenHealthInsight> => {
      // TODO: Replace with actual analysis once service is ready
      const disclaimer =
        language === 'zh'
          ? '仅供参考，不作为医疗建议'
          : 'For reference only, not medical advice';

      return {
        date: new Date().toISOString().split('T')[0],
        overallRating: 'neutral',
        summary:
          language === 'zh' ? '奇门服务加载中...' : 'Qimen service loading...',
        details: [],
        recommendations: [],
        disclaimer,
      };
    },
    [language]
  );

  // Main refresh function
  const refresh = useCallback(async () => {
    if (!settings.enabled) return;

    setIsLoading(true);
    setError(undefined);

    try {
      const newChart = await generateChart();
      if (newChart) {
        const newInsight = await analyzeHealth(newChart);

        setChart(newChart);
        setInsight(newInsight);

        // Cache the results
        const cache: QimenCache = {
          chart: newChart,
          insight: newInsight,
          timestamp: Date.now(),
        };
        saveToLocalStorage(STORAGE_KEY_QIMEN_CACHE, cache);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate Qimen chart';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [settings.enabled, generateChart, analyzeHealth]);

  // Fetch auspicious times for health activities
  const fetchAuspiciousTimes = useCallback(
    async (days: number = 7) => {
      if (!settings.enabled) return;

      setIsLoading(true);
      try {
        // TODO: Replace with actual qimenService.findAuspiciousTimes call
        // const times = await qimenService.findAuspiciousTimes('疾病', days);
        // setAuspiciousTimes(times);
        setAuspiciousTimes([]);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Failed to fetch auspicious times';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [settings.enabled]
  );

  // Auto-refresh when settings change
  useEffect(() => {
    if (settings.enabled && !chart) {
      refresh();
    }
  }, [settings.enabled, chart, refresh]);

  return {
    chart,
    insight,
    auspiciousTimes,
    isLoading,
    error,
    refresh,
    fetchAuspiciousTimes,
  };
}
