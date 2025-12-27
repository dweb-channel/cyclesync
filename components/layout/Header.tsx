import React from 'react';
import { Languages, Sparkles, WifiOff } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../utils/translations';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

interface HeaderProps {
  language: Language;
  onToggleLanguage: () => void;
  onOpenAiInsight: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onToggleLanguage,
  onOpenAiInsight,
}) => {
  const text = translations[language];
  const isOnline = useOnlineStatus();

  return (
    <header className="pt-12 px-6 pb-4 flex justify-between items-center bg-white sticky top-0 z-10 border-b border-gray-100">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-800">{text.app_name}</h1>
          {!isOnline && (
            <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
              <WifiOff className="w-3 h-3" />
              {language === 'zh' ? '离线' : 'Offline'}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500">{text.subtitle}</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onToggleLanguage}
          className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors"
        >
          <Languages className="w-5 h-5 text-gray-600" />
        </button>
        <button
          onClick={onOpenAiInsight}
          disabled={!isOnline}
          className={`p-2 rounded-full transition-colors group ${
            isOnline
              ? 'bg-rose-50 hover:bg-rose-100'
              : 'bg-gray-100 cursor-not-allowed'
          }`}
        >
          <Sparkles className={`w-5 h-5 ${
            isOnline
              ? 'text-rose-500 group-hover:scale-110'
              : 'text-gray-400'
          } transition-transform`} />
        </button>
      </div>
    </header>
  );
};
