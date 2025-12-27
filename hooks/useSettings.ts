import { useState, useEffect, useCallback, useRef } from 'react';
import { UserSettings } from '../types';
import { STORAGE_KEYS, DEFAULT_CYCLE_LENGTH, DEFAULT_PERIOD_LENGTH } from '../constants/cycle.constants';
import { getSettings, saveSettings } from '../services/storage';
import { getFromLocalStorage } from '../services/storage/localStorageHelper';

const INITIAL_SETTINGS: UserSettings = {
  avgCycleLength: DEFAULT_CYCLE_LENGTH,
  avgPeriodLength: DEFAULT_PERIOD_LENGTH,
  language: 'zh'
};

// 同步初始化：从 localStorage 读取（用于首次渲染）
const getInitialSettings = () =>
  getFromLocalStorage<UserSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);

interface UseSettingsReturn {
  settings: UserSettings;
  loading: boolean;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
}

export function useSettings(): UseSettingsReturn {
  const [settings, setSettings] = useState<UserSettings>(getInitialSettings);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  // 异步加载：从 IndexedDB 读取（优先）
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    getSettings().then(storedSettings => {
      setSettings(storedSettings);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  // 持久化设置到 IndexedDB
  useEffect(() => {
    if (loading) return; // 等待初始加载完成
    saveSettings(settings).catch(e => {
      console.warn('Failed to save settings:', e);
    });
  }, [settings, loading]);

  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(INITIAL_SETTINGS);
  }, []);

  return { settings, loading, updateSettings, resetSettings };
}
