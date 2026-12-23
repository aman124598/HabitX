import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHabitTimer } from '../../hooks/useHabitTimer';
import { useHabits } from '../../hooks/useHabits';
import { Habit } from '../../lib/habitsApi';
import { getCategoryColor, getCategoryIcon, getFrequencyDisplay } from '../../lib/habitUtils';
import { checked, due, dateLabel } from '../../lib/routine';
import { useTheme } from '../../lib/themeContext';
import { getErrorMessage } from '../../lib/errorMessage';

export default function HabitCard({ habit: h, day, onEdit }: { habit: Habit; day: string; onEdit: () => void }) {
  const { colors: c, isDark } = useTheme();
  const { today, pending, toggleHabit, confirmDelete, addNote } = useHabits();
  const timer = useHabitTimer(h.id);
  const [open, expand] = useState(false);
  const [text, type] = useState('');
  const done = checked(h, day);
  const busy = pending.includes(h.id) || pending.includes('*');
  const live = today === day;
  const available = live && due(h, day);
  const accent = isDark ? '#70E2C6' : c.brand.primary;
  const color = getCategoryColor(h.category);
  const muted = { color: c.text.secondary, fontSize: 13 };
  const ink = { color: c.text.primary };

  async function submit() {
    try { await addNote(h.id, text.trim()); type(''); }
    catch (e) { Alert.alert('Could not save note', getErrorMessage(e, 'Please try again.')); }
  }

  async function runTimerAction(action: () => Promise<void>, title: string) {
    try {
      await action();
    } catch (error) {
      Alert.alert(title, getErrorMessage(error, 'Please try again.'));
    }
  }

  return <View style={[s.card, { backgroundColor: c.card.background, borderColor: done ? accent : c.border.light }]}>
    <View style={s.row}>
      <Pressable accessibilityState={{ expanded: open }} onPress={() => expand(!open)} style={[s.row, { flex: 1 }]}>
        <View style={[s.icon, { backgroundColor: color + '20' }]}>
          <Ionicons name={getCategoryIcon(h.category) as keyof typeof Ionicons.glyphMap} size={21} color={color} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[s.name, ink]}>{h.name}</Text>
          <Text style={muted}>{h.goal || h.category} · {getFrequencyDisplay(h.frequency, h.customFrequency)}</Text>
        </View>
      </Pressable>
      {available && !done && <Pressable accessibilityLabel={timer.isRunning ? 'Pause timer' : 'Start timer'}
        onPress={() => { void runTimerAction(timer.isRunning ? timer.stop : timer.start, `Could not ${timer.isRunning ? 'stop' : 'start'} timer`); }}
        onLongPress={() => Alert.alert('Reset today’s timer?', h.name, [{ text: 'Cancel' }, { text: 'Reset', onPress: () => { void runTimerAction(timer.reset, 'Could not reset timer'); } }])}
        style={s.icon}>
        <Ionicons name={timer.isRunning ? 'pause' : 'timer-outline'} color={timer.isRunning ? accent : c.text.secondary} size={22} />
      </Pressable>}
      <Pressable accessibilityRole="checkbox" accessibilityLabel={h.name} accessibilityState={{ checked: done, disabled: !available || busy }}
        disabled={!available || busy} onPress={() => toggleHabit(h.id)} style={s.icon}>
        <Ionicons name={busy ? 'ellipsis-horizontal' : done ? 'checkmark-circle' : 'ellipse-outline'}
          size={32} color={done ? accent : c.text.tertiary} />
      </Pressable>
    </View>
    <Pressable style={s.row} onPress={() => expand(!open)}>
      <Text style={[muted, { flex: 1 }]}>{live ? (available ? h.streak + (h.frequency === 'daily' ? ' day streak' : ' in a row') : 'Not scheduled today') : done ? 'Completed' : 'Missed'}
        {live && timer.elapsed > 0 ? '   ·   ' + timer.display : ''}</Text>
      <Text style={muted}>{open ? 'Close' : 'Details'}</Text>
      <Ionicons name={open ? 'chevron-up' : 'chevron-down'} color={c.text.secondary} />
    </Pressable>
    {open && <>
      <Text style={muted}>{h.category} · Started {dateLabel(h.startDate, { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
      {!!h.description && <Text style={ink}>{h.description}</Text>}
      <Text style={[s.name, ink]}>Journal</Text>
      {live && <View style={s.row}>
        <TextInput multiline maxLength={500} editable={!busy} placeholder="What helped today?" placeholderTextColor={c.text.secondary}
          style={[s.input, ink, { backgroundColor: c.background.tertiary }]} value={text} onChangeText={type} />
        <Pressable accessibilityLabel="Save note" disabled={!text.trim() || busy} onPress={submit} style={s.icon}>
          <Ionicons name="arrow-up-circle" size={32} color={text.trim() ? accent : c.text.tertiary} />
        </Pressable>
      </View>}
      {[...(h.notes ?? [])].reverse().map((n, i) => <View key={i}>
        <Text style={muted}>{new Date(n.createdAt).toLocaleDateString()}</Text>
        <Text style={ink}>{n.text}</Text>
      </View>)}
      {live && <View style={s.row}>
        <Pressable disabled={busy} onPress={onEdit} style={s.action}><Text style={{ color: accent }}>Edit habit</Text></Pressable>
        <Pressable disabled={busy} onPress={() => confirmDelete(h.id)} style={s.action}><Text style={{ color: c.status.error }}>Delete</Text></Pressable>
      </View>}
    </>}
  </View>;
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 20, padding: 15, gap: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 17, fontWeight: '700' },
  icon: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  input: { flex: 1, padding: 12, borderRadius: 12 },
  action: { flex: 1, alignItems: 'center', padding: 12 },
});
