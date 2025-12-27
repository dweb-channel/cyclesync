import { useState, useEffect, useCallback, useRef } from 'react';
import { CycleEvent, AiCyclePrediction, Language } from '../types';
import { predictCycle, isAiConfigured, clearApiKeyCache, isAiConfiguredSync } from '../services/aiService';
import {
  STORAGE_KEYS,
  AI_PREDICTION_DEBOUNCE_MS,
  MIN_EVENTS_FOR_PREDICTION
} from '../constants/cycle.constants';
import { getFromLocalStorage, saveToLocalStorage, removeFromLocalStorage } from '../services/storage/localStorageHelper';

interface UseAiPredictionReturn {
  prediction: AiCyclePrediction | undefined;
  isPredicting: boolean;
  aiConfigured: boolean;
  clearPrediction: () => void;
  refreshAiStatus: () => void;
  triggerPrediction: () => Promise<void>;
}

export function useAiPrediction(
  events: CycleEvent[],
  language: Language
): UseAiPredictionReturn {
  const [prediction, setPrediction] = useState<AiCyclePrediction | undefined>(() =>
    getFromLocalStorage<AiCyclePrediction | undefined>(STORAGE_KEYS.PREDICTION, undefined)
  );

  const [isPredicting, setIsPredicting] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(isAiConfiguredSync);
  const initialized = useRef(false);

  // 持久化预测结果
  useEffect(() => {
    if (prediction) {
      saveToLocalStorage(STORAGE_KEYS.PREDICTION, prediction);
    }
  }, [prediction]);

  // 检查 AI 配置状态（异步）
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    isAiConfigured().then(setAiConfigured);
  }, []);

  // 自动触发 AI 预测 - 使用常量替代魔法数字
  useEffect(() => {
    const periodStarts = events.filter(e => e.type === 'period_start');

    const runPrediction = async () => {
      const configured = await isAiConfigured();
      if (periodStarts.length < MIN_EVENTS_FOR_PREDICTION || !configured) {
        return;
      }

      setIsPredicting(true);
      const result = await predictCycle(events, language);
      if (result) {
        setPrediction(result);
      }
      setIsPredicting(false);
    };

    if (aiConfigured) {
      const timer = setTimeout(runPrediction, AI_PREDICTION_DEBOUNCE_MS);
      return () => clearTimeout(timer);
    }
  }, [events.length, language, aiConfigured]);

  const clearPrediction = useCallback(() => {
    setPrediction(undefined);
    removeFromLocalStorage(STORAGE_KEYS.PREDICTION);
  }, []);

  const refreshAiStatus = useCallback(() => {
    // 清除 API Key 缓存以确保读取最新值
    clearApiKeyCache();
    isAiConfigured().then(setAiConfigured);
  }, []);

  // 手动触发 AI 预测
  const triggerPrediction = useCallback(async () => {
    const periodStarts = events.filter(e => e.type === 'period_start');
    const configured = await isAiConfigured();

    if (periodStarts.length < MIN_EVENTS_FOR_PREDICTION || !configured) {
      return;
    }

    setIsPredicting(true);
    const result = await predictCycle(events, language);
    if (result) {
      setPrediction(result);
    }
    setIsPredicting(false);
  }, [events, language]);

  return {
    prediction,
    isPredicting,
    aiConfigured,
    clearPrediction,
    refreshAiStatus,
    triggerPrediction,
  };
}
