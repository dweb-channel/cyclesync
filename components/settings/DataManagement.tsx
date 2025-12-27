import React, { useRef } from 'react';
import { FileJson, FileSpreadsheet, Upload } from 'lucide-react';
import { CycleEvent, UserSettings, AiCyclePrediction, Language } from '../../types';
import { translations } from '../../utils/translations';
import { formatDate } from '../../utils/dateUtils';
import {
  exportToExternalFormat,
  exportToCSV,
  importFromExternalFormat,
  importFromCSV,
} from '../../utils/dataAdapter';

interface DataManagementProps {
  events: CycleEvent[];
  settings: UserSettings;
  prediction?: AiCyclePrediction;
  language: Language;
  onImportEvents: (events: CycleEvent[]) => void;
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
  onClearPrediction: () => void;
}

export const DataManagement: React.FC<DataManagementProps> = ({
  events,
  settings,
  prediction,
  language,
  onImportEvents,
  onUpdateSettings,
  onClearPrediction,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const text = translations[language];

  const handleExportJSON = () => {
    const externalData = exportToExternalFormat({
      version: 1,
      settings,
      events,
      lastPrediction: prediction,
    });

    const blob = new Blob([JSON.stringify(externalData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cycle_data_${formatDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const csvString = exportToCSV({
      version: 1,
      settings,
      events,
      lastPrediction: prediction,
    });

    // Add BOM for Excel to open UTF-8 correctly
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cycle_data_${formatDate(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const fileContent = event.target?.result as string;
        let newEvents: CycleEvent[] = [];
        let newSettings: UserSettings = settings;

        if (file.name.toLowerCase().endsWith('.csv')) {
          const result = importFromCSV(fileContent, settings);
          newEvents = result.events;
          newSettings = result.settings;
        } else {
          const json = JSON.parse(fileContent);
          const result = importFromExternalFormat(json, settings);
          newEvents = result.events;
          newSettings = result.settings;
        }

        onImportEvents(newEvents);
        onUpdateSettings(newSettings);
        onClearPrediction();

        alert(text.import_success);
      } catch (err) {
        console.error(err);
        alert(text.import_error);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="grid grid-cols-1 gap-3 pt-2">
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleExportJSON}
          className="flex items-center justify-center gap-2 py-3 bg-gray-50 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-100 transition-colors"
        >
          <FileJson className="w-4 h-4" />
          {language === 'zh' ? '导出 JSON' : 'Export JSON'}
        </button>
        <button
          onClick={handleExportCSV}
          className="flex items-center justify-center gap-2 py-3 bg-rose-50 text-rose-600 rounded-xl font-medium text-sm hover:bg-rose-100 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {language === 'zh' ? '导出 CSV' : 'Export CSV'}
        </button>
      </div>

      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-200 transition-colors"
      >
        <Upload className="w-4 h-4" />
        {language === 'zh' ? '导入数据' : 'Import Data'}
      </button>
      <input
        type="file"
        accept=".json,.csv"
        ref={fileInputRef}
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
};
