import { stopTimer } from '../lib/timerStorage';
import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { Habit, CreateHabitData } from '../lib/habitsApi';
import { useXP } from './useXP';
import { getToday } from '../lib/dateHelper';

function useStore(account: string) {
  const key = '@habitx_habits_cache:' + account;
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [today, setToday] = useState(getToday);
  const xp = useXP();
  const version = useRef(0);
  const busy = useRef(new Set<string>());
  const [pending, setPending] = useState<string[]>([]);
  const resync = useRef(false);
  const ready = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current.size) { resync.current = true; return; }
    const request = ++version.current;
    setLoading(true);
    try {
      if (!ready.current) {
        const cached = await AsyncStorage.getItem(key).catch(() => null);
        if (cached && request === version.current) {
          try {
            const list = JSON.parse(cached);
            if (Array.isArray(list)) setHabits(list);
          } catch { /* Replace corrupt data on sync. */ }
        }
      }
      const list = await api.getHabits();
      if (request === version.current) {
        ready.current = true;
        setHabits(list);
        setOffline(false);
      }
    } catch {
      if (request === version.current) setOffline(true);
    } finally {
      if (request === version.current) setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    if (ready.current) AsyncStorage.setItem(key, JSON.stringify(habits)).catch(console.warn);
  }, [habits, key]);

  useEffect(() => {
    refresh();
    const tick = () => setToday(getToday());
    const clock = setInterval(tick, 30000);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') { tick(); refresh(); }
    });
    return () => { clearInterval(clock); subscription.remove(); version.current++; };
  }, [refresh]);

  async function change(id: string, action: () => Promise<void>) {
    if (busy.current.has(id) || busy.current.has('*') || (id === '*' && busy.current.size)) {
      throw new Error('Another change is still saving. Try again in a moment.');
    }
    if (!ready.current || loading || offline) resync.current = true;
    version.current++;
    setLoading(false);
    busy.current.add(id);
    setPending([...busy.current]);
    try {
      await action();
      ready.current = true;
    } finally {
      busy.current.delete(id);
      setPending([...busy.current]);
      if (!busy.current.size && resync.current) { resync.current = false; refresh(); }
    }
  }

  function replace(item: Habit) {
    setHabits(list => list.map(h => h.id === item.id ? item : h));
  }

  const addHabit = (data: CreateHabitData) => change('*', async () => {
    const item = await api.createHabit(data);
    setHabits(list => [item, ...list]);
  });
  const updateHabit = (id: string, data: CreateHabitData) =>
    change(id, async () => replace(await api.updateHabit(id, data)));
  const addNote = (id: string, text: string) =>
    change(id, async () => replace(await api.addNote(id, text)));
  const toggleHabit = (id: string) => change(id, async () => {
    const result = await api.toggleHabitCompletion(id);
    if (result.habit.lastCompletedOn === getToday()) await stopTimer(id).catch(console.warn);
    replace(result.habit);
    if (result.xp) xp.handleXPGain(result.xp.earned, result.xp.total);
  }).catch(error => { Alert.alert('Check-in failed', error.message); refresh(); });
  const confirmDelete = (id: string) => Alert.alert('Delete habit?', 'This removes its history and notes.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => change(id, async () => {
      await api.deleteHabit(id);
      await stopTimer(id).catch(console.warn);
      setHabits(list => list.filter(h => h.id !== id));
    }).catch(error => Alert.alert('Delete failed', error.message)) },
  ]);
  const restore = (items: Habit[]) => change('*', async () => {
    const restored = await api.importHabits(items, true);
    setHabits(restored);
    setOffline(false);
  });
  const clearAllHabits = () => change('*', async () => {
    await api.clearAllHabits();
    setHabits([]);
  });
  return { habits, restore, today, xp, pending, loading, offline, refresh, addHabit, addNote,
    toggleHabit, confirmDelete, updateHabit, clearAllHabits };
}

const Context = createContext<ReturnType<typeof useStore> | null>(null);
export function HabitsProvider({ account, children }: { account: string; children: React.ReactNode }) {
  return React.createElement(Context.Provider, { value: useStore(account) }, children);
}
export function useHabits() {
  const state = useContext(Context);
  if (!state) throw new Error('HabitsProvider is missing');
  return state;
}
