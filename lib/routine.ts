import type { Habit } from './habitsApi';

export function shift(day: string, offset: number) {
  return new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);
}

export function dateLabel(day: string, options: Intl.DateTimeFormatOptions) {
  return new Date(day + 'T12:00:00').toLocaleDateString('en-US', options);
}

export function checked(h: Habit, day: string) {
  if (h.completionDates) return h.completionDates.includes(day);
  if (!h.lastCompletedOn) return false;
  const gap = (Date.parse(h.lastCompletedOn) - Date.parse(day)) / 86400000;
  return gap >= 0 && gap < Math.max(1, h.streak);
}

export function due(h: Habit, day: string) {
  if (checked(h, day)) return true;
  const start = (h.startDate || h.createdAt).slice(0, 10);
  const age = (Date.parse(day) - Date.parse(start)) / 86400000;
  if (age < 0) return false;
  if (h.frequency === 'weekly') return age % 7 === 0;
  if (h.frequency === 'custom' && h.customFrequency?.type === 'every_x_days')
    return age % h.customFrequency.value === 0;
  return true;
}

export function summary(habits: Habit[], day: string) {
  const list = habits.filter(h => due(h, day));
  const done = list.filter(h => checked(h, day)).length;
  return { day, list, done, rate: list.length ? Math.round(done * 100 / list.length) : 0 };
}
