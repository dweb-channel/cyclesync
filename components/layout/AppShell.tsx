import React from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { Language } from '../../types';

type ViewType = 'dashboard' | 'calendar' | 'settings';

interface AppShellProps {
  children: React.ReactNode;
  view: ViewType;
  onViewChange: (view: ViewType) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenAiInsight: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  view,
  onViewChange,
  language,
  onToggleLanguage,
  onOpenAiInsight,
}) => {
  return (
    <div className="min-h-screen pb-20 max-w-md mx-auto bg-gray-50 shadow-2xl relative overflow-hidden">
      <Header
        language={language}
        onToggleLanguage={onToggleLanguage}
        onOpenAiInsight={onOpenAiInsight}
      />

      <main className="p-6 space-y-6">
        {children}
      </main>

      <BottomNav
        view={view}
        onViewChange={onViewChange}
        language={language}
      />
    </div>
  );
};
