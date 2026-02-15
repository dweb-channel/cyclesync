import React, { useMemo } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { CircularProgress } from '../CircularProgress';
import { AiPredictionCard } from './AiPredictionCard';
import { QimenInsightCard } from './QimenInsightCard';
import { QimenCycleCard } from './QimenCycleCard';
import { QuickStatsGrid } from './QuickStatsGrid';
import { Phase, AiCyclePrediction, Language, QimenChart, QimenHealthInsight } from '../../types';
import { ScanResult } from '../../services/qimen';
import { translations } from '../../utils/translations';
import { getPhaseTipKey, daysUntilNextPeriod } from '../../utils/cycleUtils';
import { parseDate } from '../../utils/dateUtils';

interface DashboardViewProps {
  cycleDay: number;
  calculatedAvgCycleLength: number;
  currentPhase: Phase;
  language: Language;
  prediction?: AiCyclePrediction;
  isPredicting: boolean;
  lastPeriodStart: Date | null;
  onNavigateToCalendar: () => void;
  onRefreshPrediction?: () => void;
  // Qimen props
  qimenEnabled?: boolean;
  qimenChart?: QimenChart;
  qimenInsight?: QimenHealthInsight;
  isQimenLoading?: boolean;
  onViewQimenDetail?: () => void;
  // Qimen cycle analysis props
  qimenScanResult?: ScanResult;
  isQimenScanLoading?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  cycleDay,
  calculatedAvgCycleLength,
  currentPhase,
  language,
  prediction,
  isPredicting,
  lastPeriodStart,
  onNavigateToCalendar,
  onRefreshPrediction,
  qimenEnabled,
  qimenChart,
  qimenInsight,
  isQimenLoading,
  onViewQimenDetail,
  qimenScanResult,
  isQimenScanLoading,
}) => {
  const text = translations[language];
  const phaseTipKey = getPhaseTipKey(currentPhase);
  const phaseTip = phaseTipKey ? (text as Record<string, string>)[phaseTipKey] || '' : '';

  // 提取复杂的下次经期计算逻辑（原 App.tsx:410-440 的 IIFE）
  const nextPeriodDisplay = useMemo(() => {
    // AI 预测优先
    if (prediction?.nextPeriodDate) {
      const nextDate = parseDate(prediction.nextPeriodDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (nextDate.getTime() >= today.getTime()) {
        const diff = Math.ceil(
          (nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (diff === 0) return { text: text.today, isAi: true };
        return { text: `${diff} ${text.days}`, isAi: true };
      }
    }

    // 回退到数学计算
    const daysUntil = daysUntilNextPeriod(lastPeriodStart, calculatedAvgCycleLength);

    if (daysUntil === null) return { text: '--', isAi: false };
    if (daysUntil < 0) return { text: text.overdue, isAi: false };
    if (daysUntil === 0) return { text: text.today, isAi: false };

    return { text: `${daysUntil} ${text.days}`, isAi: false };
  }, [prediction, lastPeriodStart, calculatedAvgCycleLength, text]);

  return (
    <div className="animate-fade-in space-y-6">
      {/* 周期进度环 */}
      <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 flex flex-col items-center">
        <CircularProgress
          currentDay={cycleDay}
          totalDays={calculatedAvgCycleLength}
          phase={currentPhase}
          lang={language}
        />
        <p className="text-gray-500 text-sm mt-2 text-center max-w-[200px]">
          {phaseTip}
        </p>
      </div>

      {/* AI 预测卡片 */}
      <AiPredictionCard
        prediction={prediction}
        isPredicting={isPredicting}
        language={language}
        onRefresh={onRefreshPrediction}
      />

      {/* 奇门健康运势卡片 */}
      {qimenEnabled && (
        <QimenInsightCard
          insight={qimenInsight}
          chart={qimenChart}
          isLoading={isQimenLoading ?? false}
          language={language}
          onViewDetail={onViewQimenDetail ?? (() => {})}
        />
      )}

      {/* 奇门气血分析卡片 */}
      {qimenEnabled && (qimenScanResult || isQimenScanLoading) && (
        <QimenCycleCard
          scanResult={qimenScanResult}
          isLoading={isQimenScanLoading ?? false}
          language={language}
        />
      )}

      {/* 快捷统计 */}
      <QuickStatsGrid
        nextPeriodDisplay={nextPeriodDisplay}
        currentPhase={currentPhase}
        language={language}
      />

      {/* 记录按钮 */}
      <button
        onClick={onNavigateToCalendar}
        className="w-full py-4 bg-gray-900 text-white rounded-2xl font-semibold shadow-lg shadow-gray-200 active:scale-95 transition-all flex items-center justify-center gap-2"
      >
        <CalendarIcon className="w-5 h-5" />
        {text.log_period}
      </button>
    </div>
  );
};
