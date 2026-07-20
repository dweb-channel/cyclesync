import type { QimenPanStyle } from '../../types';
import { STORAGE_KEYS } from '../../constants/cycle.constants';
import type { QimenCyclePrediction } from '../qimen/cyclePredictionTypes';
import {
  createQimenPredictionSnapshot,
  settleQimenPredictionSnapshots,
  type QimenPredictionSnapshot,
} from '../qimen/predictionLedger';
import { getDB, isIndexedDBAvailable } from './db';
import {
  getFromLocalStorage,
  removeFromLocalStorage,
  saveToLocalStorage,
} from './localStorageHelper';

interface SyncQimenPredictionLedgerInput {
  periodStarts: string[];
  prediction?: QimenCyclePrediction;
  panStyle?: QimenPanStyle;
  generatedDate?: string;
}

const getSnapshotsFromLocalStorage = () =>
  getFromLocalStorage<QimenPredictionSnapshot[]>(STORAGE_KEYS.QIMEN_PREDICTION_SNAPSHOTS, []);

let mutationQueue: Promise<void> = Promise.resolve();

function enqueue(operation: () => Promise<void>): Promise<void> {
  const next = mutationQueue.then(operation, operation);
  mutationQueue = next.catch(() => undefined);
  return next;
}

async function readSnapshots(): Promise<QimenPredictionSnapshot[]> {
  if (!isIndexedDBAvailable()) return getSnapshotsFromLocalStorage();

  try {
    const db = await getDB();
    return await db.getAll('qimenPredictionSnapshots');
  } catch (error) {
    console.warn('IndexedDB Qimen snapshot read failed, using localStorage fallback:', error);
    return getSnapshotsFromLocalStorage();
  }
}

async function saveSnapshots(snapshots: QimenPredictionSnapshot[]): Promise<void> {
  if (!isIndexedDBAvailable()) {
    saveToLocalStorage(STORAGE_KEYS.QIMEN_PREDICTION_SNAPSHOTS, snapshots);
    return;
  }

  try {
    const db = await getDB();
    const transaction = db.transaction('qimenPredictionSnapshots', 'readwrite');
    await transaction.store.clear();
    for (const snapshot of snapshots) await transaction.store.put(snapshot);
    await transaction.done;
  } catch (error) {
    console.warn('IndexedDB Qimen snapshot write failed, using localStorage fallback:', error);
    saveToLocalStorage(STORAGE_KEYS.QIMEN_PREDICTION_SNAPSHOTS, snapshots);
  }
}

export async function getAllQimenPredictionSnapshots(): Promise<QimenPredictionSnapshot[]> {
  await mutationQueue;
  return readSnapshots();
}

export function syncQimenPredictionLedger(input: SyncQimenPredictionLedgerInput): Promise<void> {
  return enqueue(async () => {
    const existing = await readSnapshots();
    const snapshots = settleQimenPredictionSnapshots(existing, input.periodStarts);

    if (input.prediction && input.panStyle && input.generatedDate) {
      const lastPeriodStart = [...new Set(input.periodStarts)].sort().at(-1);
      if (lastPeriodStart) {
        const candidate = createQimenPredictionSnapshot(
          input.prediction,
          input.panStyle,
          lastPeriodStart,
          input.generatedDate,
        );
        if (!snapshots.some((snapshot) => snapshot.id === candidate.id)) {
          snapshots.push(candidate);
        }
      }
    }

    await saveSnapshots(snapshots);
  });
}

export function clearQimenPredictionSnapshots(): Promise<void> {
  return enqueue(async () => {
    removeFromLocalStorage(STORAGE_KEYS.QIMEN_PREDICTION_SNAPSHOTS);
    if (!isIndexedDBAvailable()) return;

    try {
      const db = await getDB();
      await db.clear('qimenPredictionSnapshots');
    } catch (error) {
      console.warn('IndexedDB Qimen snapshot clear failed:', error);
    }
  });
}
