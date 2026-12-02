import React, { useEffect, useState } from 'react';
import { Moon, SunMedium, Clock } from 'lucide-react';
import { formatMinutes } from '../utils/babyData';

interface ActiveSleepBannerProps {
  sleepStartTime: string; // ISO string
  onWakeUp: (startTime: string, wakeTime: string, notes?: string) => void;
  onCancel: () => void;
}

export const ActiveSleepBanner: React.FC<ActiveSleepBannerProps> = ({
  sleepStartTime,
  onWakeUp,
  onCancel,
}) => {
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  useEffect(() => {
    const updateElapsed = () => {
      const start = new Date(sleepStartTime).getTime();
      const now = Date.now();
      const diff = Math.max(0, Math.floor((now - start) / (1000 * 60)));
      setElapsedMinutes(diff);
    };

    updateElapsed();
    const timer = setInterval(updateElapsed, 10000); // every 10s
    return () => clearInterval(timer);
  }, [sleepStartTime]);

  const handleWakeUpClick = () => {
    const now = new Date();
    const wakeTimeHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const startD = new Date(sleepStartTime);
    const startHHMM = `${String(startD.getHours()).padStart(2, '0')}:${String(
      startD.getMinutes()
    ).padStart(2, '0')}`;
    onWakeUp(startHHMM, wakeTimeHHMM, 'Live timer recorded');
  };

  return (
    <div className="rounded-2xl p-4 bg-indigo-950 text-indigo-50 border border-indigo-800 shadow-md flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className="w-10 h-10 rounded-xl bg-indigo-800/80 flex items-center justify-center shrink-0">
          <Moon className="w-5 h-5 text-indigo-300" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-white">Baby is Sleeping Now</span>
            <span className="text-[11px] bg-indigo-800 text-indigo-200 px-2 py-0.5 rounded-full font-medium">
              In progress
            </span>
          </div>
          <p className="text-xs text-indigo-200/90 flex items-center gap-1.5 mt-0.5">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            Asleep for <strong className="text-white font-bold">{formatMinutes(elapsedMinutes)}</strong>
            <span className="text-indigo-400">· Started at {new Date(sleepStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <button
          onClick={onCancel}
          className="px-3 py-2 text-xs font-medium text-indigo-300 hover:text-white hover:bg-indigo-900 rounded-xl transition-colors"
        >
          Dismiss
        </button>
        <button
          onClick={handleWakeUpClick}
          className="flex-1 sm:flex-none px-4 py-2 min-h-[44px] bg-indigo-500 hover:bg-indigo-400 active:scale-95 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"
        >
          <SunMedium className="w-4 h-4 text-amber-200" />
          Baby Woke Up!
        </button>
      </div>
    </div>
  );
};
