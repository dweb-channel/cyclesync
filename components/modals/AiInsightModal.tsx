import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { Phase, Language } from '../../types';
import { translations } from '../../utils/translations';
import { getHealthInsight } from '../../services/aiService';

interface AiInsightModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPhase: Phase;
  cycleDay: number;
  language: Language;
}

export const AiInsightModal: React.FC<AiInsightModalProps> = ({
  isOpen,
  onClose,
  currentPhase,
  cycleDay,
  language,
}) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const text = translations[language];

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setInsight(null);
      getHealthInsight(currentPhase, cycleDay, language).then(result => {
        setInsight(result);
        setLoading(false);
      });
    }
  }, [isOpen, currentPhase, cycleDay, language]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 relative animate-bounce-up shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        <div className="flex flex-col items-center mb-4">
          <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mb-3">
            <Sparkles className="w-6 h-6 text-rose-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-800">GLM Insight</h3>
        </div>

        {loading ? (
          <div className="py-8 text-center text-gray-500 flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
            <p className="text-sm">{text.ai_loading}</p>
          </div>
        ) : (
          <div className="prose prose-sm">
            <p className="text-gray-600 leading-relaxed text-center">"{insight}"</p>
            <div className="mt-6 flex justify-center">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-rose-500 text-white rounded-full text-sm font-medium shadow-md hover:bg-rose-600"
              >
                {text.ai_thanks.replace('Gemini', 'GLM')}
              </button>
            </div>
          </div>
        )}
        <p className="text-[10px] text-gray-300 text-center mt-6">{text.ai_disclaimer}</p>
      </div>
    </div>
  );
};
