/**
 * 奇门遁甲服务模块
 * 统一导出接口
 */

// 常量导出
export * from './constants';

// 计算工具导出
export * from './calculator';

// 健康分析导出
export * from './healthAnalysis';

// 布局模块（等待 @b 完成后取消注释）
// export * from './layout';

import { QimenChart, QimenHealthInsight, QimenAuspiciousTime, QimenPanStyle } from '../../types';
import { getQimenCalculation } from './calculator';
import { analyzeHealth, batchAnalyzeHealth } from './healthAnalysis';

/**
 * 生成奇门盘（占位，等 layout.ts 完成后实现）
 */
export function generateChart(
  date: Date,
  panStyle: QimenPanStyle = '转盘'
): QimenChart {
  // TODO: 等 layout.ts 完成后，调用完整的排盘逻辑
  // 目前返回基础计算结果的骨架
  const calc = getQimenCalculation(date, panStyle);

  // 临时返回占位数据，layout.ts 完成后替换
  return {
    datetime: date.toISOString(),
    solarTerms: calc.juInfo.solarTerm,
    ganZhi: {
      year: calc.ganZhi.year,
      month: calc.ganZhi.month,
      day: calc.ganZhi.day,
      hour: calc.ganZhi.hour,
    },
    yinYang: calc.juInfo.yinYang,
    juNumber: calc.juInfo.juNumber,
    panStyle,
    panType: '时盘' as const,
    zhiFu: { star: '天心' as const, palace: calc.zhiFuPalace as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 },
    zhiShi: { gate: '开门' as const, palace: calc.zhiShiPalace as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 },
    palaces: [], // TODO: layout.ts 填充九宫
    patterns: [], // TODO: 格局分析
    kongWang: calc.xunInfo.kongWang,
  };
}

/**
 * 分析健康运势
 */
export function getHealthInsight(
  date: Date,
  panStyle: QimenPanStyle = '转盘',
  language: 'zh' | 'en' = 'zh'
): QimenHealthInsight {
  const chart = generateChart(date, panStyle);
  return analyzeHealth(chart, language);
}

/**
 * 择日功能：查找未来N天的吉时
 */
export function findAuspiciousTimes(
  startDate: Date,
  days: number = 7,
  panStyle: QimenPanStyle = '转盘',
  language: 'zh' | 'en' = 'zh'
): QimenAuspiciousTime[] {
  const results: QimenAuspiciousTime[] = [];

  // 遍历每天的12个时辰
  for (let d = 0; d < days; d++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + d);

    // 检查主要时辰（6:00-20:00，每2小时一个时辰）
    const hours = [7, 9, 11, 13, 15, 17, 19]; // 卯、辰、巳、午、未、申、酉时

    for (const hour of hours) {
      const checkDate = new Date(date);
      checkDate.setHours(hour, 0, 0, 0);

      const chart = generateChart(checkDate, panStyle);
      const insight = analyzeHealth(chart, language);

      // 只保留评分较好的时辰
      if (insight.overallRating !== 'caution') {
        const score = insight.overallRating === 'good' ? 80 : 60;
        const rating = score >= 80 ? '优' : score >= 70 ? '良' : score >= 60 ? '中' : '差';

        results.push({
          datetime: formatDateTime(checkDate, language),
          score,
          rating,
          reasons: insight.details.slice(0, 2),
          cautions: insight.overallRating === 'neutral'
            ? [insight.recommendations[0] || '']
            : [],
        });
      }
    }
  }

  // 按评分排序，取前10个
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

/**
 * 格式化日期时间
 */
function formatDateTime(date: Date, language: 'zh' | 'en'): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();

  // 时辰对照
  const shichenMap: Record<number, string> = {
    7: '卯时',
    9: '辰时',
    11: '巳时',
    13: '午时',
    15: '未时',
    17: '申时',
    19: '酉时',
  };

  if (language === 'zh') {
    return `${month}月${day}日 ${shichenMap[hour] || hour + ':00'}`;
  } else {
    const hourEnd = hour + 2;
    return `${month}/${day} ${hour}:00-${hourEnd}:00`;
  }
}

/**
 * 统一服务接口
 */
export const qimenService = {
  /** 生成奇门盘 */
  generateChart,

  /** 分析健康运势 */
  analyzeHealth: getHealthInsight,

  /** 查找吉时 */
  findAuspiciousTimes,

  /** 批量分析（内部使用） */
  batchAnalyze: batchAnalyzeHealth,
};

export default qimenService;
