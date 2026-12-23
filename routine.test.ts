import { checked, due, shift, summary } from './lib/routine';
import type { Habit } from './lib/habitsApi';
import { localDay, toggleDay } from './backend/src/utils/checkins';

const habit: Habit = {
  id: 'one', userId: 'test', name: 'Walk', startDate: '2024-02-28', category: 'Health',
  createdAt: '2024-02-28', updatedAt: '2024-02-28', frequency: 'daily', streak: 0,
};

test('local midnight respects fractional time zones and year boundaries', () => {
  const now = Date.parse('2025-01-01T00:01:00Z');
  expect(localDay(480, now)).toBe('2024-12-31');
  expect(localDay(-330, now)).toBe('2025-01-01');
  expect(shift('2024-03-01', -1)).toBe('2024-02-29');
});

test('legacy history is preserved across completion, undo and gaps', () => {
  const legacy = { ...habit, lastCompletedOn: '2024-02-29', streak: 2 };
  expect(checked(legacy, '2024-02-28')).toBe(true);
  const done = toggleDay(legacy, '2024-03-01');
  expect(done.streak).toBe(3);
  const undone = toggleDay(done, '2024-03-01');
  expect(undone.lastCompletedOn).toBe('2024-02-29');
  expect(undone.streak).toBe(2);
  const later = toggleDay(undone, '2024-03-05');
  expect(later.streak).toBe(1);
  expect(later.completionDates).toEqual(['2024-02-28', '2024-02-29', '2024-03-05']);
});

test('first check-in can be fully undone', () => {
  const day = '2024-03-01';
  expect(toggleDay(toggleDay(habit, day), day)).toEqual({
    streak: 0, lastCompletedOn: null, completionDates: [],
  });
});

test('weekly and interval habits contribute only on scheduled days', () => {
  const weekly = { ...habit, frequency: 'weekly' as const };
  expect(due(weekly, '2024-02-21')).toBe(false);
  expect(due(weekly, '2024-03-06')).toBe(true);
  const interval = { ...habit, frequency: 'custom' as const,
    customFrequency: { type: 'every_x_days' as const, value: 2 } };
  expect(due(interval, '2024-02-29')).toBe(false);
  expect(due(interval, '2024-03-01')).toBe(true);
  const daily = { ...habit, completionDates: ['2024-02-29', '2024-03-02'] };
  expect(summary([daily, weekly, interval], '2024-02-29').rate).toBe(100);
  expect(summary([daily, weekly, interval], '2024-03-01').rate).toBe(0);
  expect(summary([], '2024-03-01').rate).toBe(0);
});

test('streaks count consecutive scheduled weeks', () => {
  const weekly = { ...habit, frequency: 'weekly' };
  const first = toggleDay(weekly, '2024-02-28');
  const second = toggleDay({ ...weekly, ...first }, '2024-03-06');
  expect(second.streak).toBe(2);
  expect(toggleDay({ ...weekly, ...second }, '2024-03-20').streak).toBe(1);
});
