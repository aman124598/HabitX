import React, { useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useHabits } from '../../hooks/useHabits';
import { useAuth } from '../../lib/authContext';
import { useTheme } from '../../lib/themeContext';
import { checked, dateLabel, shift, summary } from '../../lib/routine';
import { Habit, CreateHabitData } from '../../lib/habitsApi';
import FullScreenHabitForm from '../../components/habits/FullScreenHabitForm';
import HabitCard from '../../components/habits/HabitCard';

export default function HomeTab() {
  const { habits, today, xp, loading, refresh, offline, addHabit, updateHabit } = useHabits();
  const { user } = useAuth();
  const { colors: c, isDark, setThemeMode } = useTheme();
  const router = useRouter();
  const [selection, select] = useState<string | null>(null);
  const [editor, edit] = useState<Habit | 'new' | null>(null);
  const [filter, filterBy] = useState('Due');
  const [query, search] = useState('');
  const [searching, showSearch] = useState(false);
  const day = selection ?? today;
  const live = day === today;
  const { list, done, rate } = summary(habits, day);
  const days = Array.from({ length: 7 }, (_, i) => shift(today, i - 6));
  const library = filter === 'Library';
  const visible = (library ? habits : list).filter(h =>
    (library || filter === 'Due' || checked(h, day) === (filter === 'Done')) &&
    [h.name, h.goal, h.category, h.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const ink = { color: c.text.primary };
  const muted = { color: c.text.secondary };
  const accent = isDark ? '#70E2C6' : c.brand.primary;

  async function save(data: CreateHabitData) {
    try {
      if (editor && editor !== 'new') await updateHabit(editor.id, data);
      else { await addHabit(data); select(null); filterBy('Due'); }
      search('');
      edit(null);
    } catch (e) { Alert.alert('Could not save habit', (e as Error).message); }
  }

  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.background.primary }}>
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={accent} />}>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={[s.kicker, { color: accent }]}>{dateLabel(day, { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}</Text>
          <Text style={[s.title, ink]}>{live ? 'Today' : 'Day review'}</Text>
        </View>
        <Pressable style={s.icon} accessibilityLabel="Switch theme" onPress={() => setThemeMode(isDark ? 'light' : 'dark')}>
          <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} color={c.text.primary} size={21} />
        </Pressable>
        <Pressable accessibilityLabel="Profile and settings" onPress={() => router.navigate('/(tabs)/settings')}
          style={[s.icon, { backgroundColor: c.background.tertiary }]}>
          <Text style={[s.bold, ink]}>{user?.username?.slice(0, 2).toUpperCase() || 'HX'}</Text>
        </Pressable>
      </View>
      {offline && <Pressable onPress={refresh}><Text style={muted}>Sync failed. Showing saved data. Tap to retry.</Text></Pressable>}
      <LinearGradient colors={['#103D41', '#095E55']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
        <View style={s.row}>
          <Text style={[s.kicker, { color: '#ACEAD6', flex: 1 }]}>DAILY PROGRESS</Text>
          <Pressable onPress={() => router.navigate('/(tabs)/stats')}>
            <Text style={{ color: '#D5F8B9', fontWeight: '700' }}>{xp.lastXPGain ? '+' + xp.lastXPGain + ' XP' : 'Level ' + xp.level}  ↗</Text>
          </Pressable>
        </View>
        <View style={s.row}>
          <Text style={s.score}>{rate}%</Text>
          <Text style={{ color: '#DBF2ED' }}>{done} of {list.length} complete</Text>
        </View>
        <View style={s.track}><View style={[s.fill, { width: `${rate}%` }]} /></View>
        <View style={s.row}>
          {days.map(d => {
            const active = day === d;
            const result = summary(habits, d);
            const color = active ? '#123937' : '#F5FFFC';
            return <Pressable key={d} accessibilityLabel={d} accessibilityState={{ selected: active }}
              onPress={() => { select(d === today ? null : d); filterBy('Due'); }}
              style={[s.date, active && { backgroundColor: '#CDFAA6' }]}>
              <Text style={{ color, fontSize: 11 }}>{dateLabel(d, { weekday: 'short' })}</Text>
              <Text style={[s.bold, { color }]}>{Number(d.slice(-2))}</Text>
              <View style={[s.dot, { backgroundColor: result.done ? color : 'transparent' }]} />
            </Pressable>;
          })}
        </View>
      </LinearGradient>
      <View style={s.row}>
        <Text style={[ink, s.heading]}>{library ? 'All habits' : 'Your routine'}</Text>
        <Pressable style={s.icon} accessibilityLabel="Search habits" onPress={() => { search(''); showSearch(!searching); }}>
          <Ionicons name={searching ? 'close' : 'search-outline'} size={22} color={c.text.primary} />
        </Pressable>
        <Pressable onPress={() => edit('new')} style={[s.add, { backgroundColor: c.brand.primary }]}>
          <Text style={{ color: 'white', fontWeight: '700' }}>＋ New habit</Text>
        </Pressable>
      </View>
      {searching && <TextInput autoFocus value={query} onChangeText={search} placeholder="Search by habit, goal or category"
        placeholderTextColor={c.text.secondary} style={[s.add, ink, { backgroundColor: c.background.tertiary }]} />}
      <View style={s.row}>
        {['Due', 'Open', 'Done', 'Library'].map(f => <Pressable key={f} accessibilityState={{ selected: f === filter }}
          onPress={() => { filterBy(f); if (f === 'Library') select(null); }}
          style={[s.tab, { borderBottomColor: filter === f ? accent : c.border.light }]}>
          <Text style={{ color: filter === f ? accent : c.text.secondary, fontWeight: '600' }}>{f}</Text>
        </Pressable>)}
      </View>
      {!live && <Pressable onPress={() => select(null)}><Text style={muted}>Read-only history  ·  Return to today →</Text></Pressable>}
      {visible.map(h => <HabitCard key={h.id + today + (h.lastCompletedOn || '')} habit={h} day={day} onEdit={() => edit(h)} />)}
      {!loading && !visible.length && <View style={s.empty}>
        <Ionicons name="leaf-outline" size={36} color={accent} />
        <Text style={[s.bold, ink]}>{!habits.length ? 'Start with one small habit' : filter === 'Open' && !query && list.length > 0 ? 'All caught up' : 'No habits in this view'}</Text>
        <Pressable onPress={() => habits.length ? (filterBy('Library'), select(null), search('')) : edit('new')}>
          <Text style={{ color: accent }}>{habits.length ? 'Browse all habits' : 'Create your first habit →'}</Text>
        </Pressable>
      </View>}
    </ScrollView>
    {editor && <FullScreenHabitForm visible onCancel={() => edit(null)} onSubmit={save}
      initial={editor === 'new' ? undefined : {
        name: editor.name, goal: editor.goal, description: editor.description, category: editor.category,
        startDate: editor.startDate, frequency: editor.frequency, customFrequency: editor.customFrequency,
      }} />}
  </SafeAreaView>;
}

const s = StyleSheet.create({
  page: { padding: 18, paddingBottom: 108, gap: 14, width: '100%', maxWidth: 760, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 34, letterSpacing: -1, fontWeight: '800' },
  heading: { flex: 1, fontSize: 21, fontWeight: '700' },
  bold: { fontWeight: '700', fontSize: 16 },
  kicker: { fontSize: 11, letterSpacing: 1.6, fontWeight: '700' },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  hero: { padding: 18, borderRadius: 25, gap: 12 },
  score: { fontSize: 43, letterSpacing: -2, fontWeight: '800', color: 'white', flex: 1 },
  track: { height: 7, backgroundColor: '#FFFFFF2A', borderRadius: 8, marginBottom: 5 },
  fill: { height: 7, backgroundColor: '#CDFAA6', borderRadius: 8 },
  date: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 8, borderRadius: 14 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  add: { padding: 12, borderRadius: 14 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 2 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 30 },
});
