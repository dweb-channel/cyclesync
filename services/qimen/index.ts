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

// 格局分析导出
export * from './patternAnalysis';

// 布局模块
export * from './layout';

// 经期气血分析导出
export * from './cycleAnalysis';

// 奇门经期预测导出
export * from './cycleIndicators';
export * from './dailyFeatures';
export * from './cyclePrediction';

import { QimenChart, QimenHealthInsight, QimenAuspiciousTime, QimenPanStyle } from '../../types';
import { getQimenCalculation } from './calculator';
import { generatePalaces } from './layout';
import { analyzePatterns } from './patternAnalysis';
import { analyzeHealth, batchAnalyzeHealth } from './healthAnalysis';

/**
 * 生成奇门盘
 */
export function generateChart(date: Date, panStyle: QimenPanStyle = '转盘'): QimenChart {
  const calc = getQimenCalculation(date, panStyle);
  const isYangDun = calc.juInfo.yinYang === '阳遁';

  // 调用 layout 模块生成九宫、值符、值使
  const { palaces, zhiFu, zhiShi } = generatePalaces(
    calc.juInfo.juNumber,
    isYangDun,
    calc.ganZhi.hourGan,
    calc.xunInfo.xunShou,
    calc.xunInfo.kongWang,
    panStyle,
  );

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
    zhiFu,
    zhiShi,
    palaces,
    patterns: analyzePatterns(palaces),
    kongWang: calc.xunInfo.kongWang,
  };
}

/**
 * 分析健康运势
 */
export function getHealthInsight(
  date: Date,
  panStyle: QimenPanStyle = '转盘',
  language: 'zh' | 'en' = 'zh',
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
  language: 'zh' | 'en' = 'zh',
): QimenAuspiciousTime[] {
  const results: QimenAuspiciousTime[] = [];

  // 遍历每天的12个时辰
  for (let d = 0; d < days; d++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + d);

    // 完整12时辰覆盖（每个时辰取起始小时）
    const hours = [23, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
    // 子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥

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
          cautions: insight.overallRating === 'neutral' ? [insight.recommendations[0] || ''] : [],
        });
      }
    }
  }

  // 按评分排序，取前10个
  return results.sort((a, b) => b.score - a.score).slice(0, 10);
}

/**
 * 格式化日期时间
 */
function formatDateTime(date: Date, language: 'zh' | 'en'): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();

  // 时辰对照（起始小时 → 时辰名）
  const shichenMap: Record<number, string> = {
    23: '子时',
    1: '丑时',
    3: '寅时',
    5: '卯时',
    7: '辰时',
    9: '巳时',
    11: '午时',
    13: '未时',
    15: '申时',
    17: '酉时',
    19: '戌时',
    21: '亥时',
  };

  if (language === 'zh') {
    return `${month}月${day}日 ${shichenMap[hour] || hour + ':00'}`;
  } else {
    const hourEnd = (hour + 2) % 24;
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
