import { useState, useCallback, useEffect, useRef } from 'react';
import { CycleEvent } from '../types';
import { STORAGE_KEYS } from '../constants/cycle.constants';
import { formatDate } from '../utils/dateUtils';
import { getAllEvents, saveEvents } from '../services/storage';
import { getFromLocalStorage } from '../services/storage/localStorageHelper';

interface DayLogData {
  date: Date;
  isPeriodStart: boolean;
  isPeriodEnd: boolean;
  symptoms: string[];
  mood: string[];
  note: string;
}

interface UseCycleDataReturn {
  events: CycleEvent[];
  loading: boolean;
  addOrUpdateDayLog: (data: DayLogData) => void;
  resetEvents: (initialEvents: CycleEvent[]) => void;
  importEvents: (newEvents: CycleEvent[]) => void;
}

// 同步初始化：从 localStorage 读取（用于首次渲染）
const getInitialEvents = (fallback: CycleEvent[]) =>
  getFromLocalStorage<CycleEvent[]>(STORAGE_KEYS.EVENTS, fallback);

export function useCycleData(initialEvents: CycleEvent[]): UseCycleDataReturn {
  const [events, setEvents] = useState<CycleEvent[]>(() => getInitialEvents(initialEvents));
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  // 异步加载：从 IndexedDB 读取（优先）
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    getAllEvents().then(storedEvents => {
      if (storedEvents.length > 0) {
        setEvents(storedEvents);
      }
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  // 持久化事件数据到 IndexedDB
  useEffect(() => {
    if (loading) return; // 等待初始加载完成
    saveEvents(events).catch(e => {
      console.warn('Failed to save events:', e);
    });
  }, [events, loading]);

  const addOrUpdateDayLog = useCallback((data: DayLogData) => {
    const dateStr = formatDate(data.date);

    setEvents(prev => {
      // 移除该日期的所有现有事件以进行清洁更新
      const filtered = prev.filter(e => e.date !== dateStr);
      const newEvents = [...filtered];

      if (data.isPeriodStart) {
        // 创建包含所有数据的经期开始事件
        newEvents.push({
          id: `start_${dateStr}_${Date.now()}`,
          date: dateStr,
          type: 'period_start',
          symptoms: data.symptoms,
          mood: data.mood,
          note: data.note
        });
      } else if (data.isPeriodEnd) {
        // 创建经期结束事件
        newEvents.push({
          id: `end_${dateStr}_${Date.now()}`,
          date: dateStr,
          type: 'period_end',
          symptoms: data.symptoms,
          mood: data.mood,
          note: data.note
        });
      } else if (data.symptoms.length > 0 || data.mood.length > 0 || data.note.trim() !== '') {
        // 非经期开始/结束但有数据 -> 症状事件
        newEvents.push({
          id: `log_${dateStr}_${Date.now()}`,
          date: dateStr,
          type: 'symptom',
          symptoms: data.symptoms,
          mood: data.mood,
          note: data.note
        });
      }

      return newEvents;
    });
  }, []);

  const resetEvents = useCallback((initialEvents: CycleEvent[]) => {
    setEvents(initialEvents);
  }, []);

  const importEvents = useCallback((newEvents: CycleEvent[]) => {
    setEvents(newEvents);
  }, []);

  return { events, loading, addOrUpdateDayLog, resetEvents, importEvents };
}
