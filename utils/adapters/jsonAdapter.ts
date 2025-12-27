/**
 * JSON/外部格式数据适配器
 * 处理应用数据与外部 JSON 格式之间的转换
 */

import { AppData, CycleEvent, ExternalData, ExternalPeriodDataEntry, UserSettings } from '../../types';
import { formatDate, parseDate } from '../dateUtils';
import { toExternalDate } from './dateHelpers';
import { detectPeriodBoundaries, calculateAvgCycleLength } from './periodDetection';

/**
 * 将应用数据导出为外部 JSON 格式
 * @param appData - 应用数据
 * @returns 外部格式数据
 */
export function exportToExternalFormat(appData: AppData): ExternalData {
  const dailyMap: Record<string, ExternalPeriodDataEntry> = {};

  const getOrCreateEntry = (date: string): ExternalPeriodDataEntry => {
    if (!dailyMap[date]) {
      dailyMap[date] = {
        date: toExternalDate(date),
        end_date: null,
        flow: undefined,
        symptoms: [],
        mood: [],
        notes: ''
      };
    }
    return dailyMap[date];
  };

  // 展开经期开始事件为每日流量条目
  appData.events
    .filter(e => e.type === 'period_start')
    .forEach(event => {
      const startDate = parseDate(event.date);
      for (let i = 0; i < appData.settings.avgPeriodLength; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);
        const dateStr = formatDate(d);
        const entry = getOrCreateEntry(dateStr);
        entry.flow = (i === 0 && event.flow) ? event.flow : '较轻';
      }
    });

  // 添加症状和备注
  appData.events.forEach(event => {
    const entry = getOrCreateEntry(event.date);

    if (event.note) {
      entry.notes = entry.notes ? `${entry.notes} ${event.note}` : event.note;
    }
    if (event.symptoms?.length) {
      entry.symptoms = Array.from(new Set([...(entry.symptoms || []), ...event.symptoms]));
    }
    if (event.mood?.length) {
      entry.mood = Array.from(new Set([...(entry.mood || []), ...event.mood]));
    }
  });

  const period_data = Object.values(dailyMap).sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return {
    settings: {
      notifications_enabled: false,
      reminder_days: 2,
      export_format: 'CSV'
    },
    period_data
  };
}

/**
 * 从外部 JSON 格式导入数据
 * @param json - 外部格式 JSON 数据
 * @param currentSettings - 当前用户设置
 * @returns 导入的事件和更新后的设置
 */
export function importFromExternalFormat(
  json: unknown,
  currentSettings: UserSettings
): { events: CycleEvent[]; settings: UserSettings } {
  const external = json as ExternalData;

  if (!external.period_data || !Array.isArray(external.period_data)) {
    throw new Error("Invalid format: missing period_data array");
  }

  const { events, periodStartDates } = detectPeriodBoundaries(external.period_data);
  const newAvgCycle = calculateAvgCycleLength(periodStartDates, currentSettings.avgCycleLength);

  return {
    events,
    settings: {
      ...currentSettings,
      avgCycleLength: newAvgCycle
    }
  };
}
