import React, { useMemo } from 'react';
import { getDaysInMonth, isSameDay, addDays } from '../../utils/dateUtils';
import { CycleEvent, UserSettings, Language, AiCyclePrediction } from '../../types';
import { translations } from '../../utils/translations';
import { ChevronLeft, ChevronRight, Droplet, Sparkles, CircleStop } from 'lucide-react';
import { useDayStatus } from './useDayStatus';

interface CalendarProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
  events: CycleEvent[];
  settings: UserSettings;
  onDayClick: (date: Date) => void;
  lang: Language;
  prediction?: AiCyclePrediction | null;
}

export const Calendar: React.FC<CalendarProps> = ({
  currentDate,
  onDateChange,
  events,
  settings,
  onDayClick,
  lang,
  prediction
}) => {
  const t = translations[lang];
  const { getDayStatus } = useDayStatus(events, settings, prediction);

  const monthDays = useMemo(() => {
    return getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  }, [currentDate]);

  const weekDays = t.week_days;
  const firstDayOfWeek = monthDays[0].getDay();
  const emptySlots = Array(firstDayOfWeek).fill(null);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => onDateChange(addDays(currentDate, -30))}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h2 className="text-lg font-bold text-gray-800">
          {currentDate.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
            month: 'long',
            year: 'numeric'
          })}
        </h2>
        <button
          onClick={() => onDateChange(addDays(currentDate, 32))}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekDays.map(d => (
          <div
            key={d}
            className="text-center text-xs font-semibold text-gray-400 uppercase tracking-wide"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {emptySlots.map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {monthDays.map(date => {
          const status = getDayStatus(date);
          const isToday = isSameDay(date, new Date());

          let bgClass = 'hover:bg-rose-50';
          let textClass = 'text-gray-700';
          let borderClass = 'border-transparent';

          if (isToday) {
            borderClass = 'border-rose-400';
          }

          if (status?.type === 'start' || status?.type === 'period') {
            bgClass = 'bg-rose-500 text-white shadow-md shadow-rose-200';
            textClass = 'text-white';
            borderClass = 'border-transparent';
          } else if (status?.type === 'end') {
            bgClass = 'bg-orange-500 text-white shadow-md shadow-orange-200';
            textClass = 'text-white';
            borderClass = 'border-transparent';
          } else if (status?.type === 'predicted-period') {
            bgClass = status.isAi
              ? 'bg-rose-200 text-rose-900 ring-1 ring-rose-300 ring-offset-1'
              : 'bg-rose-100 text-rose-800 dashed-border';
            textClass = 'text-rose-900';
          } else if (status?.type === 'ovulation') {
            bgClass = 'bg-purple-100 text-purple-700';
            borderClass = 'border-purple-300';
          } else if (status?.type === 'fertile') {
            bgClass = 'bg-purple-50 text-purple-600';
          }

          return (
            <button
              key={date.toISOString()}
              onClick={() => onDayClick(date)}
              className={`
                aspect-square rounded-full flex flex-col items-center justify-center relative transition-all duration-200
                border-2 ${borderClass} ${bgClass}
              `}
            >
              <span className={`text-sm font-medium ${textClass}`}>{date.getDate()}</span>
              {status?.type === 'start' && (
                <Droplet
                  className="w-3 h-3 text-white absolute bottom-1"
                  fill="currentColor"
                />
              )}
              {status?.type === 'end' && (
                <CircleStop className="w-3 h-3 text-white absolute bottom-1" />
              )}
              {status?.type === 'period' && (
                <div className="w-1 h-1 bg-white/50 rounded-full absolute bottom-2"></div>
              )}
              {status?.type === 'predicted-period' && status.isAi && (
                <Sparkles className="w-2 h-2 text-rose-500 absolute top-0 right-0 m-1" />
              )}
              {status?.hasLog && (
                <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full absolute top-1.5 right-1.5 shadow-sm" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-4 mt-6 text-xs text-gray-500 flex-wrap">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-rose-500"></div> {t.legend_period}
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-orange-500"></div> {t.legend_period_end}
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-rose-200"></div> {t.legend_predicted}
        </div>
        {prediction && (
          <div className="flex items-center gap-1 text-rose-600 font-medium">
            <Sparkles className="w-2 h-2" /> AI
          </div>
        )}
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-purple-100 border border-purple-300"></div>{' '}
          {t.legend_ovulation}
        </div>
      </div>
    </div>
  );
};
