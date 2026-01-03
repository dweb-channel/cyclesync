import React from 'react';
import { CycleEvent, UserSettings, AiCyclePrediction, Language, QimenSettings } from '../../types';
import { translations } from '../../utils/translations';
import { ApiKeyConfig } from './ApiKeyConfig';
import { DataManagement } from './DataManagement';
import { QimenConfig } from './QimenConfig';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (updates: Partial<UserSettings>) => void;
  aiConfigured: boolean;
  onRefreshAiStatus: () => void;
  onReset: () => void;
  events: CycleEvent[];
  prediction?: AiCyclePrediction;
  onImportEvents: (events: CycleEvent[]) => void;
  onClearPrediction: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  aiConfigured,
  onRefreshAiStatus,
  onReset,
  events,
  prediction,
  onImportEvents,
  onClearPrediction,
}) => {
  const text = translations[settings.language];

  // Qimen settings update handler
  const handleUpdateQimen = (updates: Partial<QimenSettings>) => {
    const currentQimen = settings.qimen ?? { enabled: false, panStyle: '转盘' as const };
    onUpdateSettings({
      qimen: { ...currentQimen, ...updates },
    });
  };

  return (
    <div className="animate-fade-in bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-bold mb-6">{text.settings_title}</h2>

      <div className="space-y-6">
        {/* AI Status Indicator */}
        <ApiKeyConfig
          aiConfigured={aiConfigured}
          onRefreshAiStatus={onRefreshAiStatus}
          language={settings.language}
        />

        {/* Qimen Dunjia Settings */}
        <div className="pt-4 border-t border-gray-100">
          <QimenConfig
            qimenSettings={settings.qimen}
            onUpdateQimen={handleUpdateQimen}
            language={settings.language}
          />
        </div>

        {/* Cycle Length Setting */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {text.avg_cycle_len}
          </label>
          <input
            type="number"
            value={settings.avgCycleLength}
            onChange={e =>
              onUpdateSettings({ avgCycleLength: parseInt(e.target.value) || 28 })
            }
            className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-rose-500 outline-none font-bold text-gray-800"
          />
        </div>

        {/* Period Length Setting */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {text.avg_period_len}
          </label>
          <input
            type="number"
            value={settings.avgPeriodLength}
            onChange={e =>
              onUpdateSettings({ avgPeriodLength: parseInt(e.target.value) || 5 })
            }
            className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-rose-500 outline-none font-bold text-gray-800"
          />
        </div>

        {/* Data Management */}
        <DataManagement
          events={events}
          settings={settings}
          prediction={prediction}
          language={settings.language}
          onImportEvents={onImportEvents}
          onUpdateSettings={onUpdateSettings}
          onClearPrediction={onClearPrediction}
        />

        {/* Reset Button */}
        <div className="pt-4 border-t border-gray-100">
          <button
            onClick={() => {
              if (window.confirm(text.reset_confirm)) {
                onReset();
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="w-full py-3 text-red-500 font-medium hover:bg-red-50 rounded-xl transition-colors"
          >
            {text.reset_data}
          </button>
        </div>
      </div>
    </div>
  );
};
