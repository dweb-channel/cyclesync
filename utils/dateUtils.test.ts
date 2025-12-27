import { describe, it, expect } from 'vitest';
import {
  formatDate,
  addDays,
  getDaysInMonth,
  getDayDiff,
  isSameDay,
  parseDate,
} from './dateUtils';

describe('dateUtils', () => {
  describe('formatDate', () => {
    it('should format date as YYYY-MM-DD', () => {
      const date = new Date(2024, 0, 15); // Jan 15, 2024
      expect(formatDate(date)).toBe('2024-01-15');
    });

    it('should pad single digit months and days', () => {
      const date = new Date(2024, 5, 5); // Jun 5, 2024
      expect(formatDate(date)).toBe('2024-06-05');
    });
  });

  describe('addDays', () => {
    it('should add positive days', () => {
      const date = new Date(2024, 0, 1);
      const result = addDays(date, 10);
      expect(formatDate(result)).toBe('2024-01-11');
    });

    it('should handle month boundaries', () => {
      const date = new Date(2024, 0, 30);
      const result = addDays(date, 5);
      expect(formatDate(result)).toBe('2024-02-04');
    });

    it('should not mutate original date', () => {
      const date = new Date(2024, 0, 1);
      addDays(date, 10);
      expect(formatDate(date)).toBe('2024-01-01');
    });
  });

  describe('getDaysInMonth', () => {
    it('should return all days in January', () => {
      const days = getDaysInMonth(2024, 0);
      expect(days.length).toBe(31);
      expect(formatDate(days[0])).toBe('2024-01-01');
      expect(formatDate(days[30])).toBe('2024-01-31');
    });

    it('should handle leap year February', () => {
      const days = getDaysInMonth(2024, 1);
      expect(days.length).toBe(29);
    });

    it('should handle non-leap year February', () => {
      const days = getDaysInMonth(2023, 1);
      expect(days.length).toBe(28);
    });
  });

  describe('getDayDiff', () => {
    it('should calculate days between dates', () => {
      const d1 = new Date(2024, 0, 1);
      const d2 = new Date(2024, 0, 11);
      expect(getDayDiff(d1, d2)).toBe(10);
    });

    it('should return absolute difference', () => {
      const d1 = new Date(2024, 0, 11);
      const d2 = new Date(2024, 0, 1);
      expect(getDayDiff(d1, d2)).toBe(10);
    });
  });

  describe('isSameDay', () => {
    it('should return true for same day', () => {
      const d1 = new Date(2024, 0, 15, 10, 30);
      const d2 = new Date(2024, 0, 15, 22, 45);
      expect(isSameDay(d1, d2)).toBe(true);
    });

    it('should return false for different days', () => {
      const d1 = new Date(2024, 0, 15);
      const d2 = new Date(2024, 0, 16);
      expect(isSameDay(d1, d2)).toBe(false);
    });
  });

  describe('parseDate', () => {
    it('should parse YYYY-MM-DD format', () => {
      const result = parseDate('2024-01-15');
      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(15);
    });

    it('should handle edge dates', () => {
      const result = parseDate('2024-12-31');
      expect(formatDate(result)).toBe('2024-12-31');
    });
  });
});
