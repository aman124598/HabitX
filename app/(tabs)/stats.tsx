import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useHabits } from '../../hooks/useHabits';
import { Habit } from '../../lib/habitsApi';
import { ThemedText } from '../../components/Themed';
import { useTheme } from '../../lib/themeContext';
import { dateLabel, shift, summary, checked } from '../../lib/routine';
import { getTodayTotalForHabits, getWeeklyLogs, formatElapsed } from '../../lib/timerStorage';

export default function StatsTab() {
  const { habits, today, xp, offline, refresh, loading } = useHabits();
  const { colors: c, isDark } = useTheme();
  const [period, setPeriod] = useState(7);
  const [selected, inspect] = useState<string | null>(null);
  const days = Array.from({ length: period }, (_, i) => summary(habits, shift(today, i + 1 - period)));
  const detail = days.find(d => d.day === selected) ?? days[period - 1];
  const done = days.reduce((n, d) => n + d.done, 0);
  const total = days.reduce((n, d) => n + d.list.length, 0);
  const perfect = days.filter(d => d.rate === 100).length;
  const accent = isDark ? '#70E2C6' : c.brand.primary;
  const ink = { color: c.text.primary };
  const muted = { color: c.text.secondary, fontSize: 13 };
  const card = [styles.panel, { backgroundColor: c.card.background, borderColor: c.border.light }];
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.background.primary }}>
    <ScrollView contentContainerStyle={styles.page} refreshControl={
      <RefreshControl refreshing={loading} onRefresh={() => { refresh(); xp.refresh(); }} />}>
      <Text style={[styles.title, ink]}>Insights</Text>
      {offline && <Text style={muted}>Showing saved progress. Pull down to retry.</Text>}
      <View style={[styles.panel, { backgroundColor: '#103D41', borderColor: '#103D41' }]}>
        <View style={styles.row}>
          <Text style={styles.white}>Level {xp.level}</Text>
          <Text style={styles.white}>{xp.totalXP} XP</Text>
        </View>
        <View style={{ backgroundColor: '#FFFFFF26', borderRadius: 8 }}>
          <View style={{ height: 8, borderRadius: 8, backgroundColor: '#CDFAA6', width: `${xp.progressToNextLevel}%` }} />
        </View>
        <Text style={{ color: '#B5EADA' }}>{xp.xpForNextLevel - xp.totalXP} XP to level {xp.level + 1}</Text>
      </View>
      <View style={card}>
        <View style={styles.row}>
          <Text style={[styles.heading, ink]}>Consistency</Text>
          {[7, 28].map(n => <Pressable key={n} onPress={() => { setPeriod(n); inspect(null); }}
            style={{ padding: 10, borderRadius: 12, backgroundColor: period === n ? accent + '22' : 'transparent' }}>
            <Text style={{ color: period === n ? accent : c.text.secondary }}>{n} days</Text>
          </Pressable>)}
        </View>
        <Text style={[styles.title, ink]}>{total ? Math.round(100 * done / total) + '%' : '—'}</Text>
        <Text style={muted}>{done} of {total} check-ins  ·  {perfect} perfect days</Text>
        {Array.from({ length: period / 7 }, (_, week) =>
          <View key={week} style={styles.row}>
            {days.slice(week * 7, week * 7 + 7).map(d =>
              <Pressable accessibilityLabel={d.day + ', ' + d.rate + '%'} key={d.day} onPress={() => inspect(d.day)}
                style={[styles.cell, { borderColor: detail.day === d.day ? accent : 'transparent',
                  backgroundColor: d.rate ? accent + (d.rate === 100 ? '62' : '25') : c.background.tertiary }]}>
                <Text style={ink}>{Number(d.day.slice(-2))}</Text>
                <View style={{ height: 3, borderRadius: 3, backgroundColor: accent, width: `${d.rate}%` }} />
              </Pressable>)}
          </View>)}
        <Text style={[styles.heading, ink]}>{dateLabel(detail.day, { weekday: 'short', month: 'short', day: 'numeric' })} · {detail.done}/{detail.list.length}</Text>
        {detail.list.map(h => <View key={h.id} style={styles.row}>
          <Text style={[ink, { flex: 1 }]}>{h.name}</Text>
          <Text style={muted}>{checked(h, detail.day) ? 'Done' : detail.day === today ? 'Open' : 'Missed'}</Text>
        </View>)}
        <Text style={muted}>Older records only include the last known streak. Earlier check-ins may be missing.</Text>
      </View>
      <View style={card}>
        <Text style={[styles.heading, ink]}>Habit breakdown</Text>
        {!habits.length && <Text style={muted}>Add a habit to see its progress here.</Text>}
        {habits.map(h => {
          const scheduled = days.filter(d => d.list.includes(h));
          const count = scheduled.filter(d => checked(h, d.day)).length;
          return <View key={h.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={ink}>{h.name}</Text>
              <Text style={muted}>{h.streak} check-ins in last streak</Text>
            </View>
            <Text style={{ color: accent, fontWeight: '700' }}>{count} / {scheduled.length}</Text>
          </View>;
        })}
      </View>
      {!!habits.length && <TimeInsightsCard habits={habits} />}
    </ScrollView>
  </SafeAreaView>;
}

function TimeInsightsCard({ habits }: { habits: Habit[] }) {
  const { colors, isDark } = useTheme();
  const [todayTotal, setTodayTotal] = useState(0);
  const [perHabit, setPerHabit] = useState<{ habitId: string; elapsed: number }[]>([]);
  const [weeklyData, setWeeklyData] = useState<{ date: string; elapsed: number }[]>([]);

  // Load timer data
  useFocusEffect(useCallback(() => {
    if (habits.length === 0) return;

    const loadData = async () => {
      const habitIds = habits.map(h => h.id);
      const todayResult = await getTodayTotalForHabits(habitIds);
      setTodayTotal(todayResult.total);
      setPerHabit(todayResult.perHabit.filter(p => p.elapsed > 0));

      // Get weekly data for the first habit with time, or aggregate
      let weekAgg: Record<string, number> = {};
      for (const hid of habitIds) {
        const logs = await getWeeklyLogs(hid);
        for (const entry of logs) {
          weekAgg[entry.date] = (weekAgg[entry.date] || 0) + entry.elapsed;
        }
      }
      const weekArr = Object.entries(weekAgg)
        .map(([date, elapsed]) => ({ date, elapsed }))
        .sort((a, b) => a.date.localeCompare(b.date));
      setWeeklyData(weekArr);
    };

    loadData();
    const timer = setInterval(loadData, 15000);
    return () => clearInterval(timer);
  }, [habits]));

  const maxWeekly = Math.max(...weeklyData.map(d => d.elapsed), 1);
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <View style={[styles.timeCard, { backgroundColor: colors.card.background, borderColor: colors.border.light }]}>
      <View style={styles.timeHeader}>
        <View>
          <ThemedText variant="primary" weight="bold" size="lg">
            Time Tracking
          </ThemedText>
          <ThemedText variant="tertiary" size="xs">
            Today's focus time
          </ThemedText>
        </View>
        <View style={[styles.timeBadge, { backgroundColor: 'rgba(8,121,107,0.12)' }]}>
          <Ionicons name="timer-outline" size={16} color={isDark ? '#70E2C6' : colors.brand.primary} />
          <ThemedText weight="bold" size="base" style={{ color: (isDark ? '#70E2C6' : colors.brand.primary), marginLeft: 6 }}>
            {formatElapsed(todayTotal)}
          </ThemedText>
        </View>
      </View>

      {/* Per-habit breakdown */}
      {perHabit.length > 0 && (
        <View style={styles.timeBreakdown}>
          {perHabit.map(({ habitId, elapsed }) => {
            const habit = habits.find(h => h.id === habitId);
            if (!habit) return null;
            return (
              <View key={habitId} style={styles.timeBreakdownRow}>
                <ThemedText variant="secondary" size="sm" numberOfLines={1} style={{ flex: 1 }}>
                  {habit.name}
                </ThemedText>
                <ThemedText variant="primary" weight="semibold" size="sm" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatElapsed(elapsed)}
                </ThemedText>
              </View>
            );
          })}
        </View>
      )}

      {/* 7-day bar chart */}
      {weeklyData.length > 0 && (
        <View style={styles.timeChart}>
          <ThemedText variant="tertiary" size="xs" style={{ marginBottom: 8 }}>
            Last 7 days
          </ThemedText>
          <View style={styles.timeChartBars}>
            {weeklyData.map((entry, i) => {
              const height = entry.elapsed > 0 ? Math.max(6, (entry.elapsed / maxWeekly) * 60) : 4;
              const dayOfWeek = new Date(entry.date).getUTCDay();
              const label = dayLabels[(dayOfWeek + 6) % 7]; // Adjust to Mon=0
              return (
                <View key={entry.date} style={styles.timeChartBarCol}>
                  <View
                    style={[
                      styles.timeChartBar,
                      {
                        height,
                        backgroundColor: entry.elapsed > 0
                          ? (isDark ? '#70E2C6' : colors.brand.primary)
                          : isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                      },
                    ]}
                  />
                  <ThemedText variant="tertiary" size="xs" style={{ marginTop: 4, fontSize: 9 }}>
                    {label}
                  </ThemedText>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {todayTotal === 0 && perHabit.length === 0 && (
        <View style={styles.timeEmpty}>
          <Ionicons name="timer-outline" size={32} color={colors.text.tertiary} />
          <ThemedText variant="tertiary" size="sm" style={{ marginTop: 8, textAlign: 'center' }}>
            Tap the timer on a habit{"\n"}to start tracking time
          </ThemedText>
        </View>
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  page: { padding: 18, paddingBottom: 96, gap: 16, width: '100%', maxWidth: 760, alignSelf: 'center' },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -1 },
  heading: { fontSize: 18, fontWeight: '700', flexShrink: 1 },
  white: { color: 'white', fontSize: 20, fontWeight: '700' },
  panel: { padding: 18, borderWidth: 1, borderRadius: 22, gap: 13 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 8, gap: 4, borderRadius: 10, borderWidth: 1 },
  timeCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  timeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  timeBreakdown: {
    marginBottom: 12,
  },
  timeBreakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  timeChart: {
    marginTop: 4,
  },
  timeChartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 80,
    paddingTop: 12,
  },
  timeChartBarCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  timeChartBar: {
    width: 18,
    borderRadius: 4,
    minHeight: 4,
  },
  timeEmpty: {
    alignItems: 'center',
    paddingVertical: 20,
  },
});
