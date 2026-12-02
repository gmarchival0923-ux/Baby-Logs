import React, { useState } from 'react';
import { BabyProfile } from '../types/baby';
import { Calendar, Moon, Sun, FileText, ChevronLeft, ChevronRight, Baby, Sparkles } from 'lucide-react';
import { getTodayDateString } from '../utils/babyData';

interface HeaderProps {
  profile: BabyProfile;
  onUpdateProfile: (profile: BabyProfile) => void;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenReport: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  onUpdateProfile,
  selectedDate,
  onSelectDate,
  isDarkMode,
  onToggleDarkMode,
  onOpenReport,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(profile.name);
  const todayStr = getTodayDateString();
  const isToday = selectedDate === todayStr;

  const handlePrevDay = () => {
    const d = new Date(`${selectedDate}T12:00:00`);
    d.setDate(d.getDate() - 1);
    onSelectDate(getTodayDateString(d));
  };

  const handleNextDay = () => {
    const d = new Date(`${selectedDate}T12:00:00`);
    d.setDate(d.getDate() + 1);
    onSelectDate(getTodayDateString(d));
  };

  const formattedDisplayDate = () => {
    const d = new Date(`${selectedDate}T12:00:00`);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <header className="sticky top-0 z-30 bg-amber-50/90 dark:bg-stone-900/90 backdrop-blur-md border-b border-amber-200/60 dark:border-stone-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 py-2.5 sm:py-3">
        {/* Top row */}
        <div className="flex items-center justify-between gap-3">
          {/* Baby Identity */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setTempName(profile.name);
                setIsEditingProfile(true);
              }}
              className="relative group p-1 -m-1 rounded-xl hover:bg-amber-100/60 dark:hover:bg-stone-800 transition-colors text-left"
              title="Edit Baby's Name"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-900/50 flex items-center justify-center text-amber-900 dark:text-amber-200 shadow-sm border border-amber-300/40 dark:border-amber-800">
                  <Baby className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="font-display font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
                      {profile.name}
                    </h1>
                    <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">✏️</span>
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    24h Routine & Care
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* End of Day Report button */}
            <button
              onClick={onOpenReport}
              className="px-3 py-1.5 min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-all"
              title="11:59 PM End-of-Day Report (Download as PDF or Image)"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden xs:inline">11:59 PM</span> Report
            </button>

            {/* Night / Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="w-10 h-10 rounded-xl border border-stone-200 dark:border-stone-700 bg-white/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors shadow-2xs"
              aria-label={isDarkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              title={isDarkMode ? 'Day mode' : 'Night mode (soft for night feedings)'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-600" />}
            </button>
          </div>
        </div>

        {/* Date Selector Strip */}
        <div className="mt-2.5 pt-2 border-t border-amber-200/40 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevDay}
              className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-amber-200/50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors"
              aria-label="Previous Day"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 px-2">
              <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="font-semibold text-sm sm:text-base text-stone-800 dark:text-stone-200">
                {formattedDisplayDate()}
              </span>
              {isToday && (
                <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-md">
                  Today
                </span>
              )}
            </div>
            <button
              onClick={handleNextDay}
              className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-amber-200/50 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors"
              aria-label="Next Day"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isToday && (
              <button
                onClick={() => onSelectDate(todayStr)}
                className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline px-2 py-1"
              >
                Jump to Today
              </button>
            )}
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && onSelectDate(e.target.value)}
              className="text-xs bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-2 py-1 text-stone-700 dark:text-stone-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
              aria-label="Pick date"
            />
          </div>
        </div>
      </div>

      {/* Edit Baby Name Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl max-w-sm w-full p-5 shadow-xl">
            <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 mb-1 flex items-center gap-2">
              <Baby className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              Baby's Profile
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mb-4">
              Customize the name that appears on daily reports and logs.
            </p>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
              Baby's Name
            </label>
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="e.g. Baby Liam"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (tempName.trim()) {
                    onUpdateProfile({ ...profile, name: tempName.trim() });
                  }
                  setIsEditingProfile(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
