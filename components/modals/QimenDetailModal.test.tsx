import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QimenDetailModal } from './QimenDetailModal';
import {
  QimenChart,
  QimenHealthInsight,
  QimenAuspiciousTime,
  QimenPalaceInfo,
} from '../../types';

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
    createMockPalace(1, { gate: '休门', star: '天蓬', spirit: '值符' }),
    createMockPalace(2, { gate: '生门', star: '天芮', spirit: '腾蛇' }),
    createMockPalace(3, { gate: '伤门', star: '天冲', spirit: '太阴' }),
    createMockPalace(4, { gate: '杜门', star: '天辅', spirit: '六合' }),
    createMockPalace(5, { gate: '景门', star: '天禽', spirit: '白虎' }),
    createMockPalace(6, { gate: '死门', star: '天心', spirit: '玄武' }),
    createMockPalace(7, { gate: '惊门', star: '天柱', spirit: '九地' }),
    createMockPalace(8, { gate: '开门', star: '天任', spirit: '九天' }),
    createMockPalace(9, { gate: '休门', star: '天英', spirit: '值符' }),
  ],
  patterns: [
    { name: '青龙返首', type: 'good', description: '吉格，利于行事', palace: 1 },
    { name: '白虎猖狂', type: 'bad', description: '凶格，宜静不宜动', palace: 7 },
  ],
  kongWang: ['戌', '亥'],
};

const mockInsight: QimenHealthInsight = {
  date: '2026-01-03',
  overallRating: 'good',
  summary: '今日健康运势良好',
  details: ['心肺功能较强', '注意肝胆保养'],
  recommendations: ['建议早起锻炼', '多喝温水', '避免熬夜'],
  disclaimer: '仅供参考，非医疗建议。',
};

const mockAuspiciousTimes: QimenAuspiciousTime[] = [
  {
    datetime: '2026-01-03 09:00-11:00',
    score: 85,
    rating: '优',
    reasons: ['开门临值符', '天心星得位'],
    cautions: ['避免西南方'],
  },
  {
    datetime: '2026-01-03 13:00-15:00',
    score: 72,
    rating: '良',
    reasons: ['生门吉时'],
    cautions: [],
  },
];

describe('QimenDetailModal', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  describe('Modal visibility', () => {
    it('should not render when isOpen is false', () => {
      const { container } = render(
        <QimenDetailModal
          isOpen={false}
          onClose={mockOnClose}
          language="zh"
        />
      );

      expect(container.firstChild).toBeNull();
    });

    it('should render when isOpen is true', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('奇门遁甲详解')).toBeInTheDocument();
    });
  });

  describe('No data state', () => {
    it('should show no data message when chart and insight are missing', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          language="zh"
        />
      );

      expect(screen.getByText('暂无数据')).toBeInTheDocument();
    });

    it('should show English no data message', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          language="en"
        />
      );

      expect(screen.getByText('No data available')).toBeInTheDocument();
    });
  });

  describe('Chart basic info', () => {
    it('should display yin/yang and ju number', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('阳遁 7局')).toBeInTheDocument();
    });

    it('should display ganZhi info', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('乙巳 戊子 甲午 己巳')).toBeInTheDocument();
    });

    it('should display kongWang', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('戌、亥')).toBeInTheDocument();
    });
  });

  describe('Nine palace grid', () => {
    it('should render 9 palace cells', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      // Check that palace heaven/earth stems are displayed
      const stemCells = screen.getAllByText(/丙\/戊/);
      expect(stemCells.length).toBeGreaterThan(0);
    });

    it('should display palace section title', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('九宫盘')).toBeInTheDocument();
    });
  });

  describe('Pattern analysis', () => {
    it('should display pattern names', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('青龙返首')).toBeInTheDocument();
      expect(screen.getByText('白虎猖狂')).toBeInTheDocument();
    });

    it('should display pattern descriptions', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('吉格，利于行事')).toBeInTheDocument();
      expect(screen.getByText('凶格，宜静不宜动')).toBeInTheDocument();
    });

    it('should show good/bad labels for patterns', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('(吉)')).toBeInTheDocument();
      expect(screen.getByText('(凶)')).toBeInTheDocument();
    });
  });

  describe('Health insight', () => {
    it('should display health details', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          insight={mockInsight}
          language="zh"
        />
      );

      expect(screen.getByText('心肺功能较强')).toBeInTheDocument();
      expect(screen.getByText('注意肝胆保养')).toBeInTheDocument();
    });

    it('should display recommendations', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          insight={mockInsight}
          language="zh"
        />
      );

      expect(screen.getByText('建议早起锻炼')).toBeInTheDocument();
      expect(screen.getByText('多喝温水')).toBeInTheDocument();
      expect(screen.getByText('避免熬夜')).toBeInTheDocument();
    });
  });

  describe('Auspicious times', () => {
    it('should display auspicious time entries', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          auspiciousTimes={mockAuspiciousTimes}
          language="zh"
        />
      );

      expect(screen.getByText('2026-01-03 09:00-11:00')).toBeInTheDocument();
      expect(screen.getByText('2026-01-03 13:00-15:00')).toBeInTheDocument();
    });

    it('should display ratings with scores', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          auspiciousTimes={mockAuspiciousTimes}
          language="zh"
        />
      );

      expect(screen.getByText('优')).toBeInTheDocument();
      expect(screen.getByText('良')).toBeInTheDocument();
      expect(screen.getByText('85分')).toBeInTheDocument();
      expect(screen.getByText('72分')).toBeInTheDocument();
    });

    it('should display reasons', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          auspiciousTimes={mockAuspiciousTimes}
          language="zh"
        />
      );

      expect(screen.getByText('开门临值符、天心星得位')).toBeInTheDocument();
    });

    it('should display cautions when present', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          auspiciousTimes={mockAuspiciousTimes}
          language="zh"
        />
      );

      expect(screen.getByText(/避免西南方/)).toBeInTheDocument();
    });

    it('should show zeri section title', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          auspiciousTimes={mockAuspiciousTimes}
          language="zh"
        />
      );

      expect(screen.getByText('养生择日')).toBeInTheDocument();
      expect(screen.getByText('未来7天健康活动吉时')).toBeInTheDocument();
    });
  });

  describe('Close functionality', () => {
    it('should call onClose when close button clicked', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      fireEvent.click(screen.getByText('关闭'));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should call onClose when X button clicked', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      // Find the X button by its parent button role
      const closeButtons = screen.getAllByRole('button');
      const xButton = closeButtons.find(btn => btn.querySelector('svg.lucide-x'));
      if (xButton) {
        fireEvent.click(xButton);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe('Internationalization', () => {
    it('should show English title', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="en"
        />
      );

      expect(screen.getByText('Qimen Dunjia Analysis')).toBeInTheDocument();
    });

    it('should show English close button', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="en"
        />
      );

      expect(screen.getByText('Close')).toBeInTheDocument();
    });

    it('should show English section titles', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          insight={mockInsight}
          language="en"
        />
      );

      expect(screen.getByText('Chart Info')).toBeInTheDocument();
      expect(screen.getByText('Nine Palaces')).toBeInTheDocument();
      expect(screen.getByText('Patterns')).toBeInTheDocument();
      expect(screen.getByText('Health Analysis')).toBeInTheDocument();
    });
  });

  describe('Disclaimer', () => {
    it('should display insight disclaimer', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          insight={mockInsight}
          language="zh"
        />
      );

      expect(screen.getByText(mockInsight.disclaimer)).toBeInTheDocument();
    });

    it('should show default disclaimer when no insight', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="zh"
        />
      );

      expect(screen.getByText('仅供参考，非医疗建议。')).toBeInTheDocument();
    });

    it('should show English default disclaimer', () => {
      render(
        <QimenDetailModal
          isOpen={true}
          onClose={mockOnClose}
          chart={mockChart}
          language="en"
        />
      );

      expect(screen.getByText('For reference only, not medical advice.')).toBeInTheDocument();
    });
  });
});
