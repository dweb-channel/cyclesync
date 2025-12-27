import React from 'react';
import { Sparkles } from 'lucide-react';
import { Phase, Language } from '../../types';
import { translations } from '../../utils/translations';

interface NextPeriodDisplay {
  text: string;
  isAi: boolean;
}

interface QuickStatsGridProps {
  nextPeriodDisplay: NextPeriodDisplay;
  currentPhase: Phase;
  language: Language;
}

export const QuickStatsGrid: React.FC<QuickStatsGridProps> = ({
  nextPeriodDisplay,
  currentPhase,
  language,
}) => {
  const text = translations[language];

  const getPregnancyChance = () => {
    if (currentPhase === Phase.Ovulation) return text.high;
    if (currentPhase === Phase.Follicular) return text.medium;
    return text.low;
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-xs font-semibold text-gray-400 uppercase">
          {text.next_period}
        </h3>
        <div className="text-lg font-bold text-gray-800 mt-1">
          {nextPeriodDisplay.isAi ? (
            <span className="flex flex-col">
              <span>{nextPeriodDisplay.text}</span>
              <span className="text-[10px] font-normal text-rose-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {text.ai_predicted_label}
              </span>
            </span>
          ) : (
            nextPeriodDisplay.text
          )}
        </div>
      </div>
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-xs font-semibold text-gray-400 uppercase">
          {text.chance_pregnancy}
        </h3>
        <p className="text-lg font-bold text-rose-500 mt-1">{getPregnancyChance()}</p>
      </div>
    </div>
  );
};
