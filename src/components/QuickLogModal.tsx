import React, { useState, useEffect } from 'react';
import {
  BabyEvent,
  EventType,
  MilkData,
  SleepData,
  DiaperData,
  BathData,
} from '../types/baby';
import {
  MAX_MILK_OZ,
  MAX_MILK_ML,
  getCurrentTimeHHMM,
  getTodayDateString,
  ozToMl,
  mlToOz,
  calculateDurationMinutes,
  formatMinutes,
  validateMilkAmount,
} from '../utils/babyData';
import {
  X,
  Milk,
  Moon,
  Check,
  Clock,
  Sparkles,
  AlertCircle,
  Play,
  RotateCcw,
} from 'lucide-react';

interface QuickLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  initialType?: EventType;
  editingEvent?: BabyEvent | null;
  onSaveEvent: (event: Omit<BabyEvent, 'id'>, existingId?: string) => void;
  onStartActiveSleep: (startTimeISO: string) => void;
}

export const QuickLogModal: React.FC<QuickLogModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  initialType = 'milk',
  editingEvent = null,
  onSaveEvent,
  onStartActiveSleep,
}) => {
  const [activeTab, setActiveTab] = useState<EventType>(initialType);
  const [time, setTime] = useState<string>(getCurrentTimeHHMM());
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Milk State
  const [milkUnit, setMilkUnit] = useState<'oz' | 'ml'>('oz');
  const [amountOz, setAmountOz] = useState<number>(3.5);
  const [amountMl, setAmountMl] = useState<number>(105);
  const [burped, setBurped] = useState<boolean>(true);
  const [feedType, setFeedType] = useState<'bottle-formula' | 'bottle-breastmilk' | 'nursing'>('bottle-formula');

  // Sleep State
  const [sleepStart, setSleepStart] = useState<string>('13:00');
  const [sleepEnd, setSleepEnd] = useState<string>('14:30');
  const [sleepEnvironment, setSleepEnvironment] = useState<string>('Crib');

  // Diaper State
  const [pooped, setPooped] = useState<boolean>(false);
  const [wet, setWet] = useState<boolean>(true);
  const [diaperType, setDiaperType] = useState<'wet' | 'dirty' | 'both'>('wet');

  // Bath State
  const [bathDuration, setBathDuration] = useState<number>(15);

  // Initialize or reset form when modal opens or editing changes
  useEffect(() => {
    if (editingEvent) {
      setActiveTab(editingEvent.type);
      const eventTime = editingEvent.timestamp.includes('T')
        ? editingEvent.timestamp.split('T')[1].substring(0, 5)
        : getCurrentTimeHHMM();
      setTime(eventTime);
      setNotes(editingEvent.notes || '');

      if (editingEvent.type === 'milk' && editingEvent.milk) {
        setMilkUnit(editingEvent.milk.unit);
        setAmountOz(editingEvent.milk.amountOz);
        setAmountMl(editingEvent.milk.amountMl);
        setBurped(editingEvent.milk.burped);
        setFeedType(editingEvent.milk.feedType || 'bottle-formula');
      } else if (editingEvent.type === 'sleep' && editingEvent.sleep) {
        setSleepStart(editingEvent.sleep.startTime);
        setSleepEnd(editingEvent.sleep.endTime);
      } else if (editingEvent.type === 'diaper' && editingEvent.diaper) {
        setPooped(editingEvent.diaper.pooped);
        setWet(editingEvent.diaper.wet);
        setDiaperType(editingEvent.diaper.diaperType);
      } else if (editingEvent.type === 'bath' && editingEvent.bath) {
        setBathDuration(editingEvent.bath.durationMinutes || 15);
      }
    } else {
      setActiveTab(initialType);
      setTime(getCurrentTimeHHMM());
      setNotes('');
      setErrorMessage('');
      // Default initial values
      setAmountOz(3.5);
      setAmountMl(105);
      setBurped(true);
      setPooped(false);
      setWet(true);
      setDiaperType('wet');
      // Set reasonable sleep times
      const nowH = new Date().getHours();
      const prevH = (nowH - 1 + 24) % 24;
      setSleepStart(`${String(prevH).padStart(2, '0')}:00`);
      setSleepEnd(`${String(nowH).padStart(2, '0')}:30`);
    }
  }, [editingEvent, initialType, isOpen]);

  if (!isOpen) return null;

  // Amount handlers
  const handleOzChange = (val: number) => {
    const clamped = Math.max(0.5, Math.min(MAX_MILK_OZ, Math.round(val * 10) / 10));
    setAmountOz(clamped);
    setAmountMl(ozToMl(clamped));
  };

  const handleMlChange = (val: number) => {
    const clamped = Math.max(10, Math.min(MAX_MILK_ML, Math.round(val)));
    setAmountMl(clamped);
    setAmountOz(mlToOz(clamped));
  };

  const handleTimePreset = (minutesAgo: number) => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - minutesAgo);
    setTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
  };

  const handlePoopedToggle = (checked: boolean) => {
    setPooped(checked);
    if (checked && wet) {
      setDiaperType('both');
    } else if (checked && !wet) {
      setDiaperType('dirty');
    } else if (!checked && wet) {
      setDiaperType('wet');
    } else {
      // Both unchecked, keep wet true as baseline
      setWet(true);
      setDiaperType('wet');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const timestamp = `${selectedDate}T${time}:00`;

    if (activeTab === 'milk') {
      const validation = validateMilkAmount(
        milkUnit === 'oz' ? amountOz : amountMl,
        milkUnit
      );
      if (!validation.valid) {
        setErrorMessage(validation.error || 'Invalid milk amount.');
        return;
      }

      const milkData: MilkData = {
        amountOz: milkUnit === 'oz' ? amountOz : mlToOz(amountMl),
        amountMl: milkUnit === 'ml' ? amountMl : ozToMl(amountOz),
        unit: milkUnit,
        burped, // requested checkmark box
        feedType,
      };

      onSaveEvent(
        {
          date: selectedDate,
          timestamp,
          type: 'milk',
          milk: milkData,
          notes: notes.trim() || undefined,
        },
        editingEvent?.id
      );
    } else if (activeTab === 'sleep') {
      const duration = calculateDurationMinutes(sleepStart, sleepEnd);
      if (duration <= 0) {
        setErrorMessage('Wake up time must be after sleep start time.');
        return;
      }

      const sleepData: SleepData = {
        startTime: sleepStart,
        endTime: sleepEnd,
        durationMinutes: duration,
      };

      const finalNotes = sleepEnvironment
        ? `${sleepEnvironment}${notes ? ` · ${notes.trim()}` : ''}`
        : notes.trim() || undefined;

      onSaveEvent(
        {
          date: selectedDate,
          timestamp: `${selectedDate}T${sleepEnd}:00`,
          type: 'sleep',
          sleep: sleepData,
          notes: finalNotes,
        },
        editingEvent?.id
      );
    } else if (activeTab === 'diaper') {
      const diaperData: DiaperData = {
        pooped, // requested checkmark box
        wet,
        diaperType,
        notes: notes.trim() || undefined,
      };

      onSaveEvent(
        {
          date: selectedDate,
          timestamp,
          type: 'diaper',
          diaper: diaperData,
          notes: notes.trim() || undefined,
        },
        editingEvent?.id
      );
    } else if (activeTab === 'bath') {
      const bathData: BathData = {
        time,
        durationMinutes: bathDuration,
        bathNotes: notes.trim() || undefined,
      };

      onSaveEvent(
        {
          date: selectedDate,
          timestamp,
          type: 'bath',
          bath: bathData,
          notes: notes.trim() || undefined,
        },
        editingEvent?.id
      );
    }

    onClose();
  };

  const calculatedSleepDuration = calculateDurationMinutes(sleepStart, sleepEnd);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom duration-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-lg sm:text-xl text-stone-900 dark:text-stone-100">
              {editingEvent ? 'Edit Log Entry' : 'Quick Log Baby Care'}
            </h2>
            <span className="text-xs text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 px-2 py-0.5 rounded-full font-medium">
              {selectedDate}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="p-2 sm:px-5 bg-stone-50 dark:bg-stone-900/60 border-b border-stone-100 dark:border-stone-800">
          <div className="grid grid-cols-4 gap-1 p-1 bg-stone-200/60 dark:bg-stone-800 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab('milk');
                setErrorMessage('');
              }}
              className={`py-2 px-1 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'milk'
                  ? 'bg-white dark:bg-stone-700 text-amber-700 dark:text-amber-300 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <Milk className="w-4 h-4" />
              <span>Milk</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('sleep');
                setErrorMessage('');
              }}
              className={`py-2 px-1 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'sleep'
                  ? 'bg-white dark:bg-stone-700 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Sleep</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('diaper');
                setErrorMessage('');
              }}
              className={`py-2 px-1 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'diaper'
                  ? 'bg-white dark:bg-stone-700 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <span className="text-sm">🧷</span>
              <span>Diaper</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('bath');
                setErrorMessage('');
              }}
              className={`py-2 px-1 text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'bath'
                  ? 'bg-white dark:bg-stone-700 text-sky-700 dark:text-sky-300 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <span className="text-sm">🛁</span>
              <span>Bath</span>
            </button>
          </div>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Time Picker Bar (Used for Milk, Diaper, Bath) */}
          {activeTab !== 'sleep' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-stone-500" />
                  Time of Event
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleTimePreset(0)}
                    className="text-[11px] font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-stone-800 px-2 py-0.5 rounded"
                  >
                    Just now
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTimePreset(15)}
                    className="text-[11px] text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 px-1.5 py-0.5 rounded"
                  >
                    -15m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTimePreset(30)}
                    className="text-[11px] text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 px-1.5 py-0.5 rounded"
                  >
                    -30m
                  </button>
                </div>
              </div>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full text-base font-semibold px-3 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          )}

          {/* TAB 1: MILK FORM */}
          {activeTab === 'milk' && (
            <div className="space-y-4">
              {/* Unit Toggle & Amount */}
              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-stone-800/60 border border-amber-200/60 dark:border-stone-700">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                    How Much He Drank (Max 5 Oz / 160 ml)
                  </span>

                  {/* Unit Switch */}
                  <div className="flex items-center bg-stone-200/80 dark:bg-stone-700 rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setMilkUnit('oz')}
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                        milkUnit === 'oz'
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      Oz.
                    </button>
                    <button
                      type="button"
                      onClick={() => setMilkUnit('ml')}
                      className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                        milkUnit === 'ml'
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      ml
                    </button>
                  </div>
                </div>

                {/* Big Stepper & Direct Display */}
                <div className="flex items-center justify-between gap-3 my-2">
                  <button
                    type="button"
                    onClick={() =>
                      milkUnit === 'oz'
                        ? handleOzChange(amountOz - 0.5)
                        : handleMlChange(amountMl - 10)
                    }
                    className="w-12 h-12 rounded-xl bg-white dark:bg-stone-700 border border-amber-300 dark:border-stone-600 text-stone-800 dark:text-stone-100 font-bold text-xl flex items-center justify-center hover:bg-amber-100 active:scale-95 transition-all shadow-xs"
                    aria-label="Decrease milk amount"
                  >
                    -
                  </button>

                  <div className="text-center flex-1">
                    <div className="flex items-baseline justify-center gap-1.5">
                      <span className="text-4xl font-extrabold font-display text-amber-900 dark:text-amber-200 tabular-nums">
                        {milkUnit === 'oz' ? amountOz : amountMl}
                      </span>
                      <span className="text-base font-bold text-amber-700 dark:text-amber-400">
                        {milkUnit === 'oz' ? 'Oz.' : 'ml'}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                      {milkUnit === 'oz'
                        ? `≈ ${amountMl} ml`
                        : `≈ ${amountOz} Oz.`}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      milkUnit === 'oz'
                        ? handleOzChange(amountOz + 0.5)
                        : handleMlChange(amountMl + 10)
                    }
                    className="w-12 h-12 rounded-xl bg-white dark:bg-stone-700 border border-amber-300 dark:border-stone-600 text-stone-800 dark:text-stone-100 font-bold text-xl flex items-center justify-center hover:bg-amber-100 active:scale-95 transition-all shadow-xs"
                    aria-label="Increase milk amount"
                  >
                    +
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="mt-3 pt-3 border-t border-amber-200/50 dark:border-stone-700">
                  <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 block mb-1.5">
                    Quick Presets:
                  </span>
                  {milkUnit === 'oz' ? (
                    <div className="flex flex-wrap gap-1.5">
                      {[1.0, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleOzChange(val)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all ${
                            amountOz === val
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-600 hover:border-amber-400'
                          }`}
                        >
                          {val} oz{val === 5.0 ? ' (Max)' : ''}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {[30, 60, 90, 105, 120, 135, 150, 160].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleMlChange(val)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all ${
                            amountMl === val
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-600 hover:border-amber-400'
                          }`}
                        >
                          {val} ml{val === 160 ? ' (Max)' : ''}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* CRITICAL USER REQUIREMENT: Checkmark box if burped */}
              <label
                className={`flex items-start gap-3.5 p-3.5 rounded-2xl border cursor-pointer select-none transition-all ${
                  burped
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                    : 'bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-700'
                }`}
              >
                <div className="pt-0.5">
                  <input
                    type="checkbox"
                    checked={burped}
                    onChange={(e) => setBurped(e.target.checked)}
                    className="w-5 h-5 rounded-md text-emerald-600 focus:ring-emerald-500 border-stone-300 dark:border-stone-600 cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 font-semibold text-sm text-stone-900 dark:text-stone-100">
                    <span>Burped after drinking</span>
                    {burped && (
                      <span className="text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                        ✓ Burped
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Checkmark this box if the baby burped properly to track digestion.
                  </p>
                </div>
              </label>

              {/* Feed Type selection */}
              <div>
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1.5">
                  Feeding Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedType('bottle-formula')}
                    className={`p-2 text-xs font-medium rounded-xl border text-center transition-all ${
                      feedType === 'bottle-formula'
                        ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border-amber-400'
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    Formula Bottle
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedType('bottle-breastmilk')}
                    className={`p-2 text-xs font-medium rounded-xl border text-center transition-all ${
                      feedType === 'bottle-breastmilk'
                        ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border-amber-400'
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    Breastmilk Bottle
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedType('nursing')}
                    className={`p-2 text-xs font-medium rounded-xl border text-center transition-all ${
                      feedType === 'nursing'
                        ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border-amber-400'
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    Nursing
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SLEEP FORM */}
          {activeTab === 'sleep' && (
            <div className="space-y-4">
              {/* Live sleep timer option for right now */}
              {!editingEvent && (
                <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-xs sm:text-sm text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                      <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Baby is falling asleep right now?
                    </h4>
                    <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 mt-0.5">
                      Start the live sleep timer. Tap "Baby Woke Up" when he wakes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onStartActiveSleep(new Date().toISOString());
                      onClose();
                    }}
                    className="px-3.5 py-2 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 shadow-xs transition-all"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Sleep Now
                  </button>
                </div>
              )}

              {/* Manual Sleep Time & Wake Up Time Entry */}
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block">
                  Sleep & Wake Up Times
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-stone-600 dark:text-stone-400 block mb-1">
                      Time Slept (Fell Asleep)
                    </label>
                    <input
                      type="time"
                      value={sleepStart}
                      onChange={(e) => setSleepStart(e.target.value)}
                      required
                      className="w-full text-base font-semibold px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-stone-600 dark:text-stone-400 block mb-1">
                      Time Woke Up
                    </label>
                    <input
                      type="time"
                      value={sleepEnd}
                      onChange={(e) => setSleepEnd(e.target.value)}
                      required
                      className="w-full text-base font-semibold px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Duration Calculation Preview */}
                <div className="p-2.5 rounded-xl bg-white dark:bg-stone-700/80 border border-stone-200 dark:border-stone-600 flex items-center justify-between">
                  <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                    Calculated Sleep Duration:
                  </span>
                  <span className="text-sm font-bold font-display text-indigo-700 dark:text-indigo-300 tabular-nums">
                    {formatMinutes(calculatedSleepDuration)}
                  </span>
                </div>

                {/* Sleep Environment */}
                <div>
                  <label className="text-xs font-medium text-stone-600 dark:text-stone-400 block mb-1.5">
                    Sleep Environment
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Crib', 'Bassinet', 'Contact Nap', 'Stroller / Car'].map((env) => (
                      <button
                        key={env}
                        type="button"
                        onClick={() => setSleepEnvironment(env)}
                        className={`px-3 py-1 text-xs font-medium rounded-lg border transition-all ${
                          sleepEnvironment === env
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-200 border-stone-200 dark:border-stone-600'
                        }`}
                      >
                        {env}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DIAPER FORM */}
          {activeTab === 'diaper' && (
            <div className="space-y-4">
              {/* CRITICAL USER REQUIREMENT: Checkmark box if pooped */}
              <label
                className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer select-none transition-all ${
                  pooped
                    ? 'bg-amber-100/70 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 shadow-2xs'
                    : 'bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-700'
                }`}
              >
                <div className="pt-0.5">
                  <input
                    type="checkbox"
                    checked={pooped}
                    onChange={(e) => handlePoopedToggle(e.target.checked)}
                    className="w-5 h-5 rounded-md text-amber-600 focus:ring-amber-500 border-stone-300 dark:border-stone-600 cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-sm text-stone-900 dark:text-stone-100">
                    <span className="text-base">💩</span>
                    <span>Pooped (Dirty Diaper)</span>
                    {pooped && (
                      <span className="text-amber-800 dark:text-amber-300 text-xs font-bold bg-amber-200 dark:bg-amber-900/60 px-2 py-0.5 rounded-md">
                        ✓ Poop Logged
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                    Checkmark this box if he pooped to track bowel movements for pediatrician.
                  </p>
                </div>
              </label>

              {/* Diaper Type details */}
              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
                <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-2">
                  Diaper Condition
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setWet(true);
                      setPooped(false);
                      setDiaperType('wet');
                    }}
                    className={`p-2.5 text-xs font-semibold rounded-xl border text-center transition-all ${
                      diaperType === 'wet' && !pooped
                        ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                        : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-600'
                    }`}
                  >
                    💧 Wet Only
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWet(false);
                      setPooped(true);
                      setDiaperType('dirty');
                    }}
                    className={`p-2.5 text-xs font-semibold rounded-xl border text-center transition-all ${
                      diaperType === 'dirty' && pooped && !wet
                        ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                        : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-600'
                    }`}
                  >
                    💩 Dirty / Poop
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWet(true);
                      setPooped(true);
                      setDiaperType('both');
                    }}
                    className={`p-2.5 text-xs font-semibold rounded-xl border text-center transition-all ${
                      wet && pooped
                        ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                        : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-600'
                    }`}
                  >
                    💧+💩 Both
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BATH FORM */}
          {activeTab === 'bath' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 dark:bg-stone-800/60 border border-sky-200 dark:border-stone-700 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🛁</span>
                  <div>
                    <h4 className="font-semibold text-sm text-stone-900 dark:text-stone-100">
                      Baby Bath Time Log
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      Record when he took his bath today.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-stone-600 dark:text-stone-400 block mb-1">
                    Bath Duration (approximate)
                  </label>
                  <div className="flex gap-2">
                    {[10, 15, 20, 25].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setBathDuration(mins)}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                          bathDuration === mins
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-600'
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notes field for all events */}
          <div>
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
              Optional Notes / Pediatric Observations
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                activeTab === 'milk'
                  ? 'e.g. drank slowly, happy baby'
                  : activeTab === 'sleep'
                  ? 'e.g. slept soundly, white noise on'
                  : activeTab === 'diaper'
                  ? 'e.g. diaper rash cream applied'
                  : 'e.g. warm lavender water, relaxed'
              }
              className="w-full text-xs px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Sticky Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 min-h-[48px] rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white font-bold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-5 h-5" />
              {editingEvent ? 'Update Log Entry' : 'Save to 24h Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
