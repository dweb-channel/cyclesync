/**
 * 奇门遁甲核心计算模块
 * 使用 lunar-javascript 进行日历和干支计算
 */

import { Solar } from 'lunar-javascript';
import { SOLAR_TERM_JU, TIAN_GAN, DI_ZHI, XUN_SHOU, KONG_WANG } from './constants';
import { QimenPanStyle } from '../../types';

export interface GanZhiInfo {
  year: string;
  month: string;
  day: string;
  hour: string;
  yearGan: string;
  yearZhi: string;
  monthGan: string;
  monthZhi: string;
  dayGan: string;
  dayZhi: string;
  hourGan: string;
  hourZhi: string;
}

export interface JuInfo {
  yinYang: '阳遁' | '阴遁';
  juNumber: number;
  solarTerm: string;
  yuan: '上元' | '中元' | '下元';
}

export interface XunInfo {
  xunShou: string; // 旬首（甲子、甲戌等）
  kongWang: [string, string]; // 空亡地支
  xunIndex: number; // 旬序号 0-5
}

/**
 * 从日期获取干支信息
 */
export function getGanZhi(date: Date): GanZhiInfo {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();

  const yearGanZhi = eightChar.getYear();
  const monthGanZhi = eightChar.getMonth();
  const dayGanZhi = eightChar.getDay();
  const hourGanZhi = eightChar.getTime();

  return {
    year: yearGanZhi,
    month: monthGanZhi,
    day: dayGanZhi,
    hour: hourGanZhi,
    yearGan: yearGanZhi[0],
    yearZhi: yearGanZhi[1],
    monthGan: monthGanZhi[0],
    monthZhi: monthGanZhi[1],
    dayGan: dayGanZhi[0],
    dayZhi: dayGanZhi[1],
    hourGan: hourGanZhi[0],
    hourZhi: hourGanZhi[1],
  };
}

/**
 * 获取当前节气
 */
export function getCurrentSolarTerm(date: Date): string {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();

  // 先检查当天是否是节气
  const currentJieQi = lunar.getJieQi();
  if (currentJieQi) {
    return currentJieQi;
  }

  // 获取前一个节气
  const prevJieQi = lunar.getPrevJieQi(true);
  return prevJieQi ? prevJieQi.getName() : '冬至';
}

/**
 * 计算元（上中下）— 拆补法
 * 根据距当前节气的天数确定属于哪一元
 * 节气后 0-4 天 = 上元，5-9 天 = 中元，10-14 天 = 下元
 * 超过 15 天则循环
 */
export function calculateYuan(date: Date): '上元' | '中元' | '下元' {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();

  // 获取前一个节气（含当天）
  const prevJieQi = lunar.getPrevJieQi(true);
  if (!prevJieQi) {
    return '上元';
  }

  // 计算距前一个节气的天数
  const jieQiSolar = prevJieQi.getSolar();
  const daysSinceJieQi = solar.subtract(jieQiSolar);

  // 每 5 天一元，循环
  const yuanIndex = Math.floor((daysSinceJieQi % 15) / 5);

  if (yuanIndex === 0) return '上元';
  if (yuanIndex === 1) return '中元';
  return '下元';
}

/**
 * 获取旬首和空亡信息
 */
export function getXunInfo(dayGanZhi: string): XunInfo {
  const ganIndex = TIAN_GAN.indexOf(dayGanZhi[0] as typeof TIAN_GAN[number]);
  const zhiIndex = DI_ZHI.indexOf(dayGanZhi[1] as typeof DI_ZHI[number]);

  // 计算旬首：地支序号 - 天干序号 (mod 12)
  // 旬首的地支序号
  const xunZhiIndex = (zhiIndex - ganIndex + 12) % 12;

  // 旬首对应关系
  const xunMap: Record<number, string> = {
    0: '甲子',  // 子
    10: '甲戌', // 戌
    8: '甲申',  // 申
    6: '甲午',  // 午
    4: '甲辰',  // 辰
    2: '甲寅',  // 寅
  };

  const xunShou = xunMap[xunZhiIndex] || '甲子';
  const kongWang = KONG_WANG[xunShou] || ['戌', '亥'];
  const xunIndex = XUN_SHOU.indexOf(xunShou as typeof XUN_SHOU[number]);

  return {
    xunShou,
    kongWang,
    xunIndex: xunIndex === -1 ? 0 : xunIndex,
  };
}

/**
 * 计算局数
 */
export function calculateJu(date: Date): JuInfo {
  const solarTerm = getCurrentSolarTerm(date);
  const yuan = calculateYuan(date);

  // 从节气定局表获取信息
  const termInfo = SOLAR_TERM_JU[solarTerm];

  if (!termInfo) {
    // 默认返回阳遁一局
    return {
      yinYang: '阳遁',
      juNumber: 1,
      solarTerm,
      yuan,
    };
  }

  // 根据元确定局数
  const yuanIndex = yuan === '上元' ? 0 : yuan === '中元' ? 1 : 2;
  const juNumber = termInfo.ju[yuanIndex];

  return {
    yinYang: termInfo.yinYang,
    juNumber,
    solarTerm,
    yuan,
  };
}

/**
 * 获取时辰序号 (0-11, 子时为0)
 */
export function getShichenIndex(hour: number): number {
  // 23-1点为子时(0), 1-3点为丑时(1), ...
  if (hour === 23 || hour === 0) return 0;
  return Math.floor((hour + 1) / 2);
}

/**
 * 获取时辰地支
 */
export function getShichenZhi(hour: number): string {
  return DI_ZHI[getShichenIndex(hour)];
}

/**
 * 计算值符落宫
 * 值符（当值的星）随时辰移动
 */
export function calculateZhiFuPalace(
  juNumber: number,
  hourZhi: string,
  yinYang: '阳遁' | '阴遁'
): number {
  const hourIndex = DI_ZHI.indexOf(hourZhi as typeof DI_ZHI[number]);

  // 值符起始宫位 = 局数对应的宫位
  // 阳遁：顺时针移动
  // 阴遁：逆时针移动

  if (yinYang === '阳遁') {
    return ((juNumber - 1 + hourIndex) % 9) + 1;
  } else {
    return ((juNumber - 1 - hourIndex + 18) % 9) + 1;
  }
}

/**
 * 计算值使落宫
 * 值使（当值的门）随时辰移动
 */
export function calculateZhiShiPalace(
  juNumber: number,
  hourZhi: string,
  yinYang: '阳遁' | '阴遁'
): number {
  // 值使与值符计算方式相同
  return calculateZhiFuPalace(juNumber, hourZhi, yinYang);
}

/**
 * 获取完整的计算信息
 */
export function getQimenCalculation(date: Date, panStyle: QimenPanStyle = '转盘') {
  const ganZhi = getGanZhi(date);
  const juInfo = calculateJu(date);
  const xunInfo = getXunInfo(ganZhi.day);

  const zhiFuPalace = calculateZhiFuPalace(
    juInfo.juNumber,
    ganZhi.hourZhi,
    juInfo.yinYang
  );

  const zhiShiPalace = calculateZhiShiPalace(
    juInfo.juNumber,
    ganZhi.hourZhi,
    juInfo.yinYang
  );

  return {
    datetime: date.toISOString(),
    ganZhi,
    juInfo,
    xunInfo,
    zhiFuPalace,
    zhiShiPalace,
    panStyle,
  };
}
