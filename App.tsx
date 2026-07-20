import React, { useState, useCallback, useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './components/dashboard/DashboardView';
import { Calendar } from './components/calendar/Calendar';
import { SettingsView } from './components/settings/SettingsView';
import { DayDetailModal } from './components/modals/DayDetailModal';
import { AiInsightModal } from './components/modals/AiInsightModal';
import { QimenDetailModal } from './components/modals/QimenDetailModal';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { UpdatePrompt } from './components/pwa/UpdatePrompt';

import { useSettings } from './hooks/useSettings';
import { useCycleData } from './hooks/useCycleData';
import { useCycleCalculation } from './hooks/useCycleCalculation';
import { useAiPrediction } from './hooks/useAiPrediction';
import { useQimenPrediction } from './hooks/useQimenPrediction';
import { useQimenCycleAnalysis } from './hooks/useQimenCycleAnalysis';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useServiceWorker } from './hooks/useServiceWorker';

import { formatDate, addDays } from './utils/dateUtils';
import { CycleEvent } from './types';
import { clearQimenPredictionSnapshots, runMigrationIfNeeded } from './services/storage';

type ViewType = 'dashboard' | 'calendar' | 'settings';

// 初始事件
const TODAY = new Date();
const INITIAL_EVENTS: CycleEvent[] = [
  {
    id: '1',
    date: formatDate(addDays(TODAY, -10)),
    type: 'period_start',
  },
];

export default function App() {
  // 视图状态
  const [view, setView] = useState<ViewType>('dashboard');
  const [currentDate, setCurrentDate] = useState(new Date());

  // 弹窗状态
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [isDayModalOpen, setIsDayModalOpen] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [showQimenModal, setShowQimenModal] = useState(false);

  // PWA 状态
  const isOnline = useOnlineStatus();
  const { needRefresh, updateServiceWorker } = useServiceWorker();

  // 执行数据迁移（localStorage -> IndexedDB）
  useEffect(() => {
    runMigrationIfNeeded();
  }, []);

  // 使用自定义 Hooks 管理状态 - 遵循 SRP
  const { settings, updateSettings, resetSettings } = useSettings();
  const { events, addOrUpdateDayLog, resetEvents, importEvents } = useCycleData(INITIAL_EVENTS);
  const {
    prediction,
    isPredicting,
    aiConfigured,
    clearPrediction,
    refreshAiStatus,
    triggerPrediction,
  } = useAiPrediction(events, settings.language);
  const {
    cycleDay,
    currentPhase,
    calculatedAvgCycleLength,
    calculatedAvgPeriodLength,
    periodLengthCycleCount,
    cycleLengthCycleCount,
    lastPeriodStart,
  } = useCycleCalculation(events, settings, prediction);

  // 奇门预测
  const qimenSettings = settings.qimen ?? { enabled: false, panStyle: '转盘' };
  const {
    chart: qimenChart,
    insight: qimenInsight,
    isLoading: isQimenLoading,
  } = useQimenPrediction(qimenSettings, settings.language);

  // 独立奇门经期预测
  const { scanResult: qimenScanResult, isLoading: isQimenScanLoading } = useQimenCycleAnalysis(
    events,
    qimenSettings,
  );

  // 事件处理
  const handleDayClick = useCallback((date: Date) => {
    setSelectedDay(date);
    setIsDayModalOpen(true);
  }, []);

  const handleSaveDayLog = useCallback(
    (data: {
      date: Date;
      isPeriodStart: boolean;
      isPeriodEnd: boolean;
      symptoms: string[];
      mood: string[];
      note: string;
    }) => {
      addOrUpdateDayLog(data);
    },
    [addOrUpdateDayLog],
  );

  const handleReset = useCallback(() => {
    void clearQimenPredictionSnapshots();
    resetEvents(INITIAL_EVENTS);
    clearPrediction();
    resetSettings();
  }, [resetEvents, clearPrediction, resetSettings]);

  const handleImportEvents = useCallback(
    (newEvents: CycleEvent[]) => {
      void clearQimenPredictionSnapshots();
      importEvents(newEvents);
    },
    [importEvents],
  );

  return (
    <>
      {/* PWA 状态提示 */}
      {!isOnline && <OfflineIndicator language={settings.language} />}
      {needRefresh && <UpdatePrompt language={settings.language} onUpdate={updateServiceWorker} />}

      <AppShell
        view={view}
        onViewChange={setView}
        language={settings.language}
        onToggleLanguage={() =>
          updateSettings({
            language: settings.language === 'en' ? 'zh' : 'en',
          })
        }
        onOpenAiInsight={() => setShowAiModal(true)}
      >
        {view === 'dashboard' && (
          <DashboardView
            cycleDay={cycleDay}
            calculatedAvgCycleLength={calculatedAvgCycleLength}
            currentPhase={currentPhase}
            language={settings.language}
            prediction={prediction}
            isPredicting={isPredicting}
            lastPeriodStart={lastPeriodStart}
            onNavigateToCalendar={() => setView('calendar')}
            onRefreshPrediction={triggerPrediction}
            qimenEnabled={qimenSettings.enabled}
            qimenChart={qimenChart}
            qimenInsight={qimenInsight}
            isQimenLoading={isQimenLoading}
            onViewQimenDetail={() => setShowQimenModal(true)}
            qimenScanResult={qimenScanResult}
            isQimenScanLoading={isQimenScanLoading}
          />
        )}

        {view === 'calendar' && (
          <Calendar
            currentDate={currentDate}
            onDateChange={setCurrentDate}
            events={events}
            settings={{ ...settings, avgCycleLength: calculatedAvgCycleLength }}
            onDayClick={handleDayClick}
            lang={settings.language}
            prediction={prediction}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={updateSettings}
            aiConfigured={aiConfigured}
            onRefreshAiStatus={refreshAiStatus}
            onReset={handleReset}
            events={events}
            prediction={prediction}
            onImportEvents={handleImportEvents}
            onClearPrediction={clearPrediction}
            calculatedAvgCycleLength={calculatedAvgCycleLength}
            calculatedAvgPeriodLength={calculatedAvgPeriodLength}
            cycleLengthCycleCount={cycleLengthCycleCount}
            periodLengthCycleCount={periodLengthCycleCount}
          />
        )}

        {/* 弹窗 */}
        {selectedDay && (
          <DayDetailModal
            isOpen={isDayModalOpen}
            onClose={() => setIsDayModalOpen(false)}
            date={selectedDay}
            onSave={handleSaveDayLog}
            existingEvents={events.filter((e) => e.date === formatDate(selectedDay))}
            lang={settings.language}
          />
        )}

        <AiInsightModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          currentPhase={currentPhase}
          cycleDay={cycleDay}
          language={settings.language}
        />

        <QimenDetailModal
          isOpen={showQimenModal}
          onClose={() => setShowQimenModal(false)}
          chart={qimenChart}
          insight={qimenInsight}
          language={settings.language}
        />
      </AppShell>
    </>
  );
}
