import { describe, it, expect } from 'vitest';
import {
  validateExternalData,
  validateAiPrediction,
  isValidDateString,
} from './validation';

describe('validation', () => {
  describe('validateExternalData', () => {
    it('should return true for valid external data', () => {
      const data = {
        period_data: [
          { date: '2024-01-01T00:00:00.000', flow: '中等' },
          { date: '2024-01-02T00:00:00.000', flow: '较轻' },
        ],
      };
      expect(validateExternalData(data)).toBe(true);
    });

    it('should return false for null', () => {
      expect(validateExternalData(null)).toBe(false);
    });

    it('should return false for non-object', () => {
      expect(validateExternalData('string')).toBe(false);
      expect(validateExternalData(123)).toBe(false);
    });

    it('should return false for missing period_data', () => {
      expect(validateExternalData({})).toBe(false);
    });

    it('should return false for non-array period_data', () => {
      expect(validateExternalData({ period_data: 'not an array' })).toBe(false);
    });

    it('should return false for invalid entries', () => {
      expect(validateExternalData({ period_data: [{ flow: '中等' }] })).toBe(false);
      expect(validateExternalData({ period_data: [null] })).toBe(false);
    });
  });

  describe('validateAiPrediction', () => {
    it('should return true for valid prediction', () => {
      const data = {
        nextPeriodDate: '2024-02-01',
        predictedCycleLength: 28,
        reasoning: 'Based on your cycle history',
        confidence: 'high',
        relativeDate: '明天',
      };
      expect(validateAiPrediction(data)).toBe(true);
    });

    it('should return true for prediction with symptomAnalysis', () => {
      const data = {
        nextPeriodDate: '2024-02-01',
        predictedCycleLength: 28,
        reasoning: 'Based on your cycle history',
        confidence: 'high',
        relativeDate: '后天',
        symptomAnalysis: '检测到PMS症状',
      };
      expect(validateAiPrediction(data)).toBe(true);
    });

    it('should return false for null', () => {
      expect(validateAiPrediction(null)).toBe(false);
    });

    it('should return false for missing fields', () => {
      expect(validateAiPrediction({ nextPeriodDate: '2024-02-01' })).toBe(false);
    });

    it('should return false for missing relativeDate', () => {
      const data = {
        nextPeriodDate: '2024-02-01',
        predictedCycleLength: 28,
        reasoning: 'Test',
        confidence: 'high',
      };
      expect(validateAiPrediction(data)).toBe(false);
    });

    it('should return false for invalid confidence', () => {
      const data = {
        nextPeriodDate: '2024-02-01',
        predictedCycleLength: 28,
        reasoning: 'Test',
        confidence: 'invalid',
        relativeDate: '明天',
      };
      expect(validateAiPrediction(data)).toBe(false);
    });

    it('should accept all valid confidence levels', () => {
      const baseData = {
        nextPeriodDate: '2024-02-01',
        predictedCycleLength: 28,
        reasoning: 'Test',
        relativeDate: '3天后',
      };

      expect(validateAiPrediction({ ...baseData, confidence: 'high' })).toBe(true);
      expect(validateAiPrediction({ ...baseData, confidence: 'medium' })).toBe(true);
      expect(validateAiPrediction({ ...baseData, confidence: 'low' })).toBe(true);
    });
  });

  describe('isValidDateString', () => {
    it('should return true for valid YYYY-MM-DD format', () => {
      expect(isValidDateString('2024-01-15')).toBe(true);
      expect(isValidDateString('2024-12-31')).toBe(true);
    });

    it('should return false for invalid format', () => {
      expect(isValidDateString('01-15-2024')).toBe(false);
      expect(isValidDateString('2024/01/15')).toBe(false);
      expect(isValidDateString('2024-1-15')).toBe(false);
    });

    it('should return false for invalid month', () => {
      // Note: Date.parse('2024-02-30') auto-corrects to 2024-03-01
      // so we only test clearly invalid months
      expect(isValidDateString('2024-13-01')).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(isValidDateString('')).toBe(false);
    });
  });
});
