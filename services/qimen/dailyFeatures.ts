import type { QimenPalaceInfo, QimenPanStyle } from '../../types';
import { addDays, formatDate, parseDate } from '../../utils/dateUtils';
import { CYCLE_INDICATORS, INDICATOR_IDS, type IndicatorFrequencyMap } from './cycleIndicators';
import { generateChart } from './index';

export const QIMEN_SHICHEN_HOURS = [23, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21] as const;

export interface DailyQimenFeatures {
  date: string;
  indicatorFrequencies: IndicatorFrequencyMap;
}

export type PalaceProvider = (date: Date, panStyle: QimenPanStyle) => QimenPalaceInfo[];

const defaultPalaceProvider: PalaceProvider = (date, panStyle) =>
  generateChart(date, panStyle).palaces;

function emptyFrequencies(): IndicatorFrequencyMap {
  return Object.fromEntries(INDICATOR_IDS.map((id) => [id, 0])) as IndicatorFrequencyMap;
}

export function aggregateDailyFeatures(
  date: Date,
  panStyle: QimenPanStyle,
  getPalaces: PalaceProvider = defaultPalaceProvider,
): DailyQimenFeatures {
  const counts = emptyFrequencies();

  for (const hour of QIMEN_SHICHEN_HOURS) {
    const checkDate = new Date(date);
    checkDate.setHours(hour, 0, 0, 0);
    const palaces = getPalaces(checkDate, panStyle);

    for (const indicator of CYCLE_INDICATORS) {
      if (indicator.match(palaces)) counts[indicator.id] += 1;
    }
  }

  const indicatorFrequencies = emptyFrequencies();
  for (const id of INDICATOR_IDS) {
    indicatorFrequencies[id] = counts[id] / QIMEN_SHICHEN_HOURS.length;
  }

  return { date: formatDate(date), indicatorFrequencies };
}

export function createCandidateDates(
  lastPeriodStart: Date,
  notBefore: Date | null = new Date(),
  minCycleDay = 15,
  maxCycleDay = 60,
): string[] {
  const firstCandidate = addDays(lastPeriodStart, minCycleDay);
  const lastCandidate = addDays(lastPeriodStart, maxCycleDay);
  firstCandidate.setHours(0, 0, 0, 0);
  lastCandidate.setHours(0, 0, 0, 0);

  if (notBefore) {
    const floor = new Date(notBefore);
    floor.setHours(0, 0, 0, 0);
    if (floor > firstCandidate) firstCandidate.setTime(floor.getTime());
  }

  const dates: string[] = [];
  for (let date = firstCandidate; date <= lastCandidate; date = addDays(date, 1)) {
    dates.push(formatDate(date));
  }
  return dates;
}

export function aggregateCandidateDates(
  dates: string[],
  panStyle: QimenPanStyle,
  getPalaces?: PalaceProvider,
): DailyQimenFeatures[] {
  return dates.map((date) => aggregateDailyFeatures(parseDate(date), panStyle, getPalaces));
}
