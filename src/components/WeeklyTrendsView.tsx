import React from 'react';
import { BabyEvent, BabyProfile } from '../types/baby';
import { calculateWeeklySummary, format12Hour } from '../utils/babyData';
import { jsPDF } from 'jspdf';
import {
  TrendingUp,
  Milk,
  Moon,
  Sparkles,
  Download,
  Calendar,
  Check,
  ChevronRight,
  FileText,
} from 'lucide-react';

interface WeeklyTrendsViewProps {
  events: BabyEvent[];
  selectedDate: string;
  profile: BabyProfile;
  onSelectDate: (date: string) => void;
}

export const WeeklyTrendsView: React.FC<WeeklyTrendsViewProps> = ({
  events,
  selectedDate,
  profile,
  onSelectDate,
}) => {
  const weekly = calculateWeeklySummary(events, selectedDate);

  // Maximum values for chart height calculations
  const maxMilkOz = Math.max(30, ...weekly.days.map((d) => d.milkOz));
  const maxSleepHours = Math.max(18, ...weekly.days.map((d) => d.sleepHours));
  const maxDiapers = Math.max(10, ...weekly.days.map((d) => d.diaperCount));

  /**
   * Export Weekly Report as PDF
   */
  const handleExportWeeklyPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();

      // Banner
      doc.setFillColor(245, 158, 11);
      doc.rect(0, 0, pageWidth, 8, 'F');

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(28, 25, 23);
      doc.text(`${profile.name}'s 7-Day Weekly Summary`, 40, 45);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(120, 113, 108);
      doc.text(
        `Week Period: ${weekly.startDate} to ${weekly.endDate}  |  End of Week Report`,
        40,
        62
      );

      // Divider
      doc.setDrawColor(220, 220, 220);
      doc.line(40, 75, pageWidth - 40, 75);

      // KPI boxes
      const boxWidth = (pageWidth - 80 - 30) / 4;
      const boxHeight = 55;
      const boxY = 88;

      const kpis = [
        { title: '7-DAY MILK', val: `${weekly.totalMilkOz} Oz`, sub: `Avg: ${weekly.avgMilkOz} Oz/day` },
        { title: '7-DAY SLEEP', val: `${weekly.totalSleepHours} hrs`, sub: `Avg: ${weekly.avgSleepHours} hrs/day` },
        { title: '7-DAY DIAPERS', val: `${weekly.totalDiapers} Total`, sub: `${weekly.totalPoops} pooped` },
        { title: '7-DAY BATHS', val: `${weekly.totalBaths} Baths`, sub: 'Weekly routine' },
      ];

      kpis.forEach((kpi, idx) => {
        const x = 40 + idx * (boxWidth + 10);
        doc.setFillColor(250, 250, 249);
        doc.roundedRect(x, boxY, boxWidth, boxHeight, 4, 4, 'F');
        doc.setDrawColor(230, 230, 230);
        doc.roundedRect(x, boxY, boxWidth, boxHeight, 4, 4, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(120, 113, 108);
        doc.text(kpi.title, x + 8, boxY + 16);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(28, 25, 23);
        doc.text(kpi.val, x + 8, boxY + 34);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(kpi.sub, x + 8, boxY + 47);
      });

      // Table Header
      const thY = 160;
      doc.setFillColor(235, 233, 230);
      doc.rect(40, thY, pageWidth - 80, 22, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(50, 50, 50);
      doc.text('DATE', 48, thY + 14);
      doc.text('DAY', 130, thY + 14);
      doc.text('MILK INTAKE', 200, thY + 14);
      doc.text('SLEEP HOURS', 300, thY + 14);
      doc.text('DIAPERS (WET / POOP)', 400, thY + 14);
      doc.text('BATH', 500, thY + 14);

      let rowY = thY + 22;
      weekly.days.forEach((day, i) => {
        if (i % 2 === 1) {
          doc.setFillColor(252, 252, 251);
          doc.rect(40, rowY, pageWidth - 80, 24, 'F');
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 30, 30);

        doc.text(day.date, 48, rowY + 15);
        doc.text(day.dayShort, 130, rowY + 15);
        doc.text(`${day.milkOz} Oz (${day.milkMl} ml, ${day.feedCount} feeds)`, 200, rowY + 15);
        doc.text(`${day.sleepHours} hrs`, 300, rowY + 15);
        doc.text(`${day.diaperCount} total (${day.poopCount} pooped)`, 400, rowY + 15);
        doc.text(day.bathCount > 0 ? '✓ Bath taken' : 'None', 500, rowY + 15);

        doc.setDrawColor(240, 240, 240);
        doc.line(40, rowY + 24, pageWidth - 40, rowY + 24);
        rowY += 24;
      });

      // Footer
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `LittleSteps Weekly Report · Saved for Pediatrician Review · Page 1 of 1`,
        40,
        doc.internal.pageSize.getHeight() - 25
      );

      doc.save(`${profile.name.replace(/\s+/g, '_')}_Weekly_Report_${weekly.endDate}.pdf`);
    } catch (err) {
      console.error('Failed to export weekly PDF:', err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="font-display font-bold text-lg sm:text-xl text-stone-900 dark:text-stone-100">
              7-Day Weekly Care Trends
            </h2>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Logs from <span className="font-semibold text-stone-700 dark:text-stone-300">{weekly.startDate}</span> to{' '}
            <span className="font-semibold text-stone-700 dark:text-stone-300">{weekly.endDate}</span>
          </p>
        </div>

        <button
          onClick={handleExportWeeklyPdf}
          className="px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs transition-all self-start sm:self-auto cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Export Weekly PDF</span>
        </button>
      </div>

      {/* 4 Weekly Averages Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Milk Weekly */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-amber-200/80 dark:border-stone-800 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-1">
            Weekly Milk Intake
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
            {weekly.totalMilkOz} <span className="text-sm font-semibold text-stone-500">Oz</span>
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Avg: <strong className="font-semibold text-stone-800 dark:text-stone-200">{weekly.avgMilkOz} Oz/day</strong>
          </div>
          <div className="text-[11px] text-amber-700 dark:text-amber-300 mt-1">
            ≈ {weekly.totalMilkMl} ml total
          </div>
        </div>

        {/* Sleep Weekly */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-indigo-200/80 dark:border-stone-800 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-400 block mb-1">
            Weekly Sleep Hours
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
            {weekly.totalSleepHours} <span className="text-sm font-semibold text-stone-500">hrs</span>
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Avg: <strong className="font-semibold text-stone-800 dark:text-stone-200">{weekly.avgSleepHours} hrs/day</strong>
          </div>
          <div className="text-[11px] text-indigo-700 dark:text-indigo-300 mt-1">
            Consistent nap patterns
          </div>
        </div>

        {/* Diapers Weekly */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-teal-200/80 dark:border-stone-800 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400 block mb-1">
            Weekly Diapers
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
            {weekly.totalDiapers} <span className="text-sm font-semibold text-stone-500">Total</span>
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            💩 <strong className="font-semibold text-amber-800 dark:text-amber-300">{weekly.totalPoops} pooped</strong>
          </div>
          <div className="text-[11px] text-teal-700 dark:text-teal-300 mt-1">
            Avg: {Math.round(weekly.totalDiapers / 7)} changes/day
          </div>
        </div>

        {/* Bath Weekly */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-sky-200/80 dark:border-stone-800 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-400 block mb-1">
            Weekly Baths
          </span>
          <div className="text-2xl sm:text-3xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
            {weekly.totalBaths} <span className="text-sm font-semibold text-stone-500">Baths</span>
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Across 7 days
          </div>
          <div className="text-[11px] text-sky-700 dark:text-sky-300 mt-1">
            {weekly.totalBaths >= 3 ? 'Healthy hygiene rhythm' : 'Regular baths scheduled'}
          </div>
        </div>
      </div>

      {/* Visual 7-Day Bar Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Milk intake daily chart */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Milk className="w-4 h-4 text-amber-600" />
              Daily Milk Intake (Oz)
            </h3>
            <span className="text-xs text-stone-400 font-mono">Max {maxMilkOz} Oz</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-1 border-b border-stone-100 dark:border-stone-800">
            {weekly.days.map((d) => {
              const heightPct = Math.min(100, Math.max(10, (d.milkOz / maxMilkOz) * 100));
              const isCurrent = d.date === selectedDate;
              return (
                <button
                  key={`chart-milk-${d.date}`}
                  onClick={() => onSelectDate(d.date)}
                  className="flex-1 flex flex-col items-center h-full justify-end group focus:outline-none"
                  title={`${d.date}: ${d.milkOz} Oz (${d.milkMl} ml)`}
                >
                  <span className="text-[10px] font-bold text-stone-600 dark:text-stone-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {d.milkOz}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[28px] rounded-t-lg transition-all ${
                      isCurrent
                        ? 'bg-amber-600 ring-2 ring-amber-300 dark:ring-amber-500'
                        : 'bg-amber-300/80 dark:bg-amber-700/60 hover:bg-amber-400 dark:hover:bg-amber-600'
                    }`}
                  />
                  <span
                    className={`text-[11px] mt-2 font-medium ${
                      isCurrent
                        ? 'font-bold text-amber-700 dark:text-amber-400'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {d.dayShort}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sleep daily chart */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-indigo-600" />
              Daily Sleep (Hours)
            </h3>
            <span className="text-xs text-stone-400 font-mono">Max {maxSleepHours}h</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-1 border-b border-stone-100 dark:border-stone-800">
            {weekly.days.map((d) => {
              const heightPct = Math.min(100, Math.max(10, (d.sleepHours / maxSleepHours) * 100));
              const isCurrent = d.date === selectedDate;
              return (
                <button
                  key={`chart-sleep-${d.date}`}
                  onClick={() => onSelectDate(d.date)}
                  className="flex-1 flex flex-col items-center h-full justify-end group focus:outline-none"
                  title={`${d.date}: ${d.sleepHours} hrs`}
                >
                  <span className="text-[10px] font-bold text-stone-600 dark:text-stone-300 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {d.sleepHours}h
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[28px] rounded-t-lg transition-all ${
                      isCurrent
                        ? 'bg-indigo-600 ring-2 ring-indigo-300 dark:ring-indigo-500'
                        : 'bg-indigo-300/80 dark:bg-indigo-700/60 hover:bg-indigo-400 dark:hover:bg-indigo-600'
                    }`}
                  />
                  <span
                    className={`text-[11px] mt-2 font-medium ${
                      isCurrent
                        ? 'font-bold text-indigo-700 dark:text-indigo-400'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {d.dayShort}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7-Day Day-by-Day Detailed Log Breakdown */}
      <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/40 flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100">
            7-Day Detailed Breakdown
          </h3>
          <span className="text-xs text-stone-500">Tap any day to view 24h timeline</span>
        </div>

        <div className="divide-y divide-stone-100 dark:divide-stone-800">
          {weekly.days.map((d) => (
            <button
              key={`row-${d.date}`}
              onClick={() => onSelectDate(d.date)}
              className={`w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 hover:bg-amber-50/40 dark:hover:bg-stone-800/50 transition-all ${
                d.date === selectedDate ? 'bg-amber-50/60 dark:bg-amber-950/20' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold text-xs ${
                    d.date === selectedDate
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <span className="text-[10px] uppercase font-normal">{d.dayShort}</span>
                  <span className="leading-none">{d.dayNumber}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs sm:text-sm text-stone-900 dark:text-stone-100">
                      {d.date}
                    </span>
                    {d.isToday && (
                      <span className="text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 px-1.5 py-0.2 rounded">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-stone-500 dark:text-stone-400">
                    <span>🍼 {d.milkOz} Oz ({d.feedCount} feeds)</span>
                    <span className="text-stone-300 dark:text-stone-700">·</span>
                    <span>😴 {d.sleepHours} hrs sleep</span>
                    <span className="text-stone-300 dark:text-stone-700">·</span>
                    <span>🧷 {d.diaperCount} diapers ({d.poopCount} 💩)</span>
                    {d.bathCount > 0 && (
                      <>
                        <span className="text-stone-300 dark:text-stone-700">·</span>
                        <span className="text-sky-700 dark:text-sky-300">🛁 Bath taken</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-stone-400">
                <span className="text-xs hidden sm:inline text-amber-700 dark:text-amber-400 font-medium">
                  View 24h
                </span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
