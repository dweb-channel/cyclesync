import { ExternalData, AiCyclePrediction } from '../types';

/**
 * 验证外部导入数据格式
 * 解决 importFromExternalFormat 缺少运行时验证的问题
 */
export function validateExternalData(data: unknown): data is ExternalData {
  if (!data || typeof data !== 'object') return false;

  const obj = data as Record<string, unknown>;

  if (!Array.isArray(obj.period_data)) return false;

  // 验证每条记录
  for (const entry of obj.period_data) {
    if (typeof entry !== 'object' || entry === null) return false;
    const e = entry as Record<string, unknown>;
    if (typeof e.date !== 'string') return false;
  }

  return true;
}

/**
 * 验证 AI 预测结果
 */
export function validateAiPrediction(data: unknown): data is AiCyclePrediction {
  if (!data || typeof data !== 'object') return false;

  const obj = data as Record<string, unknown>;

  // 基础字段验证
  const hasBaseFields = (
    typeof obj.nextPeriodDate === 'string' &&
    typeof obj.predictedCycleLength === 'number' &&
    typeof obj.reasoning === 'string' &&
    ['high', 'medium', 'low'].includes(obj.confidence as string)
  );

  if (!hasBaseFields) return false;

  // 新增字段验证：relativeDate 必须存在
  if (typeof obj.relativeDate !== 'string') return false;

  // symptomAnalysis 是可选的，但如果存在必须是字符串
  if (obj.symptomAnalysis !== undefined && typeof obj.symptomAnalysis !== 'string') {
    return false;
  }

  return true;
}

/**
 * 验证日期字符串格式 (YYYY-MM-DD)
 */
export function isValidDateString(str: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(Date.parse(str));
}
