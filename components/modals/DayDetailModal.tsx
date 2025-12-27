import React, { useState, useEffect } from 'react';
import { X, Save, Droplet, CircleStop } from 'lucide-react';
import { CycleEvent, Language } from '../../types';
import { translations } from '../../utils/translations';

interface DayDetailModalProps {
  date: Date;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    date: Date;
    isPeriodStart: boolean;
    isPeriodEnd: boolean;
    symptoms: string[];
    mood: string[];
    note: string;
  }) => void;
  existingEvents: CycleEvent[];
  lang: Language;
}

const SYMPTOMS_KEYS = [
  'sym_cramps',
  'sym_headache',
  'sym_bloating',
  'sym_fatigue',
  'sym_acne',
  'sym_backache',
  'sym_nausea',
  'sym_tender_breasts',
] as const;

const MOODS_KEYS = [
  'mood_happy',
  'mood_sad',
  'mood_irritable',
  'mood_anxious',
  'mood_calm',
  'mood_energetic',
  'mood_swings',
] as const;

export const DayDetailModal: React.FC<DayDetailModalProps> = ({
  date,
  isOpen,
  onClose,
  onSave,
  existingEvents,
  lang,
}) => {
  const [isPeriodStart, setIsPeriodStart] = useState(false);
  const [isPeriodEnd, setIsPeriodEnd] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const t = translations[lang];

  useEffect(() => {
    if (isOpen) {
      const startEvent = existingEvents.find(e => e.type === 'period_start');
      const endEvent = existingEvents.find(e => e.type === 'period_end');
      const logEvent = existingEvents.find(e => e.type === 'symptom');

      setIsPeriodStart(!!startEvent);
      setIsPeriodEnd(!!endEvent);
      setSelectedSymptoms(logEvent?.symptoms || startEvent?.symptoms || endEvent?.symptoms || []);
      setSelectedMoods(logEvent?.mood || startEvent?.mood || endEvent?.mood || []);
      setNote(logEvent?.note || startEvent?.note || endEvent?.note || '');
    }
  }, [isOpen, existingEvents, date]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      date,
      isPeriodStart,
      isPeriodEnd,
      symptoms: selectedSymptoms,
      mood: selectedMoods,
      note,
    });
    onClose();
  };

  const toggleItem = (item: string, currentList: string[], setter: (l: string[]) => void) => {
    if (currentList.includes(item)) {
      setter(currentList.filter(i => i !== item));
    } else {
      setter([...currentList, item]);
    }
  };

  // 经期开始和结束互斥
  const handlePeriodStartChange = (checked: boolean) => {
    setIsPeriodStart(checked);
    if (checked) setIsPeriodEnd(false);
  };

  const handlePeriodEndChange = (checked: boolean) => {
    setIsPeriodEnd(checked);
    if (checked) setIsPeriodStart(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 relative max-h-[90vh] overflow-y-auto animate-slide-up sm:animate-bounce-up shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            {date.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
              month: 'long',
              day: 'numeric',
              weekday: 'short',
            })}
          </h2>
          <p className="text-xs text-gray-400 uppercase tracking-wide mt-1">{t.modal_date}</p>
        </div>

        {/* Period Start Toggle */}
        <div className="mb-4 flex items-center justify-between bg-rose-50 p-4 rounded-xl border border-rose-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 rounded-full text-rose-500">
              <Droplet className="w-5 h-5" fill="currentColor" />
            </div>
            <span className="font-semibold text-gray-800">{t.modal_period_start}</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={isPeriodStart}
              onChange={e => handlePeriodStartChange(e.target.checked)}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-rose-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
          </label>
        </div>

        {/* Period End Toggle */}
        <div className="mb-6 flex items-center justify-between bg-orange-50 p-4 rounded-xl border border-orange-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-full text-orange-500">
              <CircleStop className="w-5 h-5" />
            </div>
            <span className="font-semibold text-gray-800">{t.modal_period_end}</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={isPeriodEnd}
              onChange={e => handlePeriodEndChange(e.target.checked)}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
          </label>
        </div>

        {/* Symptoms */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-700 mb-3">{t.modal_symptoms}</h3>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS_KEYS.map(key => {
              const label = (translations[lang] as Record<string, string>)[key];
              const isSelected = selectedSymptoms.includes(label);
              return (
                <button
                  key={key}
                  onClick={() => toggleItem(label, selectedSymptoms, setSelectedSymptoms)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    isSelected
                      ? 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-200'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-rose-200 hover:bg-rose-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-700 mb-3">{t.modal_mood}</h3>
          <div className="flex flex-wrap gap-2">
            {MOODS_KEYS.map(key => {
              const label = (translations[lang] as Record<string, string>)[key];
              const isSelected = selectedMoods.includes(label);
              return (
                <button
                  key={key}
                  onClick={() => toggleItem(label, selectedMoods, setSelectedMoods)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    isSelected
                      ? 'bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-200'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-200 hover:bg-indigo-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-700 mb-2">{t.modal_notes}</h3>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-rose-500 outline-none text-sm text-gray-700 resize-none h-24"
            placeholder="..."
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3.5 bg-gray-900 text-white rounded-xl font-bold shadow-lg shadow-gray-200 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {t.modal_save}
        </button>
      </div>
    </div>
  );
};
