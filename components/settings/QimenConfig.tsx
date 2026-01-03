import React from 'react';
import { Compass, Info } from 'lucide-react';
import { Language, QimenSettings, QimenPanStyle } from '../../types';

interface QimenConfigProps {
  qimenSettings?: QimenSettings;
  onUpdateQimen: (updates: Partial<QimenSettings>) => void;
  language: Language;
}

const qimenText = {
  en: {
    title: 'Qimen Dunjia',
    enableLabel: 'Enable Qimen Insight',
    enableDescription: 'Show Qimen Dunjia health analysis on dashboard',
    panStyleLabel: 'Chart Style',
    panStyle转盘: 'Rotating',
    panStyle飞盘: 'Flying',
    disclaimer: 'Qimen Dunjia is for reference only, not medical advice.',
  },
  zh: {
    title: '奇门遁甲',
    enableLabel: '启用奇门遁甲',
    enableDescription: '在仪表板显示奇门遁甲健康运势分析',
    panStyleLabel: '盘式',
    panStyle转盘: '转盘',
    panStyle飞盘: '飞盘',
    disclaimer: '奇门遁甲仅供参考，非医疗建议。',
  },
};

export const QimenConfig: React.FC<QimenConfigProps> = ({
  qimenSettings,
  onUpdateQimen,
  language,
}) => {
  const text = qimenText[language];
  const enabled = qimenSettings?.enabled ?? false;
  const panStyle = qimenSettings?.panStyle ?? '转盘';

  const handleToggle = () => {
    onUpdateQimen({ enabled: !enabled });
  };

  const handlePanStyleChange = (style: QimenPanStyle) => {
    onUpdateQimen({ panStyle: style });
  };

  return (
    <div className="space-y-4">
      {/* 标题 */}
      <div className="flex items-center gap-2">
        <Compass className="w-5 h-5 text-purple-500" />
        <h3 className="text-sm font-bold text-gray-800">{text.title}</h3>
      </div>

      {/* 启用开关 */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-800">{text.enableLabel}</p>
          <p className="text-xs text-gray-500 mt-0.5">{text.enableDescription}</p>
        </div>
        <button
          onClick={handleToggle}
          className={`relative w-12 h-7 rounded-full transition-colors ${
            enabled ? 'bg-purple-500' : 'bg-gray-300'
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
              enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* 盘式选择（仅启用时显示） */}
      {enabled && (
        <div className="p-3 bg-gray-50 rounded-xl">
          <p className="text-sm font-medium text-gray-800 mb-2">{text.panStyleLabel}</p>
          <div className="flex gap-2">
            {(['转盘', '飞盘'] as QimenPanStyle[]).map(style => (
              <button
                key={style}
                onClick={() => handlePanStyleChange(style)}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  panStyle === style
                    ? 'bg-purple-500 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-purple-300'
                }`}
              >
                {text[`panStyle${style}` as keyof typeof text]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 免责声明 */}
      <div className="flex items-start gap-2 p-2 bg-purple-50 rounded-lg">
        <Info className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-purple-600">{text.disclaimer}</p>
      </div>
    </div>
  );
};
