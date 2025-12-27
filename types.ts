export type Language = 'en' | 'zh';

export interface CycleEvent {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  type: 'period_start' | 'period_end' | 'symptom';
  note?: string;
  // Extended properties to preserve imported data fidelity
  flow?: string;
  symptoms?: string[];
  mood?: string[];
}

export interface UserSettings {
  avgCycleLength: number; // default 28
  avgPeriodLength: number; // default 5
  language: Language;
}

export enum Phase {
  Menstrual = 'Menstrual',
  Follicular = 'Follicular',
  Ovulation = 'Ovulation',
  Luteal = 'Luteal',
}

export interface AiCyclePrediction {
  nextPeriodDate: string; // YYYY-MM-DD
  predictedCycleLength: number;
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
  // 增强字段：更自然的预测表达
  relativeDate: string; // "明天"、"后天"、"3天后"
  symptomAnalysis?: string; // 症状分析摘要（可选）
}

export interface AppData {
  version: number;
  settings: UserSettings;
  events: CycleEvent[];
  lastPrediction?: AiCyclePrediction;
}

// --- External Import/Export Types ---

export interface ExternalPeriodDataEntry {
  date: string; // ISO string with time e.g. 2024-11-10T00:00:00.000
  end_date: string | null;
  flow?: string;
  symptoms?: string[];
  mood?: string[];
  notes?: string;
}

export interface ExternalSettings {
  notifications_enabled: boolean;
  reminder_days: number;
  export_format: string;
}

export interface ExternalData {
  settings: ExternalSettings;
  period_data: ExternalPeriodDataEntry[];
}