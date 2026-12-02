import React from 'react';
import { DailySummary } from '../types/baby';
import { Milk, Moon, Sparkles, Check, Clock } from 'lucide-react';
import { format12Hour } from '../utils/babyData';

interface DailySummaryCardsProps {
  summary: DailySummary;
  isSleepingNow: boolean;
  onOpenLogModal: (type: 'milk' | 'sleep' | 'diaper' | 'bath') => void;
}

export const DailySummaryCards: React.FC<DailySummaryCardsProps> = ({
  summary,
  isSleepingNow,
  onOpenLogModal,
}) => {
  return (
    <div className="space-y-3">
      {/* 4 Category Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Milk Intake Card */}
        <button
          onClick={() => onOpenLogModal('milk')}
          className="text-left p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-amber-200/70 dark:border-stone-800 shadow-2xs hover:shadow-xs hover:border-amber-400 dark:hover:border-amber-700/60 transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
              Milk Intake
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Milk className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
              {summary.totalMilkOz}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-400">
              Oz
            </span>
            <span className="text-xs text-stone-400 dark:text-stone-500 tabular-nums">
              ({summary.totalMilkMl} ml)
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800/80">
            <span>{summary.milkCount} feeds</span>
            <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-300 font-medium">
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              {summary.burpedCount} burped ({summary.burpedPercent}%)
            </span>
          </div>
        </button>

        {/* Sleep Card */}
        <button
          onClick={() => onOpenLogModal('sleep')}
          className="text-left p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-indigo-200/60 dark:border-stone-800 shadow-2xs hover:shadow-xs hover:border-indigo-400 dark:hover:border-indigo-700/60 transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
              Total Sleep
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Moon className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1 mb-1">
            <span className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
              {summary.sleepFormatted}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800/80">
            <span>{summary.sleepCount} naps/sleeps</span>
            {isSleepingNow ? (
              <span className="text-indigo-700 dark:text-indigo-300 font-medium">
                Asleep now
              </span>
            ) : (
              <span className="text-stone-400">Awake</span>
            )}
          </div>
        </button>

        {/* Diaper Card */}
        <button
          onClick={() => onOpenLogModal('diaper')}
          className="text-left p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-teal-200/60 dark:border-stone-800 shadow-2xs hover:shadow-xs hover:border-teal-400 dark:hover:border-teal-700/60 transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Diapers
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 flex items-center justify-center group-hover:scale-105 transition-transform text-sm">
              🧷
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
              {summary.diaperCount}
            </span>
            <span className="text-xs sm:text-sm font-semibold text-stone-500 dark:text-stone-400">
              changes
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800/80">
            <span>{summary.wetDiaperCount} wet</span>
            <span className="text-amber-800 dark:text-amber-300 font-semibold">
              💩 {summary.poopedDiaperCount} pooped
            </span>
          </div>
        </button>

        {/* Bath Card */}
        <button
          onClick={() => onOpenLogModal('bath')}
          className="text-left p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-sky-200/60 dark:border-stone-800 shadow-2xs hover:shadow-xs hover:border-sky-400 dark:hover:border-sky-700/60 transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Bath Time
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 flex items-center justify-center group-hover:scale-105 transition-transform text-sm">
              🛁
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
              {summary.bathCount > 0 ? `${summary.bathCount}` : 'None'}
            </span>
            {summary.bathCount > 0 && (
              <span className="text-xs sm:text-sm font-semibold text-stone-500 dark:text-stone-400">
                taken
              </span>
            )}
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800/80">
            <span>
              {summary.bathCount > 0 ? 'Clean & fresh' : 'Not yet today'}
            </span>
            {summary.bathCount > 0 && (
              <span className="text-sky-700 dark:text-sky-300 font-medium">✓ Logged</span>
            )}
          </div>
        </button>
      </div>

      {/* Quick Status / Recent activity bar */}
      <div className="bg-amber-100/50 dark:bg-stone-900/60 border border-amber-200/60 dark:border-stone-800 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-300">
        <div className="flex items-center gap-1.5 font-medium">
          <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
          <span>Last Activities Today:</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
          {summary.lastFedTime ? (
            <span>🍼 Fed at <strong className="font-semibold text-stone-800 dark:text-stone-200">{format12Hour(summary.lastFedTime)}</strong></span>
          ) : (
            <span className="text-stone-400">🍼 No feeds yet</span>
          )}
          <span className="text-stone-300 dark:text-stone-700">·</span>
          {summary.lastDiaperTime ? (
            <span>🧷 Diaper at <strong className="font-semibold text-stone-800 dark:text-stone-200">{format12Hour(summary.lastDiaperTime)}</strong></span>
          ) : (
            <span className="text-stone-400">🧷 No diaper yet</span>
          )}
          <span className="text-stone-300 dark:text-stone-700">·</span>
          {summary.lastSleepTime ? (
            <span>😴 Slept at <strong className="font-semibold text-stone-800 dark:text-stone-200">{format12Hour(summary.lastSleepTime)}</strong></span>
          ) : (
            <span className="text-stone-400">😴 No sleep yet</span>
          )}
        </div>
      </div>
    </div>
  );
};
