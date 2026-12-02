import React, { useState, useEffect } from 'react';
import {
  BabyEvent,
  BabyProfile,
  EventType,
} from './types/baby';
import {
  calculateDailySummary,
  generateSeedEvents,
  getCurrentTimeHHMM,
  getTodayDateString,
  ozToMl,
} from './utils/babyData';
import { Header } from './components/Header';
import { DailySummaryCards } from './components/DailySummaryCards';
import { ActiveSleepBanner } from './components/ActiveSleepBanner';
import { Timeline24h } from './components/Timeline24h';
import { QuickLogModal } from './components/QuickLogModal';
import { DailyReportModal } from './components/DailyReportModal';
import { WeeklyTrendsView } from './components/WeeklyTrendsView';
import { BottomNav, MainTab } from './components/BottomNav';
import {
  Milk,
  Moon,
  Sparkles,
  FileText,
  RotateCcw,
  Baby,
  Clock,
  Download,
  Plus,
  Share2,
} from 'lucide-react';

const STORAGE_EVENTS_KEY = 'littlesteps_events_v2';
const STORAGE_PROFILE_KEY = 'littlesteps_profile_v2';
const STORAGE_SLEEP_KEY = 'littlesteps_active_sleep_v2';
const STORAGE_THEME_KEY = 'littlesteps_dark_mode_v2';

export default function App() {
  const todayStr = getTodayDateString();

  // 1. Profile State
  const [profile, setProfile] = useState<BabyProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return { name: 'Baby Liam' };
  });

  // 2. Events State (with realistic seed data default)
  const [events, setEvents] = useState<BabyEvent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EVENTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return generateSeedEvents(todayStr);
  });

  // 3. Navigation & Filter State
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [activeTab, setActiveTab] = useState<MainTab>('today');

  // 4. Dark / Night Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return false;
  });

  // 5. Active Sleep Timer State
  const [activeSleepStart, setActiveSleepStart] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_SLEEP_KEY);
    } catch {}
    return null;
  });

  // 6. Modal States
  const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);
  const [logModalType, setLogModalType] = useState<EventType>('milk');
  const [editingEvent, setEditingEvent] = useState<BabyEvent | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);

  // Sync Profile to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {}
  }, [profile]);

  // Sync Events to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
    } catch {}
  }, [events]);

  // Sync Active Sleep to localStorage
  useEffect(() => {
    try {
      if (activeSleepStart) {
        localStorage.setItem(STORAGE_SLEEP_KEY, activeSleepStart);
      } else {
        localStorage.removeItem(STORAGE_SLEEP_KEY);
      }
    } catch {}
  }, [activeSleepStart]);

  // Sync Dark Mode to DOM and localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(isDarkMode));
    } catch {}
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Save event (Create or Update)
  const handleSaveEvent = (eventData: Omit<BabyEvent, 'id'>, existingId?: string) => {
    if (existingId) {
      setEvents((prev) =>
        prev.map((e) => (e.id === existingId ? { ...eventData, id: existingId } : e))
      );
    } else {
      const newEvent: BabyEvent = {
        ...eventData,
        id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      };
      setEvents((prev) => [newEvent, ...prev]);
    }
    setEditingEvent(null);
  };

  // Delete event
  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  // Edit event
  const handleEditEvent = (event: BabyEvent) => {
    setEditingEvent(event);
    setLogModalType(event.type);
    setIsLogModalOpen(true);
  };

  // Open Log Modal for specific type
  const handleOpenLogModal = (type: EventType = 'milk') => {
    setEditingEvent(null);
    setLogModalType(type);
    setIsLogModalOpen(true);
  };

  // Active Sleep Start
  const handleStartActiveSleep = (startTimeISO: string) => {
    setActiveSleepStart(startTimeISO);
  };

  // Active Sleep Wake Up
  const handleWakeUp = (startTimeHHMM: string, wakeTimeHHMM: string, notes?: string) => {
    const [startH, startM] = startTimeHHMM.split(':').map(Number);
    const [endH, endM] = wakeTimeHHMM.split(':').map(Number);
    let duration = (endH * 60 + endM) - (startH * 60 + startM);
    if (duration < 0) duration += 24 * 60;
    if (duration <= 0) duration = 5;

    const newEvent: BabyEvent = {
      id: `ev-${Date.now()}`,
      date: selectedDate,
      timestamp: `${selectedDate}T${wakeTimeHHMM}:00`,
      type: 'sleep',
      sleep: {
        startTime: startTimeHHMM,
        endTime: wakeTimeHHMM,
        durationMinutes: duration,
      },
      notes,
    };
    setEvents((prev) => [newEvent, ...prev]);
    setActiveSleepStart(null);
  };

  // Reset to seed demo data
  const handleResetSeedData = () => {
    if (window.confirm('Reset all baby logs to realistic 7-day demo data?')) {
      const seeds = generateSeedEvents(todayStr);
      setEvents(seeds);
      setSelectedDate(todayStr);
      setActiveSleepStart(null);
    }
  };

  // Calculate daily summary for current selected date
  const summary = calculateDailySummary(events, selectedDate);

  return (
    <div className="min-h-screen bg-amber-50/40 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col transition-colors pb-24 md:pb-12">
      {/* Top App Header with Baby Profile, Date Nav & 11:59 PM trigger */}
      <Header
        profile={profile}
        onUpdateProfile={setProfile}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        onOpenReport={() => setIsReportModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 sm:py-6 space-y-5">
        {/* Active Sleep Banner if baby is currently sleeping */}
        {activeSleepStart && (
          <ActiveSleepBanner
            sleepStartTime={activeSleepStart}
            onWakeUp={handleWakeUp}
            onCancel={() => setActiveSleepStart(null)}
          />
        )}

        {/* Quick Log Action Bar (Large 4-button mobile reach zone) */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <button
            onClick={() => handleOpenLogModal('milk')}
            className="p-3 sm:p-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 shadow-sm transition-all"
            title="Log Milk Drank (in Oz/ml, checkmark if burped)"
          >
            <Milk className="w-5 h-5" />
            <span className="text-xs sm:text-sm font-bold tracking-tight">+ Milk</span>
          </button>

          <button
            onClick={() => handleOpenLogModal('sleep')}
            className="p-3 sm:p-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 shadow-sm transition-all"
            title="Log Time Slept and Woke Up"
          >
            <Moon className="w-5 h-5" />
            <span className="text-xs sm:text-sm font-bold tracking-tight">+ Sleep</span>
          </button>

          <button
            onClick={() => handleOpenLogModal('diaper')}
            className="p-3 sm:p-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-95 text-white flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 shadow-sm transition-all"
            title="Log Diaper Change (checkmark if pooped)"
          >
            <span className="text-lg leading-none">🧷</span>
            <span className="text-xs sm:text-sm font-bold tracking-tight">+ Diaper</span>
          </button>

          <button
            onClick={() => handleOpenLogModal('bath')}
            className="p-3 sm:p-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 shadow-sm transition-all"
            title="Log Time Took a Bath"
          >
            <span className="text-lg leading-none">🛁</span>
            <span className="text-xs sm:text-sm font-bold tracking-tight">+ Bath</span>
          </button>
        </div>

        {/* Desktop View Navigation Tabs */}
        <div className="hidden md:flex items-center justify-between border-b border-amber-200/60 dark:border-stone-800 pb-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('today')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'today'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:bg-amber-100/60 dark:hover:bg-stone-800'
              }`}
            >
              Today's 24h Log
            </button>
            <button
              onClick={() => setActiveTab('timeline')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'timeline'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:bg-amber-100/60 dark:hover:bg-stone-800'
              }`}
            >
              24-Hour Timeline Bar
            </button>
            <button
              onClick={() => setActiveTab('weekly')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'weekly'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-300 hover:bg-amber-100/60 dark:hover:bg-stone-800'
              }`}
            >
              7-Day Weekly Trends
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl border border-amber-300 dark:border-stone-700 text-amber-900 dark:text-amber-200 bg-amber-100/60 dark:bg-stone-800 text-xs font-semibold hover:bg-amber-200 transition-colors flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-amber-600" />
              11:59 PM End-of-Day PDF/Image
            </button>
          </div>
        </div>

        {/* TAB CONTENT */}

        {/* 1. TODAY'S OVERVIEW TAB */}
        {activeTab === 'today' && (
          <div className="space-y-5">
            {/* 4 Category Summary KPI Cards */}
            <DailySummaryCards
              summary={summary}
              isSleepingNow={!!activeSleepStart}
              onOpenLogModal={handleOpenLogModal}
            />

            {/* End of Day 11:59 PM Prompt Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-100 via-amber-50 to-orange-50 dark:from-stone-900 dark:via-stone-900 dark:to-stone-800 border border-amber-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm sm:text-base text-stone-900 dark:text-stone-100">
                    End-of-Day 11:59 PM Report Ready
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                    Download the complete 24-hour log as an Image (PNG) or PDF at 11:59 PM for records or pediatrician sharing.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-100 text-white dark:text-stone-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all self-start sm:self-auto cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Report Card
              </button>
            </div>

            {/* 24-Hour Timeline & Activity Feed */}
            <Timeline24h
              events={events}
              selectedDate={selectedDate}
              onEditEvent={handleEditEvent}
              onDeleteEvent={handleDeleteEvent}
              onOpenQuickLog={handleOpenLogModal}
            />
          </div>
        )}

        {/* 2. TIMELINE TAB (Mobile/Dedicated) */}
        {activeTab === 'timeline' && (
          <div className="space-y-4">
            <Timeline24h
              events={events}
              selectedDate={selectedDate}
              onEditEvent={handleEditEvent}
              onDeleteEvent={handleDeleteEvent}
              onOpenQuickLog={handleOpenLogModal}
            />
          </div>
        )}

        {/* 3. WEEKLY TRENDS TAB */}
        {activeTab === 'weekly' && (
          <div className="space-y-5">
            <WeeklyTrendsView
              events={events}
              selectedDate={selectedDate}
              profile={profile}
              onSelectDate={(newDate) => {
                setSelectedDate(newDate);
                setActiveTab('today');
              }}
            />
          </div>
        )}

        {/* 4. REPORT TAB (Mobile Shortcut) */}
        {activeTab === 'report' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-3">
              <span className="text-3xl block">🌙</span>
              <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
                11:59 PM End-of-Day Report
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                Generate and download your baby's complete 24-hour log as an image or PDF.
              </p>
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-md"
              >
                Open & Download Report
              </button>
            </div>
          </div>
        )}

        {/* Data Persistence & Demo Controls Footer */}
        <div className="pt-6 pb-2 border-t border-amber-200/50 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
          <div className="flex items-center gap-2">
            <span>💾 Persistent local storage active</span>
            <span>·</span>
            <span>{events.length} total events saved</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleResetSeedData}
              className="text-xs text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1"
              title="Reset to 7-day realistic demo logs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </main>

      {/* Quick Log Modal / Drawer */}
      <QuickLogModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        selectedDate={selectedDate}
        initialType={logModalType}
        editingEvent={editingEvent}
        onSaveEvent={handleSaveEvent}
        onStartActiveSleep={handleStartActiveSleep}
      />

      {/* 11:59 PM End-of-Day Report Modal */}
      <DailyReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        selectedDate={selectedDate}
        profile={profile}
        summary={summary}
        events={events}
      />

      {/* Fixed Bottom Tab Navigation (Mobile viewport) */}
      <div className="md:hidden">
        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onOpenQuickLog={() => handleOpenLogModal('milk')}
        />
      </div>
    </div>
  );
}
