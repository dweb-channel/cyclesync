/**
 * 奇门遁甲健康分析模块
 * 基于门、星、神分析健康运势
 */

import { QimenChart, QimenHealthInsight, Gate, Star, Spirit } from '../../types';
import {
  HEALTH_GATES,
  HEALTH_STARS,
  GATE_LUCK,
  STAR_LUCK,
  GOD_LUCK,
} from './constants';

// 八神健康解读
const HEALTH_SPIRITS: Record<Spirit, string> = {
  '值符': '贵人相助，利于求医',
  '腾蛇': '思虑过多，注意睡眠',
  '太阴': '阴气较重，宜温补',
  '六合': '人际和谐，心情愉悦',
  '白虎': '注意外伤，谨慎行动',
  '玄武': '提防小人，心神不宁',
  '九地': '宜静养，不宜剧烈运动',
  '九天': '精神振奋，适合锻炼',
};

// 综合评分权重
const WEIGHTS = {
  gate: 0.4,    // 门权重最高
  star: 0.35,   // 星次之
  spirit: 0.25, // 神辅助
};

// 吉凶转评分
const LUCK_SCORES: Record<'good' | 'bad' | 'neutral', number> = {
  good: 80,
  neutral: 60,
  bad: 40,
};

/**
 * 分析健康运势
 * @param chart 奇门盘
 * @param language 语言
 * @returns 健康分析结果
 */
export function analyzeHealth(
  chart: QimenChart,
  language: 'zh' | 'en' = 'zh'
): QimenHealthInsight {
  // 获取值使门所在宫位
  const zhiShiPalace = chart.palaces.find(p => p.palace === chart.zhiShi.palace);
  const zhiFuPalace = chart.palaces.find(p => p.palace === chart.zhiFu.palace);

  // 主要分析值使门
  const gate = chart.zhiShi.gate;
  const star = chart.zhiFu.star;
  const spirit = zhiShiPalace?.spirit || '值符';

  // 计算综合评分
  const gateScore = LUCK_SCORES[GATE_LUCK[gate] || 'neutral'];
  const starScore = LUCK_SCORES[STAR_LUCK[star] || 'neutral'];
  const spiritScore = LUCK_SCORES[GOD_LUCK[spirit] || 'neutral'];

  const totalScore =
    gateScore * WEIGHTS.gate +
    starScore * WEIGHTS.star +
    spiritScore * WEIGHTS.spirit;

  // 确定总体评级
  const overallRating = getOverallRating(totalScore);

  // 生成分析内容
  const details = generateDetails(gate, star, spirit, zhiShiPalace?.isEmpty || false, language);
  const summary = generateSummary(overallRating, gate, star, language);
  const recommendations = generateRecommendations(gate, star, spirit, overallRating, language);

  return {
    date: chart.datetime.split('T')[0],
    overallRating,
    summary,
    details,
    recommendations,
    disclaimer: language === 'zh'
      ? '仅供参考，非医疗建议。如有不适请及时就医。'
      : 'For reference only, not medical advice. Please consult a doctor if unwell.',
  };
}

/**
 * 根据评分确定总体评级
 */
function getOverallRating(score: number): 'good' | 'neutral' | 'caution' {
  if (score >= 70) return 'good';
  if (score >= 50) return 'neutral';
  return 'caution';
}

/**
 * 生成详细分析
 */
function generateDetails(
  gate: Gate,
  star: Star,
  spirit: Spirit,
  isEmpty: boolean,
  language: 'zh' | 'en'
): string[] {
  const details: string[] = [];

  if (language === 'zh') {
    // 门的分析
    details.push(`【${gate}】${HEALTH_GATES[gate] || '需综合判断'}`);

    // 星的分析
    details.push(`【${star}】${HEALTH_STARS[star] || '需综合判断'}`);

    // 神的分析
    details.push(`【${spirit}】${HEALTH_SPIRITS[spirit] || '需综合判断'}`);

    // 空亡提示
    if (isEmpty) {
      details.push('⚠️ 值使落空亡，事多虚象，宜静观待变');
    }
  } else {
    // English version
    const gateDescEn: Record<string, string> = {
      '休门': 'Rest Gate: Good for recovery and relaxation',
      '死门': 'Death Gate: Avoid medical activities, rest quietly',
      '伤门': 'Injury Gate: Be careful of accidents',
      '杜门': 'Concealment Gate: Good for private recovery',
      '开门': 'Open Gate: Favorable for seeking treatment',
      '惊门': 'Shock Gate: Watch emotional health',
      '生门': 'Life Gate: Vitality strong, good for recovery',
      '景门': 'Scenery Gate: Good for wellness, watch for heat',
    };

    const starDescEn: Record<string, string> = {
      '天蓬': 'Tianpeng: Watch kidney and water metabolism',
      '天芮': 'Tianrui: Extra attention to health needed',
      '天冲': 'Tianchong: Energetic, watch liver',
      '天辅': 'Tianfu: Sharp mind, rest your eyes',
      '天禽': 'Tianqin: Balanced digestion',
      '天心': 'Tianxin: Good for heart and lung care',
      '天柱': 'Tianzhu: Watch respiratory health',
      '天任': 'Tianren: Good energy flow',
      '天英': 'Tianying: Watch for excess heat',
    };

    details.push(gateDescEn[gate] || `${gate}: Requires comprehensive analysis`);
    details.push(starDescEn[star] || `${star}: Requires comprehensive analysis`);

    if (isEmpty) {
      details.push('⚠️ Position is void - situation may be uncertain');
    }
  }

  return details;
}

/**
 * 生成摘要
 */
function generateSummary(
  rating: 'good' | 'neutral' | 'caution',
  gate: Gate,
  star: Star,
  language: 'zh' | 'en'
): string {
  if (language === 'zh') {
    switch (rating) {
      case 'good':
        return `今日健康运势良好，${gate}临值使，${star}守值符，利于养生调理。`;
      case 'neutral':
        return `今日健康运势平稳，${gate}临值使，宜保持规律作息。`;
      case 'caution':
        return `今日健康需多加注意，${gate}临值使，建议静养为主。`;
    }
  } else {
    switch (rating) {
      case 'good':
        return `Good health fortune today. ${gate} at Zhishi position, favorable for wellness activities.`;
      case 'neutral':
        return `Stable health fortune today. Maintain regular schedule.`;
      case 'caution':
        return `Take extra care of health today. Rest and recuperation recommended.`;
    }
  }
}

/**
 * 生成建议
 */
function generateRecommendations(
  gate: Gate,
  star: Star,
  spirit: Spirit,
  rating: 'good' | 'neutral' | 'caution',
  language: 'zh' | 'en'
): string[] {
  const recs: string[] = [];

  if (language === 'zh') {
    // 基于门的建议
    switch (gate) {
      case '休门':
        recs.push('适合休息调养，可进行轻度运动');
        break;
      case '生门':
        recs.push('生机旺盛，适合积极锻炼');
        break;
      case '开门':
        recs.push('利于就医问诊，可安排体检');
        break;
      case '伤门':
        recs.push('注意防护，避免剧烈运动');
        break;
      case '死门':
        recs.push('宜静不宜动，避免重大医疗决策');
        break;
      case '惊门':
        recs.push('保持心态平和，避免情绪波动');
        break;
      case '杜门':
        recs.push('适合在家调养，避免奔波');
        break;
      case '景门':
        recs.push('注意饮食清淡，避免上火');
        break;
    }

    // 基于星的建议
    if (STAR_LUCK[star] === 'bad') {
      recs.push('今日星象欠佳，建议早睡早起');
    }

    // 基于神的建议
    if (spirit === '白虎') {
      recs.push('注意交通安全，小心利器');
    } else if (spirit === '腾蛇') {
      recs.push('减少忧思，保持心情舒畅');
    } else if (spirit === '九天') {
      recs.push('精力充沛，适合户外活动');
    }

    // 通用建议
    if (rating === 'caution') {
      recs.push('如有不适请及时就医');
    }
  } else {
    // English recommendations
    if (rating === 'good') {
      recs.push('Good day for wellness activities');
      recs.push('Exercise and outdoor activities recommended');
    } else if (rating === 'neutral') {
      recs.push('Maintain regular sleep schedule');
      recs.push('Stay hydrated and eat balanced meals');
    } else {
      recs.push('Take it easy today, prioritize rest');
      recs.push('Avoid strenuous activities');
      recs.push('Consult a doctor if feeling unwell');
    }
  }

  return recs;
}

/**
 * 批量分析（用于择日）
 */
export function batchAnalyzeHealth(
  charts: QimenChart[],
  language: 'zh' | 'en' = 'zh'
): QimenHealthInsight[] {
  return charts.map(chart => analyzeHealth(chart, language));
}
