import type { PalaceProvider } from './dailyFeatures';
import type { ScoredQimenDay } from './predictionCore';
import type { QimenBacktestMetrics } from './predictionMetrics';

export const QIMEN_CYCLE_MODEL_VERSION = 'qimen-cycle-v4' as const;

export type QimenPredictionConfidence = 'insufficient' | 'experimental' | 'validated';
export type QimenPredictionMode = 'initial' | 'late-reforecast';

export interface QimenCyclePrediction {
  modelVersion: typeof QIMEN_CYCLE_MODEL_VERSION;
  predictedDate: string;
  rangeStart: string;
  rangeEnd: string;
  confidence: QimenPredictionConfidence;
  mode: QimenPredictionMode;
  score: number;
  sampleCycles: number;
  days: ScoredQimenDay[];
  peakDays: string[];
  summary: string;
  metrics: QimenBacktestMetrics | null;
  lateMetrics: QimenBacktestMetrics | null;
}

export interface QimenCycleUnavailable {
  status: 'overdue' | 'no-signal';
  lastPeriodStart: string;
}

export type QimenCycleResult = QimenCyclePrediction | QimenCycleUnavailable;

export interface QimenPredictionOptions {
  today?: Date;
  getPalaces?: PalaceProvider;
}
