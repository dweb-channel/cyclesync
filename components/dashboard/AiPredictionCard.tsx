import React, { useMemo } from 'react';
import { Sparkles, BrainCircuit, CalendarClock, Activity, RefreshCw } from 'lucide-react';
import { AiCyclePrediction, Language } from '../../types';
import { translations } from '../../utils/translations';
import { parseDate } from '../../utils/dateUtils';

interface AiPredictionCardProps {
  prediction?: AiCyclePrediction;
  isPredicting: boolean;
  language: Language;
  onRefresh?: () => void;
}

export const AiPredictionCard: React.FC<AiPredictionCardProps> = ({
  prediction,
  isPredicting,
  language,
  onRefresh,
}) => {
  const text = translations[language];
  const isZh = language === 'zh';

  // 基于 nextPeriodDate 动态计算相对天数，避免缓存后 relativeDate 过期
  const dynamicRelativeDate = useMemo(() => {
    if (!prediction?.nextPeriodDate) return null;
    const nextDate = parseDate(prediction.nextPeriodDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil(
      (nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 0) return isZh ? '今天' : 'today';
    if (diff === 1) return isZh ? '明天' : 'tomorrow';
    if (diff > 1) return isZh ? `${diff}天后` : `in ${diff} days`;
    // 已过期
    return isZh ? `已过${Math.abs(diff)}天` : `${Math.abs(diff)} days ago`;
  }, [prediction?.nextPeriodDate, isZh]);

  if (isPredicting) {
    return (
      <div className="bg-gradient-to-r from-rose-50 to-white p-4 rounded-2xl shadow-sm border border-rose-100 flex items-center justify-center gap-3">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-rose-500"></div>
        <span className="text-xs text-rose-600 font-medium">{text.ai_predicting}</span>
      </div>
    );
  }

  if (!prediction) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-white p-4 rounded-2xl shadow-sm border border-indigo-100 relative overflow-hidden">
      <Sparkles className="absolute top-2 right-2 w-12 h-12 text-indigo-100 -z-0 opacity-50" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-indigo-500" />
            <h3 className="text-xs font-bold text-indigo-800 uppercase tracking-wide">
              {text.ai_analysis_title}
            </h3>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isPredicting}
              className="p-1.5 rounded-lg hover:bg-indigo-100 active:bg-indigo-200 transition-colors disabled:opacity-50"
              title={isZh ? '重新预测' : 'Refresh prediction'}
            >
              <RefreshCw className={`w-4 h-4 text-indigo-500 ${isPredicting ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>

        {/* 预测日期 - 突出显示 */}
        <div className="flex items-center gap-2 mb-3 p-2 bg-white/60 rounded-lg">
          <CalendarClock className="w-5 h-5 text-rose-500" />
          <div>
            <span className="text-lg font-bold text-rose-600">
              {isZh ? '预计' : 'Expected '}{dynamicRelativeDate ?? prediction.relativeDate}
            </span>
            <span className="text-xs text-gray-500 ml-2">
              ({prediction.nextPeriodDate})
            </span>
          </div>
        </div>

        {/* 预测理由 */}
        <p className="text-sm text-gray-700 font-medium leading-tight mb-2">
          {prediction.reasoning}
        </p>

        {/* 症状分析（如果有） */}
        {prediction.symptomAnalysis && (
          <div className="flex items-start gap-2 mt-2 p-2 bg-amber-50 rounded-lg border border-amber-100">
            <Activity className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-800">
              {prediction.symptomAnalysis}
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 mt-3">
          <div className="px-2 py-1 bg-white rounded-lg border border-indigo-100 shadow-sm">
            <span className="text-[10px] text-gray-400 block uppercase">
              {isZh ? '置信度' : 'Confidence'}
            </span>
            <span
              className={`text-xs font-bold ${
                prediction.confidence === 'high'
                  ? 'text-green-500'
                  : prediction.confidence === 'medium'
                  ? 'text-yellow-500'
                  : 'text-orange-500'
              }`}
            >
              {prediction.confidence.toUpperCase()}
            </span>
          </div>
          <div className="px-2 py-1 bg-white rounded-lg border border-indigo-100 shadow-sm">
            <span className="text-[10px] text-gray-400 block uppercase">
              {isZh ? '周期' : 'Avg Cycle'}
            </span>
            <span className="text-xs font-bold text-gray-700">
              {prediction.predictedCycleLength} {isZh ? '天' : 'Days'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
