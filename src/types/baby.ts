export type EventType = 'milk' | 'sleep' | 'diaper' | 'bath';

export interface MilkData {
  amountOz: number; // max 5.0
  amountMl: number; // max 160
  unit: 'oz' | 'ml';
  burped: boolean; // checkmark box if burped
  feedType?: 'bottle-formula' | 'bottle-breastmilk' | 'nursing';
}

export interface SleepData {
  startTime: string; // HH:mm or ISO
  endTime: string;   // HH:mm or ISO
  durationMinutes: number;
  inProgress?: boolean; // if baby is currently sleeping
}

export interface DiaperData {
  pooped: boolean; // checkmark box if pooped
  wet: boolean;
  diaperType: 'wet' | 'dirty' | 'both';
  notes?: string;
}

export interface BathData {
  time: string; // HH:mm
  durationMinutes?: number;
  bathNotes?: string;
}

export interface BabyEvent {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string
  type: EventType;
  milk?: MilkData;
  sleep?: SleepData;
  diaper?: DiaperData;
  bath?: BathData;
  notes?: string;
}

export interface BabyProfile {
  name: string;
  birthDate?: string;
  weightLbs?: string;
}

export interface DailySummary {
  date: string;
  totalMilkOz: number;
  totalMilkMl: number;
  milkCount: number;
  burpedCount: number;
  burpedPercent: number;
  totalSleepMinutes: number;
  sleepFormatted: string;
  sleepCount: number;
  diaperCount: number;
  wetDiaperCount: number;
  poopedDiaperCount: number;
  bathCount: number;
  lastFedTime?: string;
  lastDiaperTime?: string;
  lastSleepTime?: string;
  lastBathTime?: string;
}

export interface DayWeeklyStat {
  date: string;
  dayShort: string;
  dayNumber: number;
  isToday: boolean;
  milkOz: number;
  milkMl: number;
  feedCount: number;
  sleepHours: number;
  diaperCount: number;
  poopCount: number;
  bathCount: number;
}

export interface WeeklySummary {
  startDate: string;
  endDate: string;
  days: DayWeeklyStat[];
  totalMilkOz: number;
  totalMilkMl: number;
  avgMilkOz: number;
  totalSleepHours: number;
  avgSleepHours: number;
  totalDiapers: number;
  totalPoops: number;
  totalBaths: number;
}
