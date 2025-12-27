/**
 * 周期相关常量 - 消除所有魔法数字
 * 遵循 DRY 原则：所有数值只在此定义一次
 */

// 排卵相关
export const DAYS_BEFORE_OVULATION = 14;           // 排卵日距下次经期天数
export const FERTILE_WINDOW_START = 4;             // 排卵前受孕窗口开始
export const FERTILE_WINDOW_END = 1;               // 排卵后受孕窗口结束

// 周期有效性校验
export const MIN_VALID_CYCLE_LENGTH = 15;          // 最短有效周期
export const MAX_VALID_CYCLE_LENGTH = 60;          // 最长有效周期
export const STRICT_MIN_CYCLE_LENGTH = 20;         // 严格最短（导入校验）
export const STRICT_MAX_CYCLE_LENGTH = 45;         // 严格最长（导入校验）

// 新周期判断
export const NEW_CYCLE_GAP_DAYS = 7;               // 判定为新周期的最小间隔
export const PERIOD_END_TOLERANCE_DAYS = 7;        // 经期结束日期容差（相对于平均经期长度）

// 默认值
export const DEFAULT_CYCLE_LENGTH = 28;
export const DEFAULT_PERIOD_LENGTH = 5;

// AI相关
export const AI_PREDICTION_DEBOUNCE_MS = 2000;     // AI预测防抖延迟
export const MIN_EVENTS_FOR_PREDICTION = 2;        // AI预测最少需要的事件数
export const AI_HISTORY_DAYS = 60;                 // AI分析历史数据天数

// 存储 Key
export const STORAGE_KEYS = {
  EVENTS: 'cyclesync_events',
  SETTINGS: 'cyclesync_settings',
  PREDICTION: 'cyclesync_prediction',
  API_KEY: 'cyclesync_api_key',
} as const;

// 时间转换常量
export const MS_PER_DAY = 1000 * 60 * 60 * 24;
