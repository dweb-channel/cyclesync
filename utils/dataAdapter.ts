/**
 * 数据适配器 - 向后兼容导出
 *
 * 此文件已重构为多个模块：
 * - adapters/dateHelpers.ts - 日期格式转换
 * - adapters/periodDetection.ts - 经期边界检测
 * - adapters/jsonAdapter.ts - JSON 格式导入/导出
 * - adapters/csvAdapter.ts - CSV 格式导入/导出
 *
 * 保留此文件以确保现有导入路径继续工作
 */

export {
  exportToCSV,
  importFromCSV,
  exportToExternalFormat,
  importFromExternalFormat,
} from './adapters';
