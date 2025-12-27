import React from 'react';
import { RefreshCw } from 'lucide-react';

interface UpdatePromptProps {
  language: 'en' | 'zh';
  onUpdate: () => void;
}

const TEXTS = {
  en: {
    newVersion: 'New version available',
    update: 'Update'
  },
  zh: {
    newVersion: '发现新版本',
    update: '立即更新'
  }
};

export function UpdatePrompt({ language, onUpdate }: UpdatePromptProps) {
  const t = TEXTS[language];

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 bg-rose-500 text-white px-4 py-3 rounded-xl flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-2">
        <RefreshCw className="w-5 h-5" />
        <span className="font-medium">{t.newVersion}</span>
      </div>
      <button
        onClick={onUpdate}
        className="bg-white text-rose-500 px-4 py-1.5 rounded-lg font-medium text-sm hover:bg-rose-50 transition-colors"
      >
        {t.update}
      </button>
    </div>
  );
}
