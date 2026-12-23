type RecordState = {
  lastCompletedOn?: string | null;
  completionDates?: string[];
  streak: number;
  rewardedOn?: string;
  frequency?: string;
  customFrequency?: { type: string; value: number };
};

function shift(date: string, days: number) {
  return new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10);
}

export function localDay(offset?: number, now = Date.now()) {
  const minutes = Number.isInteger(offset) && Math.abs(offset!) <= 840
    ? offset! : new Date(now).getTimezoneOffset();
  return new Date(now - minutes * 60000).toISOString().slice(0, 10);
}

export function toggleDay(habit: RecordState, today: string) {
  const dates = new Set(habit.completionDates);
  // Legacy documents only record the most recent consecutive run.
  if (habit.lastCompletedOn && !habit.completionDates) {
    for (let i = 0; i < Math.max(1, Math.min(36500, habit.streak)); i++) {
      dates.add(shift(habit.lastCompletedOn, -i));
    }
  }
  if (dates.has(today)) dates.delete(today);
  else dates.add(today);
  const completionDates = Array.from(dates).sort();
  const lastCompletedOn = completionDates[completionDates.length - 1] || null;
  const interval = habit.frequency === 'weekly' ? 7 :
    habit.frequency === 'custom' && habit.customFrequency?.type === 'every_x_days'
      ? Math.max(1, habit.customFrequency.value) : 1;
  let streak = 0;
  while (lastCompletedOn && dates.has(shift(lastCompletedOn, -streak * interval))) streak++;
  return { completionDates, lastCompletedOn, streak };
}
