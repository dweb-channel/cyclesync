import React from 'react';
import { X, Compass, Calendar, Heart, AlertCircle } from 'lucide-react';
import {
  Language,
  QimenChart,
  QimenHealthInsight,
  QimenAuspiciousTime,
  QimenPalaceInfo,
} from '../../types';

interface QimenDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  chart?: QimenChart;
  insight?: QimenHealthInsight;
  auspiciousTimes?: QimenAuspiciousTime[];
  language: Language;
}

const modalText = {
  en: {
    title: 'Qimen Dunjia Analysis',
    basicInfo: 'Chart Info',
    yinYangDun: 'Yin/Yang Dun',
    ju: 'Ju Number',
    ganZhi: 'Gan Zhi',
    kongWang: 'Void',
    nineGong: 'Nine Palaces',
    patterns: 'Patterns',
    healthAnalysis: 'Health Analysis',
    recommendations: 'Recommendations',
    zeriTitle: 'Auspicious Times',
    zeriSubtitle: 'Next 7 days for health activities',
    '优': 'Excellent',
    '良': 'Good',
    '中': 'Fair',
    '差': 'Poor',
    close: 'Close',
    noData: 'No data available',
    good: 'Auspicious',
    bad: 'Inauspicious',
    neutral: 'Neutral',
  },
  zh: {
    title: '奇门遁甲详解',
    basicInfo: '盘面信息',
    yinYangDun: '阴阳遁',
    ju: '局数',
    ganZhi: '干支',
    kongWang: '空亡',
    nineGong: '九宫盘',
    patterns: '格局',
    healthAnalysis: '健康分析',
    recommendations: '养生建议',
    zeriTitle: '养生择日',
    zeriSubtitle: '未来7天健康活动吉时',
    '优': '优',
    '良': '良',
    '中': '中',
    '差': '差',
    close: '关闭',
    noData: '暂无数据',
    good: '吉',
    bad: '凶',
    neutral: '平',
  },
};

// 九宫格位置映射（洛书顺序：4-9-2 / 3-5-7 / 8-1-6）
const PALACE_GRID: number[][] = [
  [4, 9, 2],
  [3, 5, 7],
  [8, 1, 6],
];

const ratingColors: Record<string, string> = {
  '优': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  '良': 'bg-blue-100 text-blue-700 border-blue-200',
  '中': 'bg-gray-100 text-gray-700 border-gray-200',
  '差': 'bg-red-100 text-red-700 border-red-200',
};

const patternColors = {
  good: 'bg-emerald-50 border-emerald-100 text-emerald-600',
  bad: 'bg-amber-50 border-amber-100 text-amber-600',
  neutral: 'bg-gray-50 border-gray-100 text-gray-600',
};

export const QimenDetailModal: React.FC<QimenDetailModalProps> = ({
  isOpen,
  onClose,
  chart,
  insight,
  auspiciousTimes = [],
  language,
}) => {
  const text = modalText[language];

  if (!isOpen) return null;

  // 根据宫位号查找宫位信息
  const getPalaceByNumber = (num: number): QimenPalaceInfo | undefined => {
    return chart?.palaces?.find(p => p.palace === num);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-md my-4 relative shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="sticky top-0 bg-white rounded-t-3xl p-4 border-b border-gray-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <Compass className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">{text.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {!chart && !insight ? (
          <div className="p-8 text-center text-gray-500">{text.noData}</div>
        ) : (
          <div className="p-4 space-y-4">
            {/* 基本信息 */}
            {chart && (
              <section>
                <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-1">
                  <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                  {text.basicInfo}
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-gray-50 rounded-lg p-2">
                    <span className="text-gray-500 text-xs">{text.yinYangDun}</span>
                    <p className="font-medium text-gray-800">
                      {chart.yinYang} {chart.juNumber}局
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2">
                    <span className="text-gray-500 text-xs">{text.ganZhi}</span>
                    <p className="font-medium text-gray-800 text-xs">
                      {chart.ganZhi.year} {chart.ganZhi.month} {chart.ganZhi.day}{' '}
                      {chart.ganZhi.hour}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 col-span-2">
                    <span className="text-gray-500 text-xs">{text.kongWang}</span>
                    <p className="font-medium text-gray-800">{chart.kongWang.join('、')}</p>
                  </div>
                </div>
              </section>
            )}

            {/* 九宫盘 */}
            {chart && chart.palaces.length > 0 && (
              <section>
                <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-1">
                  <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                  {text.nineGong}
                </h4>
                <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl">
                  {PALACE_GRID.map((row, rowIdx) =>
                    row.map(palaceNum => {
                      const palace = getPalaceByNumber(palaceNum);
                      return (
                        <div
                          key={`${rowIdx}-${palaceNum}`}
                          className={`bg-white rounded-lg p-2 text-center min-h-[70px] flex flex-col justify-center ${
                            palace?.isEmpty ? 'opacity-50' : ''
                          }`}
                        >
                          {palace ? (
                            <>
                              <div className="text-xs text-purple-600 font-bold">
                                {palace.heavenStem}/{palace.earthStem}
                              </div>
                              <div className="text-[10px] text-gray-600">{palace.gate}</div>
                              <div className="text-[10px] text-gray-400">
                                {palace.star}
                              </div>
                              <div className="text-[10px] text-gray-300">{palace.spirit}</div>
                            </>
                          ) : (
                            <span className="text-gray-300 text-xs">-</span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}

            {/* 格局分析 */}
            {chart && chart.patterns.length > 0 && (
              <section>
                <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-1">
                  <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                  {text.patterns}
                </h4>
                <div className="space-y-2">
                  {chart.patterns.map((pattern, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border ${patternColors[pattern.type]}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">{pattern.name}</span>
                        <span className="text-[10px] opacity-70">
                          ({text[pattern.type as keyof typeof text]})
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{pattern.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 健康分析 */}
            {insight && (
              <section>
                <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-1">
                  <Heart className="w-4 h-4 text-rose-500" />
                  {text.healthAnalysis}
                </h4>
                <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 space-y-2">
                  {insight.details.map((detail, idx) => (
                    <p key={idx} className="text-sm text-gray-700 leading-relaxed">
                      {detail}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {/* 养生建议 */}
            {insight && insight.recommendations.length > 0 && (
              <section>
                <h4 className="text-sm font-bold text-gray-700 mb-2">{text.recommendations}</h4>
                <ul className="space-y-1">
                  {insight.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-gray-600 flex items-start gap-2"
                    >
                      <span className="text-purple-500">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 择日推荐 */}
            {auspiciousTimes.length > 0 && (
              <section>
                <h4 className="text-sm font-bold text-gray-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  {text.zeriTitle}
                </h4>
                <p className="text-xs text-gray-500 mb-2">{text.zeriSubtitle}</p>
                <div className="space-y-2">
                  {auspiciousTimes.map((time, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{time.datetime}</p>
                        <p className="text-xs text-gray-500">
                          {time.reasons.slice(0, 2).join('、')}
                        </p>
                        {time.cautions.length > 0 && (
                          <p className="text-xs text-amber-600 mt-1">
                            ⚠️ {time.cautions[0]}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`px-2 py-1 rounded-lg text-xs font-bold border ${
                            ratingColors[time.rating] || ratingColors['中']
                          }`}
                        >
                          {text[time.rating as keyof typeof text] || time.rating}
                        </span>
                        <span className="text-[10px] text-gray-400">{time.score}分</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 免责声明 */}
            <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <AlertCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-gray-400">
                {insight?.disclaimer ||
                  (language === 'zh'
                    ? '仅供参考，非医疗建议。'
                    : 'For reference only, not medical advice.')}
              </p>
            </div>
          </div>
        )}

        {/* 底部按钮 */}
        <div className="sticky bottom-0 bg-white rounded-b-3xl p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-3 bg-purple-500 text-white rounded-2xl font-semibold hover:bg-purple-600 active:scale-95 transition-all"
          >
            {text.close}
          </button>
        </div>
      </div>
    </div>
  );
};
