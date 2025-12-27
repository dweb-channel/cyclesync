import { UserSettings } from '../../types';
import { STORAGE_KEYS, DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '../../constants/cycle.constants';
import { getDB, isIndexedDBAvailable } from './db';
import { getFromLocalStorage, saveToLocalStorage } from './localStorageHelper';

const SETTINGS_KEY = 'user_settings';

const DEFAULT_SETTINGS: UserSettings = {
  avgCycleLength: DEFAULT_CYCLE_LENGTH,
  avgPeriodLength: DEFAULT_PERIOD_LENGTH,
  language: 'zh'
};

const getSettingsFromLS = () => getFromLocalStorage<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
const saveSettingsToLS = (settings: UserSettings) => saveToLocalStorage(STORAGE_KEYS.SETTINGS, settings);

export async function getSettings(): Promise<UserSettings> {
  if (!isIndexedDBAvailable()) {
    console.warn('IndexedDB not available, using localStorage fallback');
    return getSettingsFromLS();
  }

  try {
    const db = await getDB();
    const settings = await db.get('settings', SETTINGS_KEY);
    return settings || DEFAULT_SETTINGS;
  } catch (e) {
    console.warn('IndexedDB read failed, using localStorage fallback:', e);
    return getSettingsFromLS();
  }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  if (!isIndexedDBAvailable()) {
    saveSettingsToLS(settings);
    return;
  }

  try {
    const db = await getDB();
    await db.put('settings', settings, SETTINGS_KEY);
  } catch (e) {
    console.warn('IndexedDB write failed, using localStorage fallback:', e);
    saveSettingsToLS(settings);
  }
}

export { DEFAULT_SETTINGS };
