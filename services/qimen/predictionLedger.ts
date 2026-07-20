import type { QimenPanStyle } from '../../types';
import type { QimenCyclePrediction, QimenPredictionMode } from './cyclePredictionTypes';
import { getIsoDateDayDiff } from './predictionMetrics';

export type QimenSnapshotStatus = 'pending' | 'eligible' | 'backfilled';

export interface QimenPredictionSnapshot {
  id: string;
  modelVersion: string;
  panStyle: QimenPanStyle;
  lastPeriodStart: string;
  mode: QimenPredictionMode;
  generatedDate: string;
  predictedDate: string;
  rangeStart: string;
  rangeEnd: string;
  status: QimenSnapshotStatus;
  actualDate?: string;
  absoluteErrorDays?: number;
}

function createSnapshotId(
  prediction: QimenCyclePrediction,
  panStyle: QimenPanStyle,
  lastPeriodStart: string,
  generatedDate: string,
): string {
  const parts = [prediction.modelVersion, panStyle, lastPeriodStart, prediction.mode];
  if (prediction.mode === 'late-reforecast') parts.push(generatedDate);
  return parts.join(':');
}

export function createQimenPredictionSnapshot(
  prediction: QimenCyclePrediction,
  panStyle: QimenPanStyle,
  lastPeriodStart: string,
  generatedDate: string,
): QimenPredictionSnapshot {
  return {
    id: createSnapshotId(prediction, panStyle, lastPeriodStart, generatedDate),
    modelVersion: prediction.modelVersion,
    panStyle,
    lastPeriodStart,
    mode: prediction.mode,
    generatedDate,
    predictedDate: prediction.predictedDate,
    rangeStart: prediction.rangeStart,
    rangeEnd: prediction.rangeEnd,
    status: 'pending',
  };
}

export function settleQimenPredictionSnapshots(
  snapshots: QimenPredictionSnapshot[],
  periodStarts: string[],
): QimenPredictionSnapshot[] {
  const starts = [...new Set(periodStarts)].sort();

  return snapshots.map((snapshot) => {
    if (snapshot.status !== 'pending') return snapshot;
    const actualDate = starts.find((date) => date > snapshot.lastPeriodStart);
    if (!actualDate) return snapshot;

    return {
      ...snapshot,
      status: actualDate > snapshot.generatedDate ? 'eligible' : 'backfilled',
      actualDate,
      absoluteErrorDays: getIsoDateDayDiff(snapshot.predictedDate, actualDate),
    };
  });
}
