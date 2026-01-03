import { describe, it, expect } from 'vitest';
import { analyzeHealth, batchAnalyzeHealth } from './healthAnalysis';
import { QimenChart, QimenPalaceInfo } from '../../types';

const createMockPalace = (palace: number, overrides?: Partial<QimenPalaceInfo>): QimenPalaceInfo => ({
  palace: palace as QimenPalaceInfo['palace'],
  palaceName: ['坎', '坤', '震', '巽', '中', '乾', '兑', '艮', '离'][palace - 1],
  earthStem: '戊',
  heavenStem: '丙',
  gate: '休门',
  star: '天蓬',
  spirit: '值符',
  isEmpty: false,
  hasHorse: false,
  ...overrides,
});

const createMockChart = (overrides?: Partial<QimenChart>): QimenChart => ({
  datetime: '2026-01-03T10:00:00',
  solarTerms: '小寒',
  ganZhi: { year: '乙巳', month: '戊子', day: '甲午', hour: '己巳' },
  yinYang: '阳遁',
  juNumber: 7,
  panStyle: '转盘',
  panType: '时盘',
  zhiFu: { star: '天心', palace: 6 },
  zhiShi: { gate: '开门', palace: 6 },
  palaces: [
    createMockPalace(1),
    createMockPalace(2),
    createMockPalace(3),
    createMockPalace(4),
    createMockPalace(5),
    createMockPalace(6, { spirit: '值符' }),
    createMockPalace(7),
    createMockPalace(8),
    createMockPalace(9),
  ],
  patterns: [],
  kongWang: ['戌', '亥'],
  ...overrides,
});

describe('healthAnalysis', () => {
  describe('analyzeHealth', () => {
    describe('Overall rating', () => {
      it('should return good rating for auspicious gate and star', () => {
        const chart = createMockChart({
          zhiShi: { gate: '开门', palace: 6 },
          zhiFu: { star: '天心', palace: 6 },
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.overallRating).toBe('good');
      });

      it('should return caution rating for inauspicious gate and star', () => {
        const chart = createMockChart({
          zhiShi: { gate: '死门', palace: 2 },
          zhiFu: { star: '天芮', palace: 2 },
          palaces: [
            createMockPalace(1),
            createMockPalace(2, { spirit: '白虎' }),
            createMockPalace(3),
            createMockPalace(4),
            createMockPalace(5),
            createMockPalace(6),
            createMockPalace(7),
            createMockPalace(8),
            createMockPalace(9),
          ],
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.overallRating).toBe('caution');
      });

      it('should return neutral rating for mixed gate and star', () => {
        const chart = createMockChart({
          zhiShi: { gate: '杜门', palace: 4 },
          zhiFu: { star: '天禽', palace: 5 },
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.overallRating).toBe('neutral');
      });
    });

    describe('Output structure', () => {
      it('should return correct date from chart', () => {
        const chart = createMockChart({ datetime: '2026-01-15T14:30:00' });

        const result = analyzeHealth(chart, 'zh');

        expect(result.date).toBe('2026-01-15');
      });

      it('should return non-empty summary', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart, 'zh');

        expect(result.summary).toBeTruthy();
        expect(result.summary.length).toBeGreaterThan(10);
      });

      it('should return non-empty details array', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart, 'zh');

        expect(result.details).toBeInstanceOf(Array);
        expect(result.details.length).toBeGreaterThan(0);
      });

      it('should return non-empty recommendations', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart, 'zh');

        expect(result.recommendations).toBeInstanceOf(Array);
        expect(result.recommendations.length).toBeGreaterThan(0);
      });

      it('should include disclaimer', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart, 'zh');

        expect(result.disclaimer).toContain('仅供参考');
      });
    });

    describe('Gate analysis', () => {
      it('should include gate name in details', () => {
        const chart = createMockChart({ zhiShi: { gate: '生门', palace: 8 } });

        const result = analyzeHealth(chart, 'zh');

        expect(result.details.some(d => d.includes('生门'))).toBe(true);
      });

      it('should mention gate in summary', () => {
        const chart = createMockChart({ zhiShi: { gate: '休门', palace: 1 } });

        const result = analyzeHealth(chart, 'zh');

        expect(result.summary).toContain('休门');
      });
    });

    describe('Star analysis', () => {
      it('should include star name in details', () => {
        const chart = createMockChart({ zhiFu: { star: '天冲', palace: 3 } });

        const result = analyzeHealth(chart, 'zh');

        expect(result.details.some(d => d.includes('天冲'))).toBe(true);
      });
    });

    describe('Spirit analysis', () => {
      it('should include spirit in details', () => {
        const chart = createMockChart({
          zhiShi: { gate: '开门', palace: 6 },
          palaces: [
            createMockPalace(1),
            createMockPalace(2),
            createMockPalace(3),
            createMockPalace(4),
            createMockPalace(5),
            createMockPalace(6, { spirit: '九天' }),
            createMockPalace(7),
            createMockPalace(8),
            createMockPalace(9),
          ],
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.details.some(d => d.includes('九天'))).toBe(true);
      });
    });

    describe('Void position', () => {
      it('should warn when zhiShi palace is empty', () => {
        const chart = createMockChart({
          zhiShi: { gate: '开门', palace: 6 },
          palaces: [
            createMockPalace(1),
            createMockPalace(2),
            createMockPalace(3),
            createMockPalace(4),
            createMockPalace(5),
            createMockPalace(6, { isEmpty: true }),
            createMockPalace(7),
            createMockPalace(8),
            createMockPalace(9),
          ],
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.details.some(d => d.includes('空亡'))).toBe(true);
      });
    });

    describe('Language support', () => {
      it('should return Chinese content when language is zh', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart, 'zh');

        expect(result.disclaimer).toContain('仅供参考');
        expect(result.summary).toMatch(/[\u4e00-\u9fa5]/); // Contains Chinese
      });

      it('should return English content when language is en', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart, 'en');

        expect(result.disclaimer).toContain('reference only');
        expect(result.summary).toContain('health');
      });

      it('should default to Chinese when no language specified', () => {
        const chart = createMockChart();

        const result = analyzeHealth(chart);

        expect(result.disclaimer).toContain('仅供参考');
      });
    });

    describe('Recommendations', () => {
      it('should include gate-specific recommendation for 开门', () => {
        const chart = createMockChart({ zhiShi: { gate: '开门', palace: 6 } });

        const result = analyzeHealth(chart, 'zh');

        expect(result.recommendations.some(r => r.includes('就医') || r.includes('体检'))).toBe(true);
      });

      it('should include caution recommendation for bad rating', () => {
        const chart = createMockChart({
          zhiShi: { gate: '死门', palace: 2 },
          zhiFu: { star: '天芮', palace: 2 },
          palaces: [
            createMockPalace(1),
            createMockPalace(2, { spirit: '白虎' }),
            createMockPalace(3),
            createMockPalace(4),
            createMockPalace(5),
            createMockPalace(6),
            createMockPalace(7),
            createMockPalace(8),
            createMockPalace(9),
          ],
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.recommendations.some(r => r.includes('就医'))).toBe(true);
      });

      it('should include spirit-specific recommendation for 白虎', () => {
        const chart = createMockChart({
          zhiShi: { gate: '开门', palace: 6 },
          palaces: [
            createMockPalace(1),
            createMockPalace(2),
            createMockPalace(3),
            createMockPalace(4),
            createMockPalace(5),
            createMockPalace(6, { spirit: '白虎' }),
            createMockPalace(7),
            createMockPalace(8),
            createMockPalace(9),
          ],
        });

        const result = analyzeHealth(chart, 'zh');

        expect(result.recommendations.some(r => r.includes('安全') || r.includes('利器'))).toBe(true);
      });
    });
  });

  describe('batchAnalyzeHealth', () => {
    it('should analyze multiple charts', () => {
      const charts = [
        createMockChart({ datetime: '2026-01-01T10:00:00' }),
        createMockChart({ datetime: '2026-01-02T10:00:00' }),
        createMockChart({ datetime: '2026-01-03T10:00:00' }),
      ];

      const results = batchAnalyzeHealth(charts, 'zh');

      expect(results).toHaveLength(3);
      expect(results[0].date).toBe('2026-01-01');
      expect(results[1].date).toBe('2026-01-02');
      expect(results[2].date).toBe('2026-01-03');
    });

    it('should return empty array for empty input', () => {
      const results = batchAnalyzeHealth([], 'zh');

      expect(results).toEqual([]);
    });
  });
});
