import React from 'react';
import { WifiOff } from 'lucide-react';

interface OfflineIndicatorProps {
  language: 'en' | 'zh';
}

const TEXTS = {
  en: {
    offline: 'You are offline',
    limited: 'Some features may be limited'
  },
  zh: {
    offline: '当前离线',
    limited: '部分功能可能受限'
  }
};

export function OfflineIndicator({ language }: OfflineIndicatorProps) {
  const t = TEXTS[language];

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white px-4 py-2 flex items-center justify-center gap-2 text-sm shadow-md">
      <WifiOff className="w-4 h-4" />
      <span className="font-medium">{t.offline}</span>
      <span className="opacity-80">· {t.limited}</span>
    </div>
  );
}
