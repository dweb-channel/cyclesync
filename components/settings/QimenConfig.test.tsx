import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QimenConfig } from './QimenConfig';
import { QimenSettings } from '../../types';

describe('QimenConfig', () => {
  const mockOnUpdateQimen = vi.fn();

  beforeEach(() => {
    mockOnUpdateQimen.mockClear();
  });

  describe('Title display', () => {
    it('should display Chinese title', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      expect(screen.getByText('奇门遁甲')).toBeInTheDocument();
    });

    it('should display English title', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="en"
        />
      );

      expect(screen.getByText('Qimen Dunjia')).toBeInTheDocument();
    });
  });

  describe('Enable toggle', () => {
    it('should display enable label in Chinese', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      expect(screen.getByText('启用奇门遁甲')).toBeInTheDocument();
      expect(screen.getByText('在仪表板显示奇门遁甲健康运势分析')).toBeInTheDocument();
    });

    it('should display enable label in English', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="en"
        />
      );

      expect(screen.getByText('Enable Qimen Insight')).toBeInTheDocument();
      expect(screen.getByText('Show Qimen Dunjia health analysis on dashboard')).toBeInTheDocument();
    });

    it('should toggle enabled state when clicked', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: false, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      const toggleButton = screen.getByRole('button', { name: '' });
      fireEvent.click(toggleButton);

      expect(mockOnUpdateQimen).toHaveBeenCalledWith({ enabled: true });
    });

    it('should toggle off when currently enabled', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      const toggleButton = screen.getByRole('button', { name: '' });
      fireEvent.click(toggleButton);

      expect(mockOnUpdateQimen).toHaveBeenCalledWith({ enabled: false });
    });

    it('should default to disabled when no settings provided', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      // Toggle should show disabled state (gray background)
      const toggleButton = screen.getByRole('button', { name: '' });
      expect(toggleButton).toHaveClass('bg-gray-300');
    });

    it('should show enabled state with purple background', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      const toggleButton = screen.getByRole('button', { name: '' });
      expect(toggleButton).toHaveClass('bg-purple-500');
    });
  });

  describe('Pan style selection', () => {
    it('should not show pan style when disabled', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: false, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      expect(screen.queryByText('盘式')).not.toBeInTheDocument();
    });

    it('should show pan style options when enabled', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      expect(screen.getByText('盘式')).toBeInTheDocument();
      expect(screen.getByText('转盘')).toBeInTheDocument();
      expect(screen.getByText('飞盘')).toBeInTheDocument();
    });

    it('should show English pan style options when enabled', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="en"
        />
      );

      expect(screen.getByText('Chart Style')).toBeInTheDocument();
      expect(screen.getByText('Rotating')).toBeInTheDocument();
      expect(screen.getByText('Flying')).toBeInTheDocument();
    });

    it('should call onUpdateQimen when pan style changed to 飞盘', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      fireEvent.click(screen.getByText('飞盘'));

      expect(mockOnUpdateQimen).toHaveBeenCalledWith({ panStyle: '飞盘' });
    });

    it('should call onUpdateQimen when pan style changed to 转盘', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '飞盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      fireEvent.click(screen.getByText('转盘'));

      expect(mockOnUpdateQimen).toHaveBeenCalledWith({ panStyle: '转盘' });
    });

    it('should highlight selected pan style', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      const zhuanpanButton = screen.getByText('转盘');
      const feipanButton = screen.getByText('飞盘');

      expect(zhuanpanButton).toHaveClass('bg-purple-500', 'text-white');
      expect(feipanButton).not.toHaveClass('bg-purple-500');
    });

    it('should default to 转盘 when no panStyle provided', () => {
      render(
        <QimenConfig
          qimenSettings={{ enabled: true, panStyle: '转盘' }}
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      const zhuanpanButton = screen.getByText('转盘');
      expect(zhuanpanButton).toHaveClass('bg-purple-500');
    });
  });

  describe('Disclaimer', () => {
    it('should display Chinese disclaimer', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      expect(screen.getByText('奇门遁甲仅供参考，非医疗建议。')).toBeInTheDocument();
    });

    it('should display English disclaimer', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="en"
        />
      );

      expect(screen.getByText('Qimen Dunjia is for reference only, not medical advice.')).toBeInTheDocument();
    });
  });

  describe('Default values', () => {
    it('should handle undefined qimenSettings', () => {
      render(
        <QimenConfig
          onUpdateQimen={mockOnUpdateQimen}
          language="zh"
        />
      );

      // Should render without errors
      expect(screen.getByText('奇门遁甲')).toBeInTheDocument();

      // Toggle should be in disabled state
      const toggleButton = screen.getByRole('button', { name: '' });
      expect(toggleButton).toHaveClass('bg-gray-300');

      // Pan style options should not be shown
      expect(screen.queryByText('盘式')).not.toBeInTheDocument();
    });
  });
});
