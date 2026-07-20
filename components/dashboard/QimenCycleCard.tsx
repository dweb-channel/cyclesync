import React from 'react';
import { Activity, CalendarClock, Loader2 } from 'lucide-react';
import type { Language } from '../../types';
import type { QimenCyclePrediction, QimenCycleResult, ScoredQimenDay } from '../../services/qimen';

interface QimenCycleCardProps {
  scanResult?: QimenCycleResult;
  isLoading: boolean;
  language: Language;
}

const copy = {
  zh: {
    title: '奇门经期预测',
    subtitle: '传统文化参考',
    loading: '正在聚合十二时辰...',
    expected: '奇门预测',
    lateReforecast: '晚到重估',
    range: '主峰范围',
    score: '峰值评分',
    samples: '完整周期',
    insufficient: '数据不足',
    experimental: '实验性',
    validated: '已验证',
    mae: '走查平均误差',
    baselineMae: '周期基线',
    lateMae: '晚到误差',
    originalForecast: '原预测',
    overdue: '预测范围已过期',
    overdueHelp: '最近一次记录已超过 60 天，请记录新的月经开始日。',
    noSignal: '暂未发现奇门主峰',
    noSignalHelp: '候选日期未形成可用信号，本次不输出强行预测。',
    disclaimer: '奇门结果仅供传统文化参考，不构成医学建议。',
  },
  en: {
    title: 'Qimen Period Forecast',
    subtitle: 'Traditional culture reference',
    loading: 'Aggregating twelve time periods...',
    expected: 'Qimen forecast',
    lateReforecast: 'Late-cycle reforecast',
    range: 'Peak range',
    score: 'Peak score',
    samples: 'Complete cycles',
    insufficient: 'Insufficient data',
    experimental: 'Experimental',
    validated: 'Validated',
    mae: 'Walk-forward mean error',
    baselineMae: 'Cycle baseline',
    lateMae: 'Late-cycle error',
    originalForecast: 'Original forecast',
    overdue: 'Forecast range expired',
    overdueHelp: 'The latest record is over 60 days old. Log a new period start date.',
    noSignal: 'No Qimen peak found',
    noSignalHelp: 'No usable signal formed in the candidate range, so no forced date is shown.',
    disclaimer: 'For traditional culture reference only. Not medical advice.',
  },
};

const confidenceClasses: Record<QimenCyclePrediction['confidence'], string> = {
  insufficient: 'bg-gray-100 text-gray-600',
  experimental: 'bg-amber-100 text-amber-700',
  validated: 'bg-emerald-100 text-emerald-700',
};

function barClass(day: ScoredQimenDay, maxScore: number): string {
  if (day.isPeak) return 'h-9 bg-rose-400 ring-1 ring-rose-500';
  const ratio = maxScore > 0 ? day.score / maxScore : 0;
  if (ratio >= 0.65) return 'h-6 bg-amber-300';
  if (ratio >= 0.35) return 'h-4 bg-gray-300';
  return 'h-2 bg-gray-100';
}

function shortDate(date: string): string {
  const [, month, day] = date.split('-');
  return `${Number(month)}/${Number(day)}`;
}

export const QimenCycleCard: React.FC<QimenCycleCardProps> = ({
  scanResult,
  isLoading,
  language,
}) => {
  const text = copy[language];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 shadow-sm">
        <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
        <span className="text-xs font-medium text-rose-600">{text.loading}</span>
      </div>
    );
  }
  if (!scanResult) return null;

  if ('status' in scanResult) {
    const isOverdue = scanResult.status === 'overdue';
    return (
      <section
        className="rounded-2xl border border-amber-100 bg-amber-50 p-4 shadow-sm"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <h3 className="text-sm font-bold text-gray-800">
              {isOverdue ? text.overdue : text.noSignal}
            </h3>
            <p className="mt-1 text-xs text-gray-600">
              {isOverdue ? text.overdueHelp : text.noSignalHelp}
            </p>
          </div>
        </div>
        <p className="mt-3 text-center text-[10px] text-gray-400">{text.disclaimer}</p>
      </section>
    );
  }

  const confidenceLabel = text[scanResult.confidence];
  const isLateReforecast = scanResult.mode === 'late-reforecast';
  const displayedMetrics = isLateReforecast ? scanResult.lateMetrics : scanResult.metrics;
  const maxScore = Math.max(...scanResult.days.map((day) => day.score), scanResult.score);
  const range =
    scanResult.rangeStart === scanResult.rangeEnd
      ? scanResult.rangeStart
      : `${scanResult.rangeStart} 至 ${scanResult.rangeEnd}`;

  return (
    <section
      className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm"
      aria-labelledby="qimen-cycle-title"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Activity className="h-4 w-4 shrink-0 text-rose-500" />
          <h3 id="qimen-cycle-title" className="text-sm font-bold text-gray-800">
            {text.title}
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`px-2 py-1 text-[10px] font-semibold ${confidenceClasses[scanResult.confidence]}`}
          >
            {confidenceLabel}
          </span>
          <span className="text-[10px] text-gray-400">{text.subtitle}</span>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-3 border-l-4 border-rose-400 bg-rose-50 p-3">
        <CalendarClock className="h-5 w-5 shrink-0 text-rose-500" />
        <div className="min-w-0">
          <p className="text-[10px] text-gray-500">
            {isLateReforecast ? text.lateReforecast : text.expected}
          </p>
          <p className="text-xl font-bold text-rose-600">{scanResult.predictedDate}</p>
          <p className="text-xs text-gray-600">
            {text.range}：{range}
          </p>
        </div>
      </div>

      {scanResult.days.length > 0 && (
        <div className="mb-3 overflow-x-auto pb-1">
          <div className="grid min-w-[420px] grid-cols-[repeat(15,minmax(0,1fr))] items-end gap-1">
            {scanResult.days.map((day) => (
              <div
                key={day.date}
                className="flex h-14 flex-col items-center justify-end gap-1"
                title={`${day.date}: ${day.score.toFixed(1)}`}
              >
                <div className={`w-full ${barClass(day, maxScore)}`} />
                <span
                  className={`text-[9px] ${day.isPeak ? 'font-bold text-rose-600' : 'text-gray-400'}`}
                >
                  {shortDate(day.date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
        <div className="border border-gray-100 p-2">
          <span className="block text-[10px] text-gray-400">{text.score}</span>
          <strong className="text-gray-700">{scanResult.score.toFixed(1)}</strong>
        </div>
        <div className="border border-gray-100 p-2">
          <span className="block text-[10px] text-gray-400">{text.samples}</span>
          <strong className="text-gray-700">{scanResult.sampleCycles}</strong>
        </div>
        {displayedMetrics && (
          <div className="col-span-2 border border-gray-100 p-2 sm:col-span-1">
            <span className="block text-[10px] text-gray-400">{text.mae}</span>
            <strong className="text-gray-700">
              {isLateReforecast
                ? language === 'zh'
                  ? `${text.lateMae} ${displayedMetrics.qimenMae.toFixed(1)} 天`
                  : `${text.lateMae} ${displayedMetrics.qimenMae.toFixed(1)} days`
                : language === 'zh'
                  ? `平均误差 ${displayedMetrics.qimenMae.toFixed(1)} 天`
                  : `${displayedMetrics.qimenMae.toFixed(1)} days`}
            </strong>
            <span className="mt-0.5 block text-[10px] text-gray-500">
              {language === 'zh'
                ? `${isLateReforecast ? text.originalForecast : text.baselineMae} ${displayedMetrics.baselineMae.toFixed(1)} 天`
                : `${isLateReforecast ? text.originalForecast : text.baselineMae} ${displayedMetrics.baselineMae.toFixed(1)} days`}
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-[10px] text-gray-400">{text.disclaimer}</p>
    </section>
  );
};
