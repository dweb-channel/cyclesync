import { CycleEvent, UserSettings } from '../../types';
import { STORAGE_KEYS } from '../../constants/cycle.constants';
import { isIndexedDBAvailable } from './db';
import { saveEvents } from './cycleStorage';
import { saveSettings } from './settingsStorage';

const MIGRATION_KEY = 'cyclesync_migration_v1';

/**
 * 检查并执行数据迁移（从 localStorage 到 IndexedDB）
 * 只会执行一次
 */
export async function runMigrationIfNeeded(): Promise<void> {
  // 检查是否已迁移
  if (localStorage.getItem(MIGRATION_KEY) === 'done') {
    return;
  }

  // IndexedDB 不可用时跳过迁移
  if (!isIndexedDBAvailable()) {
    console.log('IndexedDB not available, skipping migration');
    return;
  }

  console.log('Starting data migration from localStorage to IndexedDB...');

  try {
    // 迁移事件数据
    const eventsJson = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (eventsJson) {
      const events: CycleEvent[] = JSON.parse(eventsJson);
      if (events.length > 0) {
        await saveEvents(events);
        console.log(`Migrated ${events.length} events`);
      }
    }

    // 迁移设置
    const settingsJson = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (settingsJson) {
      const settings: UserSettings = JSON.parse(settingsJson);
      await saveSettings(settings);
      console.log('Migrated settings');
    }

    // 标记迁移完成
    localStorage.setItem(MIGRATION_KEY, 'done');

    // 可选：清理 localStorage 中的旧数据（保留一段时间作为备份）
    // localStorage.removeItem(STORAGE_KEYS.EVENTS);
    // localStorage.removeItem(STORAGE_KEYS.SETTINGS);

    console.log('Migration completed successfully');
  } catch (e) {
    console.error('Migration failed:', e);
    // 不标记为完成，下次还会重试
  }
}

/**
 * 强制清理 localStorage 中的旧数据（在确认迁移成功后调用）
 */
export function cleanupLegacyStorage(): void {
  if (localStorage.getItem(MIGRATION_KEY) === 'done') {
    localStorage.removeItem(STORAGE_KEYS.EVENTS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    // 保留 API_KEY，因为它可能还没迁移到加密存储
    console.log('Legacy storage cleaned up');
  }
}
