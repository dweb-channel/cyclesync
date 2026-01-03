import React from 'react';
import { Compass, Star, ChevronRight, Loader2 } from 'lucide-react';
import { Language, QimenHealthInsight, QimenChart } from '../../types';

interface QimenInsightCardProps {
  insight?: QimenHealthInsight;
  chart?: QimenChart;
  isLoading: boolean;
  language: Language;
  onViewDetail: () => void;
}

// 奇门相关翻译
const qimenText = {
  en: {
    title: 'Qimen Health Insight',
    loading: 'Calculating Qimen chart...',
    viewDetail: 'View Details',
    good: 'Auspicious',
    neutral: 'Neutral',
    caution: 'Caution',
  },
  zh: {
    title: '奇门健康运势',
    loading: '正在排盘计算...',
    viewDetail: '查看详情',
    good: '吉',
    neutral: '平',
    caution: '慎',
  },
};

const ratingConfig = {
  good: {
    bg: 'from-emerald-50 to-white',
    border: 'border-emerald-100',
    badge: 'bg-emerald-100 text-emerald-700',
    icon: 'text-emerald-500',
  },
  neutral: {
    bg: 'from-purple-50 to-white',
    border: 'border-purple-100',
    badge: 'bg-purple-100 text-purple-700',
    icon: 'text-purple-500',
  },
  caution: {
    bg: 'from-amber-50 to-white',
    border: 'border-amber-100',
    badge: 'bg-amber-100 text-amber-700',
    icon: 'text-amber-500',
  },
};

export const QimenInsightCard: React.FC<QimenInsightCardProps> = ({
  insight,
  chart,
  isLoading,
  language,
  onViewDetail,
}) => {
  const text = qimenText[language];

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-purple-50 to-white p-4 rounded-2xl shadow-sm border border-purple-100 flex items-center justify-center gap-3">
        <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
        <span className="text-xs text-purple-600 font-medium">{text.loading}</span>
      </div>
    );
  }

  if (!insight) {
    return null;
  }

  const config = ratingConfig[insight.overallRating];
  const ratingLabel = text[insight.overallRating];

  // 从 chart 中提取值使门、值符星等信息
  const zhiShiGate = chart?.zhiShi?.gate;
  const zhiFuStar = chart?.zhiFu?.star;
  const firstSpirit = chart?.palaces?.[0]?.spirit;

  return (
    <div
      className={`bg-gradient-to-br ${config.bg} p-4 rounded-2xl shadow-sm border ${config.border} relative overflow-hidden`}
    >
      {/* 背景装饰 */}
      <Compass className="absolute top-2 right-2 w-16 h-16 text-purple-100 -z-0 opacity-30" />

      <div className="relative z-10">
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className={`w-4 h-4 ${config.icon}`} />
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
              {text.title}
            </h3>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${config.badge}`}>
            {ratingLabel}
          </span>
        </div>

        {/* 运势摘要 */}
        <p className="text-sm text-gray-700 font-medium leading-relaxed mb-3">
          {insight.summary}
        </p>

        {/* 门星神标签 */}
        {(zhiShiGate || zhiFuStar || firstSpirit) && (
          <div className="flex items-center gap-2 mb-3">
            {zhiShiGate && (
              <span className="px-2 py-1 bg-white/60 rounded-lg text-xs text-gray-600 border border-gray-100">
                {zhiShiGate}
              </span>
            )}
            {zhiFuStar && (
              <span className="px-2 py-1 bg-white/60 rounded-lg text-xs text-gray-600 border border-gray-100">
                {zhiFuStar}
              </span>
            )}
            {firstSpirit && (
              <span className="px-2 py-1 bg-white/60 rounded-lg text-xs text-gray-600 border border-gray-100">
                {firstSpirit}
              </span>
            )}
          </div>
        )}

        {/* 健康建议（显示第一条） */}
        {insight.recommendations.length > 0 && (
          <div className="p-2 bg-white/60 rounded-lg border border-gray-100 mb-3">
            <p className="text-xs text-gray-600">{insight.recommendations[0]}</p>
          </div>
        )}

        {/* 查看详情按钮 */}
        <button
          onClick={onViewDetail}
          className="w-full flex items-center justify-center gap-1 py-2 bg-white/80 hover:bg-white rounded-xl border border-gray-200 text-sm font-medium text-gray-700 transition-colors"
        >
          {text.viewDetail}
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* 免责声明 */}
        <p className="text-[10px] text-gray-400 text-center mt-3">{insight.disclaimer}</p>
      </div>
    </div>
  );
};
