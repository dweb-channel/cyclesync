import type { Gate, Palace, Spirit, Star } from '../../types';
import { EIGHT_GATES, EIGHT_GODS } from './constants';

const ROTATING_PALACE_PATH = [1, 8, 3, 4, 9, 2, 7, 6] as const;
const ROTATING_STAR_ORDER: Star[] = [
  '天蓬',
  '天任',
  '天冲',
  '天辅',
  '天英',
  '天芮',
  '天柱',
  '天心',
];
const ROTATING_GATE_ORDER = EIGHT_GATES.filter((gate): gate is Gate => gate !== '');

export function rotatingPalace(palace: number): Palace {
  return (palace === 5 ? 2 : palace) as Palace;
}

function rotateEightItems<T>(
  order: readonly T[],
  firstItem: T,
  firstPalace: number,
  forward: boolean,
): Record<number, T> {
  const result: Record<number, T> = {};
  const itemStart = Math.max(0, order.indexOf(firstItem));
  const palaceStart = ROTATING_PALACE_PATH.indexOf(
    rotatingPalace(firstPalace) as (typeof ROTATING_PALACE_PATH)[number],
  );

  for (let offset = 0; offset < order.length; offset += 1) {
    const item = order[(itemStart + offset) % order.length];
    const palaceOffset = forward ? offset : -offset;
    const palaceIndex =
      (palaceStart + palaceOffset + ROTATING_PALACE_PATH.length) % ROTATING_PALACE_PATH.length;
    result[ROTATING_PALACE_PATH[palaceIndex]] = item;
  }
  return result;
}

export function rotateNineStars(
  zhiFuStar: Star,
  hourPalace: number,
  isYangDun: boolean,
): Record<number, Star> {
  const hostedStar = zhiFuStar === '天禽' ? '天芮' : zhiFuStar;
  return {
    ...rotateEightItems(ROTATING_STAR_ORDER, hostedStar, hourPalace, isYangDun),
    5: '天禽',
  };
}

export function rotateEightGates(
  zhiShiGate: Gate,
  hourPalace: number,
  isYangDun: boolean,
): Record<number, Gate> {
  return rotateEightItems(ROTATING_GATE_ORDER, zhiShiGate, hourPalace, isYangDun);
}

export function rotateEightGods(hourPalace: number, isYangDun: boolean): Record<number, Spirit> {
  return rotateEightItems(EIGHT_GODS, '值符', hourPalace, isYangDun);
}
