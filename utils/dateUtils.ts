/**
 * 日期工具函数
 * 轻量级实现，避免引入重量级日期库
 */

/**
 * 将日期格式化为 YYYY-MM-DD 字符串
 * @param date - 要格式化的日期对象
 * @returns 格式化后的日期字符串
 * @example
 * formatDate(new Date(2024, 0, 15)) // '2024-01-15'
 */
export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * 在日期上添加指定天数
 * @param date - 基准日期
 * @param days - 要添加的天数（可为负数）
 * @returns 新的日期对象（不修改原对象）
 * @example
 * addDays(new Date(2024, 0, 1), 10) // 2024-01-11
 */
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

/**
 * 获取指定月份的所有日期
 * @param year - 年份
 * @param month - 月份（0-11，0 表示一月）
 * @returns 该月所有日期的数组
 * @example
 * getDaysInMonth(2024, 0) // 返回 2024 年 1 月的 31 天
 */
export const getDaysInMonth = (year: number, month: number): Date[] => {
  const date = new Date(year, month, 1);
  const days: Date[] = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
};

/**
 * 计算两个日期之间的天数差（绝对值）
 * @param d1 - 第一个日期
 * @param d2 - 第二个日期
 * @returns 天数差的绝对值
 * @example
 * getDayDiff(new Date(2024, 0, 1), new Date(2024, 0, 11)) // 10
 */
export const getDayDiff = (d1: Date, d2: Date): number => {
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * 判断两个日期是否为同一天
 * @param d1 - 第一个日期
 * @param d2 - 第二个日期
 * @returns 是否为同一天
 */
export const isSameDay = (d1: Date, d2: Date): boolean => {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

/**
 * 解析 YYYY-MM-DD 格式的日期字符串
 * @param dateStr - YYYY-MM-DD 格式的日期字符串
 * @returns 解析后的日期对象
 * @example
 * parseDate('2024-01-15') // Date object for Jan 15, 2024
 */
export const parseDate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};
