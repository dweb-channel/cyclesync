import React from 'react';
import { Activity, Plus, Settings } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../utils/translations';

type ViewType = 'dashboard' | 'calendar' | 'settings';

interface BottomNavProps {
  view: ViewType;
  onViewChange: (view: ViewType) => void;
  language: Language;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  view,
  onViewChange,
  language,
}) => {
  const text = translations[language];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 z-40 max-w-md mx-auto">
      <div className="flex justify-around items-center">
        <button
          onClick={() => onViewChange('dashboard')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            view === 'dashboard' ? 'text-rose-500' : 'text-gray-400'
          }`}
        >
          <Activity className="w-6 h-6" />
          <span className="text-[10px] font-medium">{text.tab_home}</span>
        </button>

        <button
          onClick={() => onViewChange('calendar')}
          className={`relative -top-6 bg-rose-500 text-white p-4 rounded-full shadow-lg shadow-rose-200 transition-transform active:scale-95 ${
            view === 'calendar' ? 'ring-4 ring-rose-100' : ''
          }`}
        >
          <Plus className="w-6 h-6" />
        </button>

        <button
          onClick={() => onViewChange('settings')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            view === 'settings' ? 'text-rose-500' : 'text-gray-400'
          }`}
        >
          <Settings className="w-6 h-6" />
          <span className="text-[10px] font-medium">{text.tab_settings}</span>
        </button>
      </div>
    </nav>
  );
};
