import React from 'react';
import { LayoutDashboard, Clock, Plus, TrendingUp, FileText } from 'lucide-react';

export type MainTab = 'today' | 'timeline' | 'weekly' | 'report';

interface BottomNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  onOpenQuickLog: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenQuickLog,
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 pb-safe shadow-lg">
      <div className="max-w-md mx-auto grid grid-cols-5 items-center h-16 px-2">
        {/* Tab 1: Today */}
        <button
          onClick={() => onChangeTab('today')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-all ${
            activeTab === 'today'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900'
          }`}
          aria-label="Today's Overview"
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] mt-1 tracking-tight">Today</span>
        </button>

        {/* Tab 2: 24h Timeline */}
        <button
          onClick={() => onChangeTab('timeline')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-all ${
            activeTab === 'timeline'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900'
          }`}
          aria-label="24-Hour Timeline"
        >
          <Clock className="w-5 h-5" />
          <span className="text-[10px] mt-1 tracking-tight">Timeline</span>
        </button>

        {/* Center Prominent Quick Log Button */}
        <div className="flex items-center justify-center">
          <button
            onClick={onOpenQuickLog}
            className="w-12 h-12 -mt-4 rounded-full bg-amber-600 hover:bg-amber-700 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-amber-600/30 border-2 border-white dark:border-stone-900 transition-all cursor-pointer"
            aria-label="Quick Log Baby Event"
            title="Log Milk, Sleep, Diaper, or Bath"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* Tab 3: Weekly Trends */}
        <button
          onClick={() => onChangeTab('weekly')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-all ${
            activeTab === 'weekly'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900'
          }`}
          aria-label="Weekly Trends"
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px] mt-1 tracking-tight">Weekly</span>
        </button>

        {/* Tab 4: 11:59PM Report */}
        <button
          onClick={() => onChangeTab('report')}
          className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] transition-all ${
            activeTab === 'report'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 dark:text-stone-400 hover:text-stone-900'
          }`}
          aria-label="End of Day Report"
        >
          <FileText className="w-5 h-5" />
          <span className="text-[10px] mt-1 tracking-tight">Report</span>
        </button>
      </div>
    </div>
  );
};
