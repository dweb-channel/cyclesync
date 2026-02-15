/**
 * 奇门遁甲格局分析模块
 * 识别盘中的吉凶格局
 */

import type { QimenPalaceInfo, QimenPattern, Palace } from '../../types';

interface PatternRule {
  name: string;
  type: 'good' | 'bad';
  descZh: string;
  descEn: string;
  match: (palace: QimenPalaceInfo) => boolean;
}

/**
 * 格局规则定义
 *
 * 吉格 5 种：
 *   青龙返首、飞鸟跌穴、玉女守门、天遁、地遁
 * 凶格 5 种：
 *   大格、小格、刑格、悖格、天芮临门
 */
const PATTERN_RULES: PatternRule[] = [
  // ========== 吉格 ==========
  {
    name: '青龙返首',
    type: 'good',
    descZh: '天盘乙奇落地盘戊上，乙归甲位，百事皆宜',
    descEn: 'Yi returns to Jia — auspicious for all matters',
    match: (p) => p.heavenStem === '乙' && p.earthStem === '戊',
  },
  {
    name: '飞鸟跌穴',
    type: 'good',
    descZh: '天盘丙奇落地盘戊上，丙火归位，大利行动',
    descEn: 'Bing returns to origin — favorable for taking action',
    match: (p) => p.heavenStem === '丙' && p.earthStem === '戊',
  },
  {
    name: '玉女守门',
    type: 'good',
    descZh: '丁奇遇开门，阴柔守正，利于调养',
    descEn: 'Ding meets Open Gate — beneficial for self-care',
    match: (p) => p.heavenStem === '丁' && p.gate === '开门',
  },
  {
    name: '天遁',
    type: 'good',
    descZh: '丙丁同宫遇生门，天时地利，最宜养生',
    descEn: 'Bing+Ding with Growth Gate — ideal for health activities',
    match: (p) => p.heavenStem === '丙' && p.earthStem === '丁' && p.gate === '生门',
  },
  {
    name: '地遁',
    type: 'good',
    descZh: '乙己同宫遇开门，安稳通达，利于恢复',
    descEn: 'Yi+Ji with Open Gate — stable and conducive to recovery',
    match: (p) => p.heavenStem === '乙' && p.earthStem === '己' && p.gate === '开门',
  },

  // ========== 凶格 ==========
  {
    name: '大格',
    type: 'bad',
    descZh: '庚癸同宫，阻碍重重，不宜冒进',
    descEn: 'Geng+Gui clash — obstacles ahead, avoid rash action',
    match: (p) => p.heavenStem === '庚' && p.earthStem === '癸',
  },
  {
    name: '小格',
    type: 'bad',
    descZh: '庚壬同宫，事多纷扰，宜守不宜攻',
    descEn: 'Geng+Ren clash — complications, better to stay defensive',
    match: (p) => p.heavenStem === '庚' && p.earthStem === '壬',
  },
  {
    name: '刑格',
    type: 'bad',
    descZh: '庚己同宫，刑害之象，注意健康',
    descEn: 'Geng+Ji clash — potential harm, watch your health',
    match: (p) => p.heavenStem === '庚' && p.earthStem === '己',
  },
  {
    name: '悖格',
    type: 'bad',
    descZh: '辛壬同宫，是非颠倒，不宜决策',
    descEn: 'Xin+Ren clash — confusion, avoid major decisions',
    match: (p) => p.heavenStem === '辛' && p.earthStem === '壬',
  },
  {
    name: '天芮临门',
    type: 'bad',
    descZh: '病星临死门或伤门，主疾病缠身，宜加倍注意',
    descEn: 'Disease star meets Death/Harm Gate — heightened health risk',
    match: (p) => p.star === '天芮' && (p.gate === '死门' || p.gate === '伤门'),
  },
];

/**
 * 分析盘中所有格局
 * @param palaces 九宫数据
 * @returns 识别到的格局列表
 */
export function analyzePatterns(palaces: QimenPalaceInfo[]): QimenPattern[] {
  const patterns: QimenPattern[] = [];

  for (const palace of palaces) {
    // 跳过中宫（无门无神）
    if (palace.palace === 5) continue;

    for (const rule of PATTERN_RULES) {
      if (rule.match(palace)) {
        patterns.push({
          name: rule.name,
          type: rule.type,
          description: rule.descZh,
          palace: palace.palace as Palace,
        });
      }
    }
  }

  // 吉格在前，凶格在后
  patterns.sort((a, b) => {
    if (a.type === b.type) return 0;
    return a.type === 'good' ? -1 : 1;
  });

  return patterns;
}
