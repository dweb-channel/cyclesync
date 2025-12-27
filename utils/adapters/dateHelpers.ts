/**
 * 日期格式转换工具
 * 处理应用内部格式（YYYY-MM-DD）与外部格式（ISO with Time）之间的转换
 */

/**
 * 将应用日期格式转换为外部日期格式
 * @param dateStr - YYYY-MM-DD 格式的日期字符串
 * @returns ISO 格式的日期字符串（带时间）
 */
export const toExternalDate = (dateStr: string): string => {
  return `${dateStr}T00:00:00.000`;
};

/**
 * 将外部日期格式转换为应用日期格式
 * @param isoStr - ISO 格式的日期字符串
 * @returns YYYY-MM-DD 格式的日期字符串
 */
export const toAppDate = (isoStr: string): string => {
  if (!isoStr) return '';
  return isoStr.split('T')[0];
};

/**
 * 转义 CSV 字段中的特殊字符
 * @param field - 原始字段值
 * @returns 转义后的字段值
 */
export const escapeCSV = (field: string | undefined): string => {
  if (!field) return '';
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
};
