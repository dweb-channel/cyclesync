import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QimenInsightCard } from './QimenInsightCard';
import { QimenHealthInsight, QimenChart } from '../../types';

const mockInsight: QimenHealthInsight = {
  date: '2026-01-03',
  overallRating: 'good',
  summary: '今日健康运势良好，适合养生调理。',
  details: ['详细分析内容'],
  recommendations: ['建议早起锻炼', '多喝温水'],
  disclaimer: '仅供参考，非医疗建议。',
};

const mockChart: QimenChart = {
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
    {
      palace: 1,
      palaceName: '坎',
      earthStem: '戊',
      heavenStem: '丙',
      gate: '休门',
      star: '天蓬',
      spirit: '值符',
      isEmpty: false,
      hasHorse: false,
    },
  ],
  patterns: [],
  kongWang: ['戌', '亥'],
};

describe('QimenInsightCard', () => {
  const mockOnViewDetail = vi.fn();

  beforeEach(() => {
    mockOnViewDetail.mockClear();
  });

  describe('Loading state', () => {
    it('should show loading spinner when isLoading is true', () => {
      render(
        <QimenInsightCard
          isLoading={true}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('正在排盘计算...')).toBeInTheDocument();
    });

    it('should show English loading text', () => {
      render(
        <QimenInsightCard
          isLoading={true}
          language="en"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('Calculating Qimen chart...')).toBeInTheDocument();
    });
  });

  describe('No data state', () => {
    it('should return null when no insight and not loading', () => {
      const { container } = render(
        <QimenInsightCard
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(container.firstChild).toBeNull();
    });
  });

  describe('With insight data', () => {
    it('should display insight summary', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText(mockInsight.summary)).toBeInTheDocument();
    });

    it('should display first recommendation', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText(mockInsight.recommendations[0])).toBeInTheDocument();
    });

    it('should display disclaimer', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText(mockInsight.disclaimer)).toBeInTheDocument();
    });

    it('should call onViewDetail when button clicked', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      fireEvent.click(screen.getByText('查看详情'));
      expect(mockOnViewDetail).toHaveBeenCalledTimes(1);
    });
  });

  describe('Rating display', () => {
    it('should show "吉" badge for good rating in Chinese', () => {
      render(
        <QimenInsightCard
          insight={{ ...mockInsight, overallRating: 'good' }}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('吉')).toBeInTheDocument();
    });

    it('should show "Auspicious" badge for good rating in English', () => {
      render(
        <QimenInsightCard
          insight={{ ...mockInsight, overallRating: 'good' }}
          isLoading={false}
          language="en"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('Auspicious')).toBeInTheDocument();
    });

    it('should show "平" badge for neutral rating', () => {
      render(
        <QimenInsightCard
          insight={{ ...mockInsight, overallRating: 'neutral' }}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('平')).toBeInTheDocument();
    });

    it('should show "慎" badge for caution rating', () => {
      render(
        <QimenInsightCard
          insight={{ ...mockInsight, overallRating: 'caution' }}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('慎')).toBeInTheDocument();
    });
  });

  describe('With chart data', () => {
    it('should display gate from zhiShi', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          chart={mockChart}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('开门')).toBeInTheDocument();
    });

    it('should display star from zhiFu', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          chart={mockChart}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('天心')).toBeInTheDocument();
    });

    it('should display spirit from first palace', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          chart={mockChart}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('值符')).toBeInTheDocument();
    });
  });

  describe('Internationalization', () => {
    it('should show Chinese title', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="zh"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('奇门健康运势')).toBeInTheDocument();
    });

    it('should show English title', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="en"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('Qimen Health Insight')).toBeInTheDocument();
    });

    it('should show English view detail button', () => {
      render(
        <QimenInsightCard
          insight={mockInsight}
          isLoading={false}
          language="en"
          onViewDetail={mockOnViewDetail}
        />
      );

      expect(screen.getByText('View Details')).toBeInTheDocument();
    });
  });
});
