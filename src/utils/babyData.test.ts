import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ozToMl,
  mlToOz,
  validateMilkAmount,
  calculateDurationMinutes,
  formatMinutes,
  format12Hour,
  calculateDailySummary,
  calculateWeeklySummary,
  MAX_MILK_OZ,
  MAX_MILK_ML,
} from './babyData';
import { BabyEvent } from '../types/baby';

test('milk conversions obey bounds and standard baby bottle scales', () => {
  assert.equal(ozToMl(0), 0);
  assert.equal(ozToMl(1), 30);
  assert.equal(ozToMl(3), 90);
  assert.equal(ozToMl(4), 120);
  assert.equal(ozToMl(5), 160); // Max 5 oz mapped to 160 ml ceiling
  assert.equal(ozToMl(6), 160); // Capped at max 160

  assert.equal(mlToOz(0), 0);
  assert.equal(mlToOz(30), 1.0);
  assert.equal(mlToOz(60), 2.0);
  assert.equal(mlToOz(120), 4.0);
  assert.equal(mlToOz(160), 5.0); // Capped at 5.0 oz
  assert.equal(mlToOz(200), 5.0);
});

test('milk amount validation rejects amounts over 5 oz or 160 ml or non-positive numbers', () => {
  // Valid oz
  assert.equal(validateMilkAmount(0.5, 'oz').valid, true);
  assert.equal(validateMilkAmount(3.5, 'oz').valid, true);
  assert.equal(validateMilkAmount(5.0, 'oz').valid, true);

  // Invalid oz (> 5.0 oz)
  assert.equal(validateMilkAmount(5.1, 'oz').valid, false);
  assert.equal(validateMilkAmount(0, 'oz').valid, false);
  assert.equal(validateMilkAmount(-1, 'oz').valid, false);

  // Valid ml
  assert.equal(validateMilkAmount(15, 'ml').valid, true);
  assert.equal(validateMilkAmount(120, 'ml').valid, true);
  assert.equal(validateMilkAmount(160, 'ml').valid, true);

  // Invalid ml (> 160 ml)
  assert.equal(validateMilkAmount(161, 'ml').valid, false);
  assert.equal(validateMilkAmount(200, 'ml').valid, false);
  assert.equal(validateMilkAmount(0, 'ml').valid, false);
});

test('calculateDurationMinutes handles same-day intervals and midnight crossing', () => {
  assert.equal(calculateDurationMinutes('08:00', '09:30'), 90);
  assert.equal(calculateDurationMinutes('13:15', '14:45'), 90);
  assert.equal(calculateDurationMinutes('23:00', '01:30'), 150); // crosses midnight
  assert.equal(calculateDurationMinutes('22:45', '06:15'), 450); // crosses midnight
});

test('formatMinutes outputs human-readable hours and minutes', () => {
  assert.equal(formatMinutes(0), '0m');
  assert.equal(formatMinutes(45), '45m');
  assert.equal(formatMinutes(60), '1h');
  assert.equal(formatMinutes(125), '2h 5m');
});

test('format12Hour formats 24h string properly', () => {
  assert.equal(format12Hour('00:00'), '12:00 AM');
  assert.equal(format12Hour('08:05'), '8:05 AM');
  assert.equal(format12Hour('12:00'), '12:00 PM');
  assert.equal(format12Hour('15:30'), '3:30 PM');
  assert.equal(format12Hour('23:59'), '11:59 PM');
});

test('calculateDailySummary aggregates milk, burp %, sleep, diapers, poops and baths correctly', () => {
  const events: BabyEvent[] = [
    {
      id: '1',
      date: '2026-12-02',
      timestamp: '2026-12-02T08:00:00',
      type: 'milk',
      milk: { amountOz: 4.0, amountMl: 120, unit: 'oz', burped: true },
    },
    {
      id: '2',
      date: '2026-12-02',
      timestamp: '2026-12-02T08:30:00',
      type: 'diaper',
      diaper: { wet: true, pooped: true, diaperType: 'both' },
    },
    {
      id: '3',
      date: '2026-12-02',
      timestamp: '2026-12-02T09:00:00',
      type: 'sleep',
      sleep: { startTime: '09:00', endTime: '10:30', durationMinutes: 90 },
    },
    {
      id: '4',
      date: '2026-12-02',
      timestamp: '2026-12-02T12:00:00',
      type: 'milk',
      milk: { amountOz: 3.5, amountMl: 105, unit: 'oz', burped: false },
    },
    {
      id: '5',
      date: '2026-12-02',
      timestamp: '2026-12-02T12:20:00',
      type: 'diaper',
      diaper: { wet: true, pooped: false, diaperType: 'wet' },
    },
    {
      id: '6',
      date: '2026-12-02',
      timestamp: '2026-12-02T18:00:00',
      type: 'bath',
      bath: { time: '18:00', durationMinutes: 20 },
    },
  ];

  const summary = calculateDailySummary(events, '2026-12-02');
  assert.equal(summary.totalMilkOz, 7.5);
  assert.equal(summary.totalMilkMl, 225);
  assert.equal(summary.milkCount, 2);
  assert.equal(summary.burpedCount, 1);
  assert.equal(summary.burpedPercent, 50); // 1 out of 2 = 50%
  assert.equal(summary.totalSleepMinutes, 90);
  assert.equal(summary.sleepFormatted, '1h 30m');
  assert.equal(summary.diaperCount, 2);
  assert.equal(summary.wetDiaperCount, 2);
  assert.equal(summary.poopedDiaperCount, 1);
  assert.equal(summary.bathCount, 1);
});

test('calculateWeeklySummary aggregates 7 days correctly', () => {
  const events: BabyEvent[] = [
    {
      id: '1',
      date: '2026-12-02',
      timestamp: '2026-12-02T08:00:00',
      type: 'milk',
      milk: { amountOz: 4.0, amountMl: 120, unit: 'oz', burped: true },
    },
    {
      id: '2',
      date: '2026-12-01',
      timestamp: '2026-12-01T08:00:00',
      type: 'milk',
      milk: { amountOz: 3.0, amountMl: 90, unit: 'oz', burped: true },
    },
  ];

  const weekly = calculateWeeklySummary(events, '2026-12-02');
  assert.equal(weekly.days.length, 7);
  assert.equal(weekly.totalMilkOz, 7.0);
  assert.equal(weekly.totalMilkMl, 210);
});
