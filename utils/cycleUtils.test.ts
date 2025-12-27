import { describe, it, expect } from 'vitest';
import { CycleEvent, Phase } from '../types';
import {
  getSortedPeriodStarts,
  calculateAvgCycleLength,
  calculateNextPeriodDate,
  calculateCycleDay,
  isInFertileWindow,
  calculatePhase,
  getPhaseTipKey,
} from './cycleUtils';
import { formatDate } from './dateUtils';

describe('cycleUtils', () => {
  describe('getSortedPeriodStarts', () => {
    const events: CycleEvent[] = [
      { id: '1', date: '2024-01-01', type: 'period_start' },
      { id: '2', date: '2024-02-01', type: 'period_start' },
      { id: '3', date: '2024-01-15', type: 'symptom' },
      { id: '4', date: '2024-03-01', type: 'period_start' },
    ];

    it('should return only period_start events', () => {
      const result = getSortedPeriodStarts(events);
      expect(result.length).toBe(3);
    });

    it('should sort descending by default', () => {
      const result = getSortedPeriodStarts(events, 'desc');
      expect(formatDate(result[0])).toBe('2024-03-01');
      expect(formatDate(result[2])).toBe('2024-01-01');
    });

    it('should sort ascending when specified', () => {
      const result = getSortedPeriodStarts(events, 'asc');
      expect(formatDate(result[0])).toBe('2024-01-01');
      expect(formatDate(result[2])).toBe('2024-03-01');
    });
  });

  describe('calculateAvgCycleLength', () => {
    it('should return default when less than 2 periods', () => {
      const starts = [new Date('2024-01-01')];
      expect(calculateAvgCycleLength(starts, 28)).toBe(28);
    });

    it('should calculate average from valid cycles', () => {
      const starts = [
        new Date('2024-01-01'),
        new Date('2024-01-29'), // 28 days
        new Date('2024-02-26'), // 28 days
      ];
      expect(calculateAvgCycleLength(starts, 28)).toBe(28);
    });

    it('should filter out invalid cycle lengths', () => {
      const starts = [
        new Date('2024-01-01'),
        new Date('2024-01-05'), // 4 days - too short, filtered
        new Date('2024-02-02'), // 28 days - valid
      ];
      expect(calculateAvgCycleLength(starts, 28)).toBe(28);
    });
  });

  describe('calculateNextPeriodDate', () => {
    it('should return null when no last period', () => {
      expect(calculateNextPeriodDate(null, 28)).toBeNull();
    });

    it('should add cycle length to last period', () => {
      const lastPeriod = new Date('2024-01-01');
      const result = calculateNextPeriodDate(lastPeriod, 28);
      expect(formatDate(result!)).toBe('2024-01-29');
    });
  });

  describe('calculateCycleDay', () => {
    it('should return 1 when no last period', () => {
      expect(calculateCycleDay(null)).toBe(1);
    });
  });

  describe('isInFertileWindow', () => {
    // For 28-day cycle: ovulation = day 14, fertile = days 10-15
    it('should return true for ovulation day', () => {
      expect(isInFertileWindow(14, 28)).toBe(true);
    });

    it('should return true for days before ovulation', () => {
      expect(isInFertileWindow(10, 28)).toBe(true);
      expect(isInFertileWindow(11, 28)).toBe(true);
    });

    it('should return true for day after ovulation', () => {
      expect(isInFertileWindow(15, 28)).toBe(true);
    });

    it('should return false outside fertile window', () => {
      expect(isInFertileWindow(5, 28)).toBe(false);
      expect(isInFertileWindow(20, 28)).toBe(false);
    });
  });

  describe('calculatePhase', () => {
    // 28-day cycle, 5-day period
    it('should return Menstrual during period', () => {
      expect(calculatePhase(1, 5, 28)).toBe(Phase.Menstrual);
      expect(calculatePhase(5, 5, 28)).toBe(Phase.Menstrual);
    });

    it('should return Follicular after period before ovulation', () => {
      expect(calculatePhase(6, 5, 28)).toBe(Phase.Follicular);
      expect(calculatePhase(13, 5, 28)).toBe(Phase.Follicular);
    });

    it('should return Ovulation on ovulation day', () => {
      expect(calculatePhase(14, 5, 28)).toBe(Phase.Ovulation);
    });

    it('should return Luteal after ovulation', () => {
      expect(calculatePhase(15, 5, 28)).toBe(Phase.Luteal);
      expect(calculatePhase(28, 5, 28)).toBe(Phase.Luteal);
    });
  });

  describe('getPhaseTipKey', () => {
    it('should return correct tip key for each phase', () => {
      expect(getPhaseTipKey(Phase.Menstrual)).toBe('tip_menstrual');
      expect(getPhaseTipKey(Phase.Follicular)).toBe('tip_follicular');
      expect(getPhaseTipKey(Phase.Ovulation)).toBe('tip_ovulation');
      expect(getPhaseTipKey(Phase.Luteal)).toBe('tip_luteal');
    });
  });
});
