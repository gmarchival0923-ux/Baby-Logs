import React, { useState } from 'react';
import { BabyEvent, EventType } from '../types/baby';
import { format12Hour, formatMinutes } from '../utils/babyData';
import {
  Milk,
  Moon,
  Sparkles,
  Check,
  Trash2,
  Edit2,
  Clock,
  Filter,
  PlusCircle,
} from 'lucide-react';

interface Timeline24hProps {
  events: BabyEvent[];
  selectedDate: string;
  onEditEvent: (event: BabyEvent) => void;
  onDeleteEvent: (id: string) => void;
  onOpenQuickLog: (type?: EventType) => void;
}

export const Timeline24h: React.FC<Timeline24hProps> = ({
  events,
  selectedDate,
  onEditEvent,
  onDeleteEvent,
  onOpenQuickLog,
}) => {
  const [filterType, setFilterType] = useState<EventType | 'all'>('all');

  // Filter and sort events for selectedDate chronologically
  const dayEvents = events
    .filter((e) => e.date === selectedDate)
    .filter((e) => (filterType === 'all' ? true : e.type === filterType))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Function to calculate position percentage in 24-hour day (0 to 100%)
  const getTimePercent = (timeStr: string): number => {
    let hours = 0;
    let mins = 0;
    if (timeStr.includes('T')) {
      const d = new Date(timeStr);
      hours = d.getHours();
      mins = d.getMinutes();
    } else {
      const [h, m] = timeStr.split(':').map(Number);
      hours = isNaN(h) ? 0 : h;
      mins = isNaN(m) ? 0 : m;
    }
    return Math.min(100, Math.max(0, ((hours * 60 + mins) / 1440) * 100));
  };

  const allDayEvents = events.filter((e) => e.date === selectedDate);

  return (
    <div className="space-y-4">
      {/* 24-Hour Visual Overview Strip */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            24-Hour Day Map
          </h3>
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            12:00 AM &mdash; 11:59 PM
          </span>
        </div>

        {/* The 24-Hour Visual Bar */}
        <div className="relative w-full h-8 bg-stone-100 dark:bg-stone-800 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700">
          {/* Day / Night background indicators */}
          <div className="absolute inset-0 flex">
            <div className="w-[25%] bg-indigo-950/20 dark:bg-indigo-950/60" title="Night 12am-6am" />
            <div className="w-[50%] bg-amber-100/30 dark:bg-amber-950/20" title="Daytime 6am-6pm" />
            <div className="w-[25%] bg-indigo-950/20 dark:bg-indigo-950/60" title="Evening 6pm-12am" />
          </div>

          {/* Sleep blocks on timeline */}
          {allDayEvents
            .filter((e) => e.type === 'sleep' && e.sleep)
            .map((e) => {
              const startPct = getTimePercent(e.sleep!.startTime);
              const durationPct = Math.min(100 - startPct, (e.sleep!.durationMinutes / 1440) * 100);
              return (
                <div
                  key={`bar-sleep-${e.id}`}
                  style={{ left: `${startPct}%`, width: `${Math.max(2, durationPct)}%` }}
                  className="absolute top-1 bottom-1 bg-indigo-500/80 rounded-sm z-10"
                  title={`Sleep: ${e.sleep!.startTime} - ${e.sleep!.endTime} (${formatMinutes(
                    e.sleep!.durationMinutes
                  )})`}
                />
              );
            })}

          {/* Event point markers */}
          {allDayEvents
            .filter((e) => e.type !== 'sleep')
            .map((e) => {
              const posPct = getTimePercent(e.timestamp);
              let color = 'bg-amber-500';
              if (e.type === 'diaper') {
                color = e.diaper?.pooped ? 'bg-amber-800' : 'bg-teal-500';
              } else if (e.type === 'bath') {
                color = 'bg-sky-500';
              }
              return (
                <div
                  key={`bar-dot-${e.id}`}
                  style={{ left: `${posPct}%` }}
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full ${color} ring-1 ring-white dark:ring-stone-900 z-20`}
                  title={`${e.type.toUpperCase()} at ${format12Hour(e.timestamp)}`}
                />
              );
            })}
        </div>

        {/* Timeline Axis Labels */}
        <div className="flex justify-between text-[10px] text-stone-400 dark:text-stone-500 mt-1 px-1 font-mono">
          <span>12 AM</span>
          <span>4 AM</span>
          <span>8 AM</span>
          <span>12 PM</span>
          <span>4 PM</span>
          <span>8 PM</span>
          <span>11:59 PM</span>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Milk Feed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-2 rounded bg-indigo-500" /> Sleep Nap
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Wet Diaper
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-800" /> Pooped Diaper
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Bath
          </span>
        </div>
      </div>

      {/* Filter Tabs & Count */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              filterType === 'all'
                ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900 shadow-2xs'
                : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
            }`}
          >
            All Logs ({allDayEvents.length})
          </button>
          <button
            onClick={() => setFilterType('milk')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              filterType === 'milk'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
            }`}
          >
            🍼 Milk
          </button>
          <button
            onClick={() => setFilterType('sleep')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              filterType === 'sleep'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
            }`}
          >
            😴 Sleep
          </button>
          <button
            onClick={() => setFilterType('diaper')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              filterType === 'diaper'
                ? 'bg-teal-600 text-white shadow-2xs'
                : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
            }`}
          >
            🧷 Diaper
          </button>
          <button
            onClick={() => setFilterType('bath')}
            className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              filterType === 'bath'
                ? 'bg-sky-600 text-white shadow-2xs'
                : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
            }`}
          >
            🛁 Bath
          </button>
        </div>

        <button
          onClick={() => onOpenQuickLog(filterType !== 'all' ? filterType : 'milk')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-950/70 rounded-xl hover:bg-amber-200 transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Log</span>
        </button>
      </div>

      {/* Chronological Event Feed */}
      {dayEvents.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-stone-900 border border-dashed border-stone-300 dark:border-stone-800">
          <p className="text-sm font-medium text-stone-600 dark:text-stone-400 mb-2">
            No events logged for {selectedDate} {filterType !== 'all' ? `under ${filterType}` : ''}.
          </p>
          <button
            onClick={() => onOpenQuickLog()}
            className="px-4 py-2 min-h-[44px] rounded-xl bg-amber-600 text-white font-semibold text-xs shadow-xs hover:bg-amber-700 active:scale-95 transition-all"
          >
            + Log Baby Event Now
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {dayEvents.map((event) => (
            <div
              key={event.id}
              className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-300 dark:hover:border-stone-700 transition-all flex items-start justify-between gap-3 group shadow-2xs"
            >
              {/* Left Slot: Icon & Details */}
              <div className="flex items-start gap-3">
                {/* Event Category Icon */}
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-base shadow-2xs ${
                    event.type === 'milk'
                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                      : event.type === 'sleep'
                      ? 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-300'
                      : event.type === 'diaper'
                      ? event.diaper?.pooped
                        ? 'bg-amber-200/80 dark:bg-amber-950/90 text-amber-900'
                        : 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                      : 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300'
                  }`}
                >
                  {event.type === 'milk' && <Milk className="w-5 h-5 text-amber-700 dark:text-amber-400" />}
                  {event.type === 'sleep' && <Moon className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />}
                  {event.type === 'diaper' && <span>{event.diaper?.pooped ? '💩' : '🧷'}</span>}
                  {event.type === 'bath' && <span>🛁</span>}
                </div>

                {/* Event Details */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                      {event.type === 'sleep' && event.sleep
                        ? `${format12Hour(event.sleep.startTime)} - ${format12Hour(event.sleep.endTime)}`
                        : format12Hour(event.timestamp)}
                    </span>

                    {/* Specific category tags */}
                    {event.type === 'milk' && event.milk && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                        {event.milk.amountOz} Oz ({event.milk.amountMl} ml)
                      </span>
                    )}

                    {event.type === 'sleep' && event.sleep && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        Duration: {formatMinutes(event.sleep.durationMinutes)}
                      </span>
                    )}

                    {event.type === 'diaper' && event.diaper && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 dark:text-teal-300">
                        {event.diaper.wet && event.diaper.pooped
                          ? 'Wet + Poop Diaper'
                          : event.diaper.pooped
                          ? 'Dirty / Poop Diaper'
                          : 'Wet Diaper'}
                      </span>
                    )}

                    {event.type === 'bath' && event.bath && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-800 dark:text-sky-300">
                        Bath ({event.bath.durationMinutes || 15} min)
                      </span>
                    )}
                  </div>

                  {/* Secondary info / burp check / pooped check / notes */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-stone-500 dark:text-stone-400">
                    {/* Burped indicator for milk */}
                    {event.type === 'milk' && event.milk && (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          event.milk.burped
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-stone-400'
                        }`}
                      >
                        {event.milk.burped ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Burped after feed
                          </>
                        ) : (
                          'Did not burp'
                        )}
                      </span>
                    )}

                    {/* Pooped indicator for diaper */}
                    {event.type === 'diaper' && event.diaper && (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          event.diaper.pooped
                            ? 'text-amber-800 dark:text-amber-400'
                            : 'text-stone-400'
                        }`}
                      >
                        {event.diaper.pooped ? '💩 Pooped' : 'No poop'}
                      </span>
                    )}

                    {/* Feed Type */}
                    {event.milk?.feedType && (
                      <>
                        <span className="text-stone-300 dark:text-stone-700">·</span>
                        <span className="capitalize">
                          {event.milk.feedType.replace('-', ' ')}
                        </span>
                      </>
                    )}

                    {/* Notes if any */}
                    {event.notes && (
                      <>
                        <span className="text-stone-300 dark:text-stone-700">·</span>
                        <span className="italic text-stone-600 dark:text-stone-300">"{event.notes}"</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Slot: Edit & Delete buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onEditEvent(event)}
                  className="p-2 min-w-[36px] min-h-[36px] rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  aria-label="Edit event"
                  title="Edit entry"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteEvent(event.id)}
                  className="p-2 min-w-[36px] min-h-[36px] rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  aria-label="Delete event"
                  title="Delete entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
