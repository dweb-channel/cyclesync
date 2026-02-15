import React, { useState } from 'react';
import { Activity, Loader2, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { Language } from '../../types';
import { ScanResult, DailyScan } from '../../services/qimen';

interface QimenCycleCardProps {
  scanResult?: ScanResult;
  isLoading: boolean;
  language: Language;
}

const text = {
  en: {
    title: 'Qimen Cycle Analysis',
    subtitle: 'Traditional culture reference',
    loading: 'Scanning cycle indicators...',
    noData: 'No prediction available',
    summary: 'Summary',
    peak: 'Peak',
    score: 'Score',
    details: 'Matched Indicators',
    disclaimer: 'For traditional culture reference only. Not medical advice.',
    signalStrong: 'Strong',
    signalModerate: 'Moderate',
    signalWeak: 'Weak',
    signalNone: 'None',
    weakSignal: 'Weak signal',
    experimental: 'Experimental',
  },
  zh: {
    title: '奇门气血分析',
    subtitle: '传统文化参考',
    loading: '正在扫描气血指标...',
    noData: '暂无预测数据',
    summary: '综合分析',
    peak: '高峰',
    score: '评分',
    details: '命中指标',
    disclaimer: '仅供传统文化参考，不构成医学建议。',
    signalStrong: '强',
    signalModerate: '中',
    signalWeak: '弱',
    signalNone: '无',
    weakSignal: '弱信号',
    experimental: '实验性',
  },
};

const signalColors: Record<DailyScan['signalStrength'], string> = {
  strong: 'bg-rose-400',
  moderate: 'bg-amber-400',
  weak: 'bg-gray-300',
  none: 'bg-gray-100',
};

const signalBarHeight: Record<DailyScan['signalStrength'], string> = {
  strong: 'h-8',
  moderate: 'h-5',
  weak: 'h-3',
  none: 'h-1',
};

export const QimenCycleCard: React.FC<QimenCycleCardProps> = ({
  scanResult,
  isLoading,
  language,
}) => {
  const t = text[language];
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-rose-50 to-white p-4 rounded-2xl shadow-sm border border-rose-100 flex items-center justify-center gap-3">
        <Loader2 className="w-4 h-4 text-rose-500 animate-spin" />
        <span className="text-xs text-rose-600 font-medium">{t.loading}</span>
      </div>
    );
  }

  if (!scanResult) return null;

  const { days, summary } = scanResult;

  const toggleDay = (date: string) => {
    setExpandedDay(expandedDay === date ? null : date);
  };

  // 格式化日期显示：MM/DD
  const formatShortDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    return `${parseInt(parts[1])}/${parseInt(parts[2])}`;
  };

  return (
    <div className="bg-gradient-to-br from-rose-50 to-white p-4 rounded-2xl shadow-sm border border-rose-100 relative overflow-hidden">
      {/* 背景装饰 */}
      <Activity className="absolute top-2 right-2 w-16 h-16 text-rose-100 -z-0 opacity-30" />

      <div className="relative z-10">
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-500" />
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
              {t.title}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-100 text-rose-600">
              {t.experimental}
            </span>
            <span className="text-[10px] text-gray-400">{t.subtitle}</span>
          </div>
        </div>

        {/* 评分色带 */}
        <div className="mb-3">
          <div className="flex items-end gap-0.5 h-10">
            {days.map((day) => (
              <button
                key={day.date}
                onClick={() => toggleDay(day.date)}
                className={`flex-1 rounded-t transition-all ${
                  signalBarHeight[day.signalStrength]
                } ${
                  day.tier0Met
                    ? signalColors[day.signalStrength]
                    : 'bg-gray-100'
                } ${
                  day.isPeak ? 'ring-1 ring-rose-500 ring-offset-1' : ''
                } ${
                  expandedDay === day.date ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                } ${
                  !day.tier0Met ? 'opacity-40' : ''
                }`}
                title={`${day.date}: ${day.score}`}
              />
            ))}
          </div>
          {/* 日期标签 */}
          <div className="flex gap-0.5 mt-1">
            {days.map((day) => (
              <div
                key={day.date}
                className={`flex-1 text-center text-[9px] ${
                  day.isPeak ? 'text-rose-600 font-bold' : 'text-gray-400'
                }`}
              >
                {formatShortDate(day.date)}
              </div>
            ))}
          </div>
        </div>

        {/* 展开的日详情 */}
        {expandedDay && (() => {
          const day = days.find((d) => d.date === expandedDay);
          if (!day) return null;
          return (
            <div className="mb-3 p-3 bg-white/80 rounded-xl border border-gray-100 animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-800">
                    {day.date}
                  </span>
                  {day.isPeak && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-600">
                      {t.peak}
                    </span>
                  )}
                  {!day.tier0Met && day.score > 0 && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-500">
                      <AlertTriangle className="w-3 h-3" />
                      {t.weakSignal}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  {t.score}: {day.score}
                </span>
              </div>

              {/* 解读 */}
              <p className="text-xs text-gray-600 mb-2">{day.interpretation}</p>

              {/* 命中指标 */}
              {day.matchedIndicators.length > 0 && (
                <div>
                  <p className="text-[10px] text-gray-400 mb-1">{t.details}</p>
                  <div className="flex flex-wrap gap-1">
                    {day.matchedIndicators.map((ind) => (
                      <span
                        key={ind.id}
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          ind.tier <= 1
                            ? 'bg-rose-50 text-rose-700 font-medium'
                            : 'bg-gray-50 text-gray-600'
                        }`}
                        title={ind.description}
                      >
                        {ind.name} +{ind.points}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => setExpandedDay(null)}
                className="mt-2 flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-600"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
            </div>
          );
        })()}

        {/* 摘要 */}
        <div className="p-2 bg-white/60 rounded-lg border border-gray-100 mb-3">
          <p className="text-xs text-gray-600">
            <span className="font-medium text-gray-700">{t.summary}: </span>
            {summary}
          </p>
        </div>

        {/* 图例 */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-sm bg-rose-400" />
            <span className="text-[10px] text-gray-400">{t.signalStrong}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-sm bg-amber-400" />
            <span className="text-[10px] text-gray-400">{t.signalModerate}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-sm bg-gray-300" />
            <span className="text-[10px] text-gray-400">{t.signalWeak}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-sm bg-gray-100 border border-gray-200" />
            <span className="text-[10px] text-gray-400">{t.signalNone}</span>
          </div>
        </div>

        {/* 免责声明 */}
        <p className="text-[10px] text-gray-400 text-center">{t.disclaimer}</p>
      </div>
    </div>
  );
};
