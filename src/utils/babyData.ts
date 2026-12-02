import { BabyEvent, DailySummary, DayWeeklyStat, WeeklySummary } from '../types/baby';

export const MAX_MILK_OZ = 5.0;
export const MAX_MILK_ML = 160;

/**
 * Convert fluid ounces to milliliters (rounded to whole integer).
 * Common baby bottle approximation: 1 oz = 30 ml, max 5 oz = 150-160ml.
 */
export function ozToMl(oz: number): number {
  if (oz <= 0) return 0;
  if (oz >= MAX_MILK_OZ) return MAX_MILK_ML;
  return Math.min(MAX_MILK_ML, Math.round(oz * 30));
}

/**
 * Convert milliliters to fluid ounces (rounded to 1 decimal place).
 */
export function mlToOz(ml: number): number {
  if (ml <= 0) return 0;
  if (ml >= MAX_MILK_ML) return MAX_MILK_OZ;
  return Math.min(MAX_MILK_OZ, Math.round((ml / 30) * 10) / 10);
}

/**
 * Validate milk input according to unit bounds.
 */
export function validateMilkAmount(amount: number, unit: 'oz' | 'ml'): { valid: boolean; error?: string } {
  if (isNaN(amount) || amount <= 0) {
    return { valid: false, error: 'Amount must be greater than 0.' };
  }
  if (unit === 'oz' && amount > MAX_MILK_OZ) {
    return { valid: false, error: `Maximum milk amount is ${MAX_MILK_OZ} Oz.` };
  }
  if (unit === 'ml' && amount > MAX_MILK_ML) {
    return { valid: false, error: `Maximum milk amount is ${MAX_MILK_ML} ml.` };
  }
  return { valid: true };
}

/**
 * Calculate duration in minutes between two HH:mm strings.
 * Handles crossing midnight (e.g. 23:00 to 02:00 = 180 min).
 */
export function calculateDurationMinutes(start: string, end: string): number {
  if (!start || !end) return 0;
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) return 0;

  let startMinutes = startH * 60 + startM;
  let endMinutes = endH * 60 + endM;

  if (endMinutes < startMinutes) {
    // Crosses midnight
    endMinutes += 24 * 60;
  }
  return Math.max(0, endMinutes - startMinutes);
}

/**
 * Format minutes into "Xh Ym" or "Ym".
 */
export function formatMinutes(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}

/**
 * Format 24-hr time "HH:mm" into friendly 12-hour "h:mm A" (e.g., "08:15" -> "8:15 AM").
 */
export function format12Hour(timeStr: string): string {
  if (!timeStr) return '';
  // If timeStr is ISO string, extract time
  if (timeStr.includes('T')) {
    const d = new Date(timeStr);
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strMinutes = minutes < 10 ? '0' + minutes : minutes;
    return `${hours}:${strMinutes} ${ampm}`;
  }

  const [hStr, mStr] = timeStr.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return timeStr;

  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // 0 becomes 12
  const minFormatted = m < 10 ? `0${m}` : `${m}`;
  return `${h}:${minFormatted} ${ampm}`;
}

/**
 * Return current date string as YYYY-MM-DD in local time.
 */
export function getTodayDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Return current time as HH:mm in local time.
 */
export function getCurrentTimeHHMM(d: Date = new Date()): string {
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Calculate comprehensive summary for a single day's events.
 */
export function calculateDailySummary(events: BabyEvent[], date: string): DailySummary {
  const dayEvents = events
    .filter((e) => e.date === date)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  let totalMilkOz = 0;
  let totalMilkMl = 0;
  let milkCount = 0;
  let burpedCount = 0;
  let totalSleepMinutes = 0;
  let sleepCount = 0;
  let diaperCount = 0;
  let wetDiaperCount = 0;
  let poopedDiaperCount = 0;
  let bathCount = 0;

  let lastFedTime: string | undefined;
  let lastDiaperTime: string | undefined;
  let lastSleepTime: string | undefined;
  let lastBathTime: string | undefined;

  for (const event of dayEvents) {
    if (event.type === 'milk' && event.milk) {
      milkCount++;
      totalMilkOz += event.milk.amountOz;
      totalMilkMl += event.milk.amountMl;
      if (event.milk.burped) {
        burpedCount++;
      }
      lastFedTime = event.timestamp;
    } else if (event.type === 'sleep' && event.sleep) {
      sleepCount++;
      totalSleepMinutes += event.sleep.durationMinutes;
      lastSleepTime = event.timestamp;
    } else if (event.type === 'diaper' && event.diaper) {
      diaperCount++;
      if (event.diaper.wet) wetDiaperCount++;
      if (event.diaper.pooped) poopedDiaperCount++;
      lastDiaperTime = event.timestamp;
    } else if (event.type === 'bath' && event.bath) {
      bathCount++;
      lastBathTime = event.timestamp;
    }
  }

  const burpedPercent = milkCount > 0 ? Math.round((burpedCount / milkCount) * 100) : 0;

  return {
    date,
    totalMilkOz: Math.round(totalMilkOz * 10) / 10,
    totalMilkMl: Math.round(totalMilkMl),
    milkCount,
    burpedCount,
    burpedPercent,
    totalSleepMinutes,
    sleepFormatted: formatMinutes(totalSleepMinutes),
    sleepCount,
    diaperCount,
    wetDiaperCount,
    poopedDiaperCount,
    bathCount,
    lastFedTime,
    lastDiaperTime,
    lastSleepTime,
    lastBathTime,
  };
}

/**
 * Calculate weekly aggregated statistics across the last 7 days ending at endDateStr.
 */
export function calculateWeeklySummary(events: BabyEvent[], endDateStr: string): WeeklySummary {
  const endDate = new Date(`${endDateStr}T12:00:00`);
  const dayStats: DayWeeklyStat[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const targetDate = new Date(endDate);
    targetDate.setDate(endDate.getDate() - i);
    const dateStr = getTodayDateString(targetDate);
    const summary = calculateDailySummary(events, dateStr);

    dayStats.push({
      date: dateStr,
      dayShort: dayNames[targetDate.getDay()],
      dayNumber: targetDate.getDate(),
      isToday: i === 0,
      milkOz: summary.totalMilkOz,
      milkMl: summary.totalMilkMl,
      feedCount: summary.milkCount,
      sleepHours: Math.round((summary.totalSleepMinutes / 60) * 10) / 10,
      diaperCount: summary.diaperCount,
      poopCount: summary.poopedDiaperCount,
      bathCount: summary.bathCount,
    });
  }

  const totalMilkOz = Math.round(dayStats.reduce((sum, d) => sum + d.milkOz, 0) * 10) / 10;
  const totalMilkMl = Math.round(dayStats.reduce((sum, d) => sum + d.milkMl, 0));
  const avgMilkOz = Math.round((totalMilkOz / 7) * 10) / 10;

  const totalSleepHours = Math.round(dayStats.reduce((sum, d) => sum + d.sleepHours, 0) * 10) / 10;
  const avgSleepHours = Math.round((totalSleepHours / 7) * 10) / 10;

  const totalDiapers = dayStats.reduce((sum, d) => sum + d.diaperCount, 0);
  const totalPoops = dayStats.reduce((sum, d) => sum + d.poopCount, 0);
  const totalBaths = dayStats.reduce((sum, d) => sum + d.bathCount, 0);

  return {
    startDate: dayStats[0]?.date || endDateStr,
    endDate: endDateStr,
    days: dayStats,
    totalMilkOz,
    totalMilkMl,
    avgMilkOz,
    totalSleepHours,
    avgSleepHours,
    totalDiapers,
    totalPoops,
    totalBaths,
  };
}

/**
 * Generate initial realistic seed data for the current day and previous 6 days,
 * so the app feels immediately active and testable with full 24h & weekly trends.
 */
export function generateSeedEvents(referenceDateStr: string = getTodayDateString()): BabyEvent[] {
  const events: BabyEvent[] = [];
  const refDate = new Date(`${referenceDateStr}T12:00:00`);

  // Generate 7 days of realistic logs
  for (let i = 6; i >= 0; i--) {
    const curr = new Date(refDate);
    curr.setDate(refDate.getDate() - i);
    const dateStr = getTodayDateString(curr);
    const isToday = i === 0;

    // Daily schedule pattern:
    // 02:30 AM - Feeding (3 oz) + Diaper (wet)
    events.push({
      id: `seed-${dateStr}-1`,
      date: dateStr,
      timestamp: `${dateStr}T02:30:00`,
      type: 'milk',
      milk: { amountOz: 3.5, amountMl: 105, unit: 'oz', burped: true, feedType: 'bottle-formula' },
      notes: 'Night feeding, drank calmly',
    });
    events.push({
      id: `seed-${dateStr}-2`,
      date: dateStr,
      timestamp: `${dateStr}T02:45:00`,
      type: 'diaper',
      diaper: { wet: true, pooped: false, diaperType: 'wet' },
    });

    // 03:00 - 06:45 Sleep
    events.push({
      id: `seed-${dateStr}-3`,
      date: dateStr,
      timestamp: `${dateStr}T03:00:00`,
      type: 'sleep',
      sleep: { startTime: '03:00', endTime: '06:45', durationMinutes: 225 },
      notes: 'Deep crib sleep',
    });

    // 07:00 AM - Morning feeding (4 oz) & Diaper (Pooped!)
    events.push({
      id: `seed-${dateStr}-4`,
      date: dateStr,
      timestamp: `${dateStr}T07:00:00`,
      type: 'milk',
      milk: { amountOz: 4.0, amountMl: 120, unit: 'oz', burped: true, feedType: 'bottle-breastmilk' },
      notes: 'Hungry morning wake-up',
    });
    events.push({
      id: `seed-${dateStr}-5`,
      date: dateStr,
      timestamp: `${dateStr}T07:20:00`,
      type: 'diaper',
      diaper: { wet: true, pooped: true, diaperType: 'both', notes: 'Mustard yellow normal' },
    });

    // 08:30 - 10:00 Morning Nap
    events.push({
      id: `seed-${dateStr}-6`,
      date: dateStr,
      timestamp: `${dateStr}T08:30:00`,
      type: 'sleep',
      sleep: { startTime: '08:30', endTime: '10:00', durationMinutes: 90 },
      notes: 'Morning bassinet nap',
    });

    // 10:15 AM - Milk (3.5 oz)
    events.push({
      id: `seed-${dateStr}-7`,
      date: dateStr,
      timestamp: `${dateStr}T10:15:00`,
      type: 'milk',
      milk: { amountOz: 3.5, amountMl: 105, unit: 'oz', burped: true, feedType: 'bottle-formula' },
    });

    // 10:30 AM - Diaper
    events.push({
      id: `seed-${dateStr}-8`,
      date: dateStr,
      timestamp: `${dateStr}T10:30:00`,
      type: 'diaper',
      diaper: { wet: true, pooped: false, diaperType: 'wet' },
    });

    // 12:45 - 14:15 Afternoon Nap
    events.push({
      id: `seed-${dateStr}-9`,
      date: dateStr,
      timestamp: `${dateStr}T12:45:00`,
      type: 'sleep',
      sleep: { startTime: '12:45', endTime: '14:15', durationMinutes: 90 },
    });

    // 14:30 PM - Milk (4.5 oz) & Diaper (Pooped)
    events.push({
      id: `seed-${dateStr}-10`,
      date: dateStr,
      timestamp: `${dateStr}T14:30:00`,
      type: 'milk',
      milk: { amountOz: 4.5, amountMl: 135, unit: 'oz', burped: true, feedType: 'bottle-formula' },
    });
    events.push({
      id: `seed-${dateStr}-11`,
      date: dateStr,
      timestamp: `${dateStr}T14:50:00`,
      type: 'diaper',
      diaper: { wet: true, pooped: true, diaperType: 'both' },
    });

    // For non-today or past days, add evening bath, feeds and night bedtime
    // Bath: every other day or today
    if (i % 2 === 0 || isToday) {
      events.push({
        id: `seed-${dateStr}-bath`,
        date: dateStr,
        timestamp: `${dateStr}T18:30:00`,
        type: 'bath',
        bath: { time: '18:30', durationMinutes: 15, bathNotes: 'Warm lavender bath, loved the warm water' },
      });
    }

    // 19:00 Bedtime feed (5.0 oz max)
    events.push({
      id: `seed-${dateStr}-12`,
      date: dateStr,
      timestamp: `${dateStr}T19:00:00`,
      type: 'milk',
      milk: { amountOz: 5.0, amountMl: 150, unit: 'oz', burped: true, feedType: 'bottle-formula' },
      notes: 'Full bedtime bottle',
    });

    // 19:30 Bedtime diaper
    events.push({
      id: `seed-${dateStr}-13`,
      date: dateStr,
      timestamp: `${dateStr}T19:30:00`,
      type: 'diaper',
      diaper: { wet: true, pooped: false, diaperType: 'wet' },
    });

    // 20:00 - 23:30 Night Sleep interval
    events.push({
      id: `seed-${dateStr}-14`,
      date: dateStr,
      timestamp: `${dateStr}T20:00:00`,
      type: 'sleep',
      sleep: { startTime: '20:00', endTime: '23:30', durationMinutes: 210 },
      notes: 'Fell asleep smoothly after swaddle',
    });
  }

  return events;
}
