import React, { useRef, useState } from 'react';
import { BabyEvent, BabyProfile, DailySummary } from '../types/baby';
import { format12Hour, formatMinutes } from '../utils/babyData';
import { jsPDF } from 'jspdf';
import {
  X,
  Download,
  FileText,
  Image as ImageIcon,
  Printer,
  Check,
  Milk,
  Moon,
  Sparkles,
  Calendar,
  Baby,
} from 'lucide-react';

interface DailyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  profile: BabyProfile;
  summary: DailySummary;
  events: BabyEvent[];
}

export const DailyReportModal: React.FC<DailyReportModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  profile,
  summary,
  events,
}) => {
  const [pediatricianNote, setPediatricianNote] = useState<string>(
    'Baby had a consistent appetite and good mood throughout the 24-hour cycle.'
  );
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const dayEvents = events
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const formattedDateTitle = () => {
    const d = new Date(`${selectedDate}T12:00:00`);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  /**
   * High-Resolution PNG Image Generation via HTML5 Canvas
   */
  const handleDownloadImage = () => {
    setIsGeneratingImage(true);
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 1000;
      // Calculate dynamic height based on number of events
      const baseHeight = 650;
      const rowHeight = 45;
      const height = Math.max(900, baseHeight + dayEvents.length * rowHeight);

      canvas.width = width;
      canvas.height = height;

      // 1. Background
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(0, 0, width, height);

      // Top warm banner
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(0, 0, width, 14);

      // 2. Header
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${profile.name}'s 24-Hour Routine Log`, 50, 65);

      ctx.fillStyle = '#78716C';
      ctx.font = '16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Date: ${formattedDateTitle()}  |  Cycle Closes: 11:59 PM`,
        50,
        95
      );

      // Badge: 11:59 PM End-of-Day Record
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.roundRect(width - 240, 45, 190, 36, 10);
      ctx.fill();
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('✓ 11:59 PM Daily Record', width - 225, 68);

      // 3. Summary 4-Column Cards
      const cardY = 125;
      const cardWidth = 205;
      const cardHeight = 110;
      const cardGap = 26;

      const summaryCards = [
        {
          title: 'MILK INTAKE',
          val: `${summary.totalMilkOz} Oz`,
          sub: `${summary.totalMilkMl} ml · ${summary.milkCount} feeds`,
          detail: `${summary.burpedCount} Burped (${summary.burpedPercent}%)`,
          bg: '#FFFBEB',
          border: '#FDE68A',
          color: '#92400E',
        },
        {
          title: 'TOTAL SLEEP',
          val: summary.sleepFormatted,
          sub: `${summary.sleepCount} sleep sessions`,
          detail: 'Nap & Night intervals',
          bg: '#EEF2FF',
          border: '#C7D2FE',
          color: '#3730A3',
        },
        {
          title: 'DIAPERS',
          val: `${summary.diaperCount} Changes`,
          sub: `${summary.wetDiaperCount} wet diapers`,
          detail: `💩 ${summary.poopedDiaperCount} Pooped diapers`,
          bg: '#F0FDFA',
          border: '#99F6E4',
          color: '#115E59',
        },
        {
          title: 'BATH TIME',
          val: summary.bathCount > 0 ? `${summary.bathCount} Taken` : 'None',
          sub: summary.bathCount > 0 ? 'Clean & fresh' : 'No bath today',
          detail: summary.bathCount > 0 ? 'Routine complete' : 'Next tomorrow',
          bg: '#F0F9FF',
          border: '#BAE6FD',
          color: '#075985',
        },
      ];

      summaryCards.forEach((card, index) => {
        const x = 50 + index * (cardWidth + cardGap);
        ctx.fillStyle = card.bg;
        ctx.strokeStyle = card.border;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, cardY, cardWidth, cardHeight, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = card.color;
        ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.title, x + 16, cardY + 28);

        ctx.fillStyle = '#1C1917';
        ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.val, x + 16, cardY + 58);

        ctx.fillStyle = '#57534E';
        ctx.font = '12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.sub, x + 16, cardY + 80);

        ctx.fillStyle = card.color;
        ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.detail, x + 16, cardY + 98);
      });

      // 4. Activity Log Table
      const tableY = 265;
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('24-Hour Chronological Event Log (12:00 AM - 11:59 PM)', 50, tableY);

      // Table Header Row
      const thY = tableY + 15;
      ctx.fillStyle = '#E7E5E4';
      ctx.fillRect(50, thY, width - 100, 32);

      ctx.fillStyle = '#44403C';
      ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('TIME', 65, thY + 21);
      ctx.fillText('CATEGORY', 180, thY + 21);
      ctx.fillText('AMOUNT / DURATION', 320, thY + 21);
      ctx.fillText('BURPED / POOPED CHECK', 530, thY + 21);
      ctx.fillText('OBSERVATIONS & NOTES', 740, thY + 21);

      // Table Data Rows
      let currY = thY + 32;
      dayEvents.forEach((ev, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F9F8F6';
        ctx.fillRect(50, currY, width - 100, rowHeight);

        // Border bottom
        ctx.strokeStyle = '#F0EEEA';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, currY + rowHeight);
        ctx.lineTo(width - 50, currY + rowHeight);
        ctx.stroke();

        ctx.font = '13px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#1C1917';

        // Time
        const timeFormatted =
          ev.type === 'sleep' && ev.sleep
            ? `${format12Hour(ev.sleep.startTime)} - ${format12Hour(ev.sleep.endTime)}`
            : format12Hour(ev.timestamp);
        ctx.fillText(timeFormatted, 65, currY + 27);

        // Category
        const catName =
          ev.type === 'milk'
            ? '🍼 Milk Feeding'
            : ev.type === 'sleep'
            ? '😴 Sleep Nap'
            : ev.type === 'diaper'
            ? '🧷 Diaper'
            : '🛁 Bath';
        ctx.fillText(catName, 180, currY + 27);

        // Amount / Duration
        let amt = '—';
        if (ev.type === 'milk' && ev.milk) {
          amt = `${ev.milk.amountOz} Oz (${ev.milk.amountMl} ml)`;
        } else if (ev.type === 'sleep' && ev.sleep) {
          amt = formatMinutes(ev.sleep.durationMinutes);
        } else if (ev.type === 'diaper' && ev.diaper) {
          amt = ev.diaper.wet && ev.diaper.pooped ? 'Wet + Dirty' : ev.diaper.pooped ? 'Dirty' : 'Wet';
        } else if (ev.type === 'bath') {
          amt = `${ev.bath?.durationMinutes || 15} min`;
        }
        ctx.fillText(amt, 320, currY + 27);

        // Burped / Pooped Check
        let checkStatus = '—';
        if (ev.type === 'milk' && ev.milk) {
          checkStatus = ev.milk.burped ? '✓ Burped' : 'Did not burp';
          ctx.fillStyle = ev.milk.burped ? '#047857' : '#78716C';
        } else if (ev.type === 'diaper' && ev.diaper) {
          checkStatus = ev.diaper.pooped ? '💩 Pooped' : 'No poop';
          ctx.fillStyle = ev.diaper.pooped ? '#92400E' : '#78716C';
        } else {
          ctx.fillStyle = '#78716C';
        }
        ctx.fillText(checkStatus, 530, currY + 27);

        // Notes
        ctx.fillStyle = '#57534E';
        const noteText = ev.notes || ev.bath?.bathNotes || '—';
        const truncatedNote = noteText.length > 28 ? noteText.substring(0, 26) + '...' : noteText;
        ctx.fillText(truncatedNote, 740, currY + 27);

        currY += rowHeight;
      });

      // 5. Pediatric Notes Section
      currY += 20;
      ctx.fillStyle = '#F5F5F4';
      ctx.beginPath();
      ctx.roundRect(50, currY, width - 100, 60, 10);
      ctx.fill();

      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Caregiver & Pediatrician Summary Notes:', 65, currY + 24);

      ctx.font = 'italic 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#57534E';
      ctx.fillText(pediatricianNote, 65, currY + 44);

      // 6. Footer
      ctx.fillStyle = '#A8A29E';
      ctx.font = '11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Generated by LittleSteps 24h Baby Log · Document closed at 11:59 PM',
        50,
        height - 20
      );

      // Trigger direct download
      const imageUri = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${profile.name.replace(/\s+/g, '_')}_24h_Log_${selectedDate}_1159PM.png`;
      link.href = imageUri;
      link.click();
    } catch (err) {
      console.error('Failed to generate image:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  /**
   * Crisp PDF Document Generation using jsPDF
   */
  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();

      // Top Header accent bar
      doc.setFillColor(245, 158, 11);
      doc.rect(0, 0, pageWidth, 8, 'F');

      // Title & Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(28, 25, 23);
      doc.text(`${profile.name}'s 24-Hour Routine & Care Report`, 40, 45);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(120, 113, 108);
      doc.text(`Date: ${formattedDateTitle()}   |   End of Day Cycle: 11:59 PM`, 40, 62);

      // End-of-Day Stamp
      doc.setFillColor(254, 243, 199);
      doc.roundedRect(pageWidth - 170, 32, 130, 24, 4, 4, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(146, 64, 14);
      doc.text('11:59 PM Daily Record', pageWidth - 160, 48);

      // Divider
      doc.setDrawColor(220, 220, 220);
      doc.line(40, 75, pageWidth - 40, 75);

      // Summary Metrics Grid (4 Boxes)
      const boxWidth = (pageWidth - 80 - 30) / 4;
      const boxHeight = 55;
      const boxY = 88;

      const metrics = [
        { label: 'MILK INTAKE', val: `${summary.totalMilkOz} Oz`, sub: `${summary.burpedCount}/${summary.milkCount} burped` },
        { label: 'TOTAL SLEEP', val: summary.sleepFormatted, sub: `${summary.sleepCount} sleeps` },
        { label: 'DIAPERS', val: `${summary.diaperCount} Total`, sub: `${summary.poopedDiaperCount} pooped` },
        { label: 'BATH TIME', val: summary.bathCount > 0 ? 'Completed' : 'None', sub: `${summary.bathCount} bath(s)` },
      ];

      metrics.forEach((m, idx) => {
        const x = 40 + idx * (boxWidth + 10);
        doc.setFillColor(250, 250, 249);
        doc.roundedRect(x, boxY, boxWidth, boxHeight, 4, 4, 'F');
        doc.setDrawColor(230, 230, 230);
        doc.roundedRect(x, boxY, boxWidth, boxHeight, 4, 4, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(120, 113, 108);
        doc.text(m.label, x + 8, boxY + 16);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(28, 25, 23);
        doc.text(m.val, x + 8, boxY + 34);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(m.sub, x + 8, boxY + 47);
      });

      // Events Table
      const tableStartY = 165;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(28, 25, 23);
      doc.text('Chronological Events (12:00 AM - 11:59 PM)', 40, tableStartY);

      // Table Header
      const thY = tableStartY + 10;
      doc.setFillColor(235, 233, 230);
      doc.rect(40, thY, pageWidth - 80, 20, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(50, 50, 50);
      doc.text('TIME', 48, thY + 13);
      doc.text('ACTIVITY', 120, thY + 13);
      doc.text('DETAILS', 210, thY + 13);
      doc.text('BURP / POOP STATUS', 320, thY + 13);
      doc.text('NOTES', 430, thY + 13);

      let rowY = thY + 20;
      dayEvents.forEach((ev, i) => {
        if (rowY > 750) {
          doc.addPage();
          rowY = 40;
        }

        if (i % 2 === 1) {
          doc.setFillColor(252, 252, 251);
          doc.rect(40, rowY, pageWidth - 80, 22, 'F');
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 30, 30);

        // Time
        const t =
          ev.type === 'sleep' && ev.sleep
            ? `${format12Hour(ev.sleep.startTime)} - ${format12Hour(ev.sleep.endTime)}`
            : format12Hour(ev.timestamp);
        doc.text(t, 48, rowY + 14);

        // Activity
        const act =
          ev.type === 'milk'
            ? 'Milk Feeding'
            : ev.type === 'sleep'
            ? 'Sleep'
            : ev.type === 'diaper'
            ? 'Diaper Change'
            : 'Bath';
        doc.text(act, 120, rowY + 14);

        // Details
        let detail = '—';
        if (ev.type === 'milk' && ev.milk) {
          detail = `${ev.milk.amountOz} Oz (${ev.milk.amountMl} ml)`;
        } else if (ev.type === 'sleep' && ev.sleep) {
          detail = formatMinutes(ev.sleep.durationMinutes);
        } else if (ev.type === 'diaper' && ev.diaper) {
          detail = ev.diaper.wet && ev.diaper.pooped ? 'Wet + Poop' : ev.diaper.pooped ? 'Poop' : 'Wet';
        } else if (ev.type === 'bath') {
          detail = `${ev.bath?.durationMinutes || 15} min`;
        }
        doc.text(detail, 210, rowY + 14);

        // Burped / Pooped
        let burpOrPoop = '—';
        if (ev.type === 'milk' && ev.milk) {
          burpOrPoop = ev.milk.burped ? '✓ Burped' : 'Did not burp';
        } else if (ev.type === 'diaper' && ev.diaper) {
          burpOrPoop = ev.diaper.pooped ? '💩 Pooped' : 'No poop';
        }
        doc.text(burpOrPoop, 320, rowY + 14);

        // Notes
        const note = ev.notes || '—';
        doc.text(note.length > 25 ? note.substring(0, 23) + '...' : note, 430, rowY + 14);

        // Bottom hairline
        doc.setDrawColor(240, 240, 240);
        doc.line(40, rowY + 22, pageWidth - 40, rowY + 22);

        rowY += 22;
      });

      // Notes block
      rowY += 15;
      if (rowY < 720) {
        doc.setFillColor(248, 248, 247);
        doc.roundedRect(40, rowY, pageWidth - 80, 40, 4, 4, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('Caregiver Notes / Pediatrician Observations:', 48, rowY + 15);
        doc.setFont('helvetica', 'italic');
        doc.text(pediatricianNote, 48, rowY + 28);
      }

      // Footer
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Generated by LittleSteps 24-Hour Baby Log · Daily cycle ends at 11:59 PM · Page 1 of 1`,
        40,
        doc.internal.pageSize.getHeight() - 25
      );

      doc.save(`${profile.name.replace(/\s+/g, '_')}_24h_Log_${selectedDate}_1159PM.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Control Bar */}
        <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3 bg-amber-50/60 dark:bg-stone-900">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">🌙</span>
              <h2 className="font-display font-bold text-lg sm:text-xl text-stone-900 dark:text-stone-100">
                11:59 PM End-of-Day Report
              </h2>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              24-hour summary for {formattedDateTitle()}
            </p>
          </div>

          {/* Action Download Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadImage}
              disabled={isGeneratingImage}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              title="Download 24-hour log as PNG Image"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{isGeneratingImage ? 'Generating...' : 'Download Image'}</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-stone-200 text-white dark:text-stone-900 font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              title="Download 24-hour log as PDF Document"
            >
              <FileText className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Creating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center transition-colors"
              aria-label="Close report modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Report Content Body (Scrollable & Printable) */}
        <div ref={reportRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#FAF8F5] dark:bg-stone-950">
          {/* Header Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center text-xl shadow-xs">
                👶
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-stone-900 dark:text-stone-100">
                  {profile.name}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Official 24-Hour Cycle Record (12:00 AM &mdash; 11:59 PM)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:self-center">
              <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border border-amber-300/60 dark:border-amber-800">
                ✓ Available for Download at 11:59 PM
              </span>
            </div>
          </div>

          {/* 4 Summary Metric Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-stone-900 border border-amber-200/80 dark:border-stone-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-1">
                Milk Consumed
              </span>
              <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
                {summary.totalMilkOz} Oz
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {summary.totalMilkMl} ml ({summary.milkCount} feeds)
              </div>
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {summary.burpedCount} burped ({summary.burpedPercent}%)
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-stone-900 border border-indigo-200/80 dark:border-stone-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-400 block mb-1">
                Total Sleep
              </span>
              <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
                {summary.sleepFormatted}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {summary.sleepCount} sleep intervals
              </div>
              <div className="text-xs font-medium text-indigo-700 dark:text-indigo-300 mt-1">
                Naps + Night sleep
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-50/80 dark:bg-stone-900 border border-teal-200/80 dark:border-stone-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400 block mb-1">
                Diapers Changed
              </span>
              <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
                {summary.diaperCount}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {summary.wetDiaperCount} wet diapers
              </div>
              <div className="text-xs font-bold text-amber-800 dark:text-amber-400 mt-1">
                💩 {summary.poopedDiaperCount} pooped
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-sky-50/80 dark:bg-stone-900 border border-sky-200/80 dark:border-stone-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-400 block mb-1">
                Bath Routine
              </span>
              <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 tabular-nums">
                {summary.bathCount > 0 ? `${summary.bathCount} Taken` : 'None'}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {summary.bathCount > 0 ? 'Fresh & Clean' : 'No bath today'}
              </div>
              <div className="text-xs font-medium text-sky-700 dark:text-sky-300 mt-1">
                {summary.bathCount > 0 ? '✓ Completed' : 'Scheduled next'}
              </div>
            </div>
          </div>

          {/* Full Activity Log Table */}
          <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-2xs">
            <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-800/50 flex items-center justify-between">
              <h4 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100">
                All 24-Hour Events ({dayEvents.length})
              </h4>
              <span className="text-xs text-stone-500">Chronological</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400 font-semibold bg-stone-50/40 dark:bg-stone-800/30">
                    <th className="py-2.5 px-3">Time</th>
                    <th className="py-2.5 px-3">Event</th>
                    <th className="py-2.5 px-3">Amount / Length</th>
                    <th className="py-2.5 px-3">Burped / Pooped Check</th>
                    <th className="py-2.5 px-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {dayEvents.map((ev) => (
                    <tr key={`rpt-${ev.id}`} className="hover:bg-amber-50/30 dark:hover:bg-stone-800/40">
                      <td className="py-2.5 px-3 font-mono font-bold text-stone-800 dark:text-stone-200 tabular-nums whitespace-nowrap">
                        {ev.type === 'sleep' && ev.sleep
                          ? `${format12Hour(ev.sleep.startTime)} - ${format12Hour(ev.sleep.endTime)}`
                          : format12Hour(ev.timestamp)}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-stone-900 dark:text-stone-100 whitespace-nowrap">
                        {ev.type === 'milk' && '🍼 Milk'}
                        {ev.type === 'sleep' && '😴 Sleep'}
                        {ev.type === 'diaper' && '🧷 Diaper'}
                        {ev.type === 'bath' && '🛁 Bath'}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums font-semibold text-stone-800 dark:text-stone-200 whitespace-nowrap">
                        {ev.type === 'milk' && ev.milk && `${ev.milk.amountOz} Oz (${ev.milk.amountMl} ml)`}
                        {ev.type === 'sleep' && ev.sleep && formatMinutes(ev.sleep.durationMinutes)}
                        {ev.type === 'diaper' && ev.diaper && (
                          <span>
                            {ev.diaper.wet && ev.diaper.pooped
                              ? 'Wet + Dirty'
                              : ev.diaper.pooped
                              ? 'Dirty'
                              : 'Wet'}
                          </span>
                        )}
                        {ev.type === 'bath' && `${ev.bath?.durationMinutes || 15} min`}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {ev.type === 'milk' && ev.milk && (
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              ev.milk.burped
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-stone-400'
                            }`}
                          >
                            {ev.milk.burped ? '✓ Burped' : 'No burp'}
                          </span>
                        )}
                        {ev.type === 'diaper' && ev.diaper && (
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              ev.diaper.pooped
                                ? 'text-amber-800 dark:text-amber-400'
                                : 'text-stone-400'
                            }`}
                          >
                            {ev.diaper.pooped ? '💩 Pooped' : 'No poop'}
                          </span>
                        )}
                        {(ev.type === 'sleep' || ev.type === 'bath') && (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-stone-500 dark:text-stone-400 max-w-xs truncate">
                        {ev.notes || ev.bath?.bathNotes || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Editable Pediatrician / Daily Notes */}
          <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xs">
            <label className="text-xs font-bold text-stone-800 dark:text-stone-200 block mb-1.5">
              Caregiver & Pediatrician Summary Notes:
            </label>
            <textarea
              value={pediatricianNote}
              onChange={(e) => setPediatricianNote(e.target.value)}
              rows={2}
              className="w-full text-xs p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Add pediatric notes, temperament, digestion notes..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};
