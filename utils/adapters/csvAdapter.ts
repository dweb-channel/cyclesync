/**
 * CSV 数据适配器
 * 处理 CSV 格式的数据导入和导出
 */

import { AppData, CycleEvent, ExternalData, ExternalPeriodDataEntry, UserSettings } from '../../types';
import { escapeCSV } from './dateHelpers';
import { exportToExternalFormat, importFromExternalFormat } from './jsonAdapter';

/**
 * 将应用数据导出为 CSV 格式
 * @param appData - 应用数据
 * @returns CSV 格式字符串
 */
export function exportToCSV(appData: AppData): string {
  const externalData = exportToExternalFormat(appData);

  const header = "日期,经期强度,症状,心情,备注";

  const rows = externalData.period_data.map(entry => {
    const date = entry.date;
    const flow = entry.flow || '未知';
    const symptomsStr = entry.symptoms?.join(', ') || '';
    const moodStr = entry.mood?.join(', ') || '';
    const noteStr = entry.notes || '';

    return [
      date,
      escapeCSV(flow),
      escapeCSV(symptomsStr),
      escapeCSV(moodStr),
      escapeCSV(noteStr)
    ].join(',');
  });

  return [header, ...rows].join('\n');
}

/**
 * 从 CSV 格式导入数据
 * @param csvText - CSV 格式字符串
 * @param currentSettings - 当前用户设置
 * @returns 导入的事件和更新后的设置
 */
export function importFromCSV(
  csvText: string,
  currentSettings: UserSettings
): { events: CycleEvent[]; settings: UserSettings } {
  const lines = csvText.trim().split(/\r?\n/);

  const hasHeader = lines[0] && (lines[0].includes('日期') || lines[0].toLowerCase().includes('date'));
  const startIndex = hasHeader ? 1 : 0;

  const entries: ExternalPeriodDataEntry[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);

    const dateRaw = parts[0]?.trim();
    const flowRaw = parts[1]?.trim();
    const symptomsRaw = parts[2]?.trim();

    if (!dateRaw) continue;

    const symptoms = parseSymptoms(symptomsRaw);
    const flow = parseFlow(flowRaw);

    entries.push({
      date: dateRaw,
      end_date: null,
      flow,
      symptoms,
      mood: [],
      notes: ''
    });
  }

  const mockExternalData: ExternalData = {
    settings: {
      notifications_enabled: false,
      reminder_days: 2,
      export_format: 'CSV'
    },
    period_data: entries
  };

  return importFromExternalFormat(mockExternalData, currentSettings);
}

/**
 * 解析症状字段
 */
function parseSymptoms(symptomsRaw: string | undefined): string[] {
  if (!symptomsRaw) return [];

  let clean = symptomsRaw;
  if (clean.startsWith('"') && clean.endsWith('"')) {
    clean = clean.slice(1, -1);
  }

  return clean
    .split(/[,，]/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

/**
 * 解析流量字段
 */
function parseFlow(flowRaw: string | undefined): string | undefined {
  if (!flowRaw || flowRaw === '未知' || flowRaw === 'Unknown') {
    return undefined;
  }
  return flowRaw;
}
