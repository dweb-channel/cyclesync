import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { CycleEvent, UserSettings } from '../../types';
import type { QimenPredictionSnapshot } from '../qimen/predictionLedger';

const DB_NAME = 'cyclesync-db';
const DB_VERSION = 2;

interface CycleSyncDB extends DBSchema {
  events: {
    key: string;
    value: CycleEvent;
    indexes: { 'by-date': string; 'by-type': string };
  };
  settings: {
    key: string;
    value: UserSettings;
  };
  secrets: {
    key: string;
    // 存储为 number[] 以确保 IndexedDB 正确序列化
    value: {
      iv: number[];
      ciphertext: number[];
    };
  };
  qimenPredictionSnapshots: {
    key: string;
    value: QimenPredictionSnapshot;
    indexes: { 'by-status': QimenPredictionSnapshot['status']; 'by-cycle': string };
  };
}

let dbInstance: IDBPDatabase<CycleSyncDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<CycleSyncDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<CycleSyncDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Events store
      if (!db.objectStoreNames.contains('events')) {
        const eventStore = db.createObjectStore('events', { keyPath: 'id' });
        eventStore.createIndex('by-date', 'date');
        eventStore.createIndex('by-type', 'type');
      }

      // Settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings');
      }

      // Secrets store (for encrypted API key)
      if (!db.objectStoreNames.contains('secrets')) {
        db.createObjectStore('secrets');
      }

      if (!db.objectStoreNames.contains('qimenPredictionSnapshots')) {
        const snapshotStore = db.createObjectStore('qimenPredictionSnapshots', {
          keyPath: 'id',
        });
        snapshotStore.createIndex('by-status', 'status');
        snapshotStore.createIndex('by-cycle', 'lastPeriodStart');
      }
    },
  });

  return dbInstance;
}

export function isIndexedDBAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}
