import React from 'react';
import { Phase, Language } from '../types';
import { translations } from '../utils/translations';

interface CircularProgressProps {
  currentDay: number;
  totalDays: number;
  phase: Phase;
  lang: Language;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({ currentDay, totalDays, phase, lang }) => {
  const radius = 120;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  
  const progress = Math.min((currentDay / totalDays) * 100, 100);
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const t = translations[lang];

  // Map Phase enum to translation keys
  const getPhaseLabel = (p: Phase) => {
    switch (p) {
      case Phase.Menstrual: return t.phase_menstrual;
      case Phase.Follicular: return t.phase_follicular;
      case Phase.Ovulation: return t.phase_ovulation;
      case Phase.Luteal: return t.phase_luteal;
      default: return p;
    }
  };

  return (
    <div className="relative flex items-center justify-center py-6">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] transition-all duration-500"
      >
        <circle
          stroke="#f3f4f6"
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="#fb7185"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">{t.cycle_day}</span>
        <span className="text-6xl font-bold text-gray-800">{currentDay}</span>
        <span className="text-rose-500 font-medium mt-2 px-3 py-1 bg-rose-50 rounded-full text-xs">
          {getPhaseLabel(phase)}
        </span>
      </div>
    </div>
  );
};